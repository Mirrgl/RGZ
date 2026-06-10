import { findByEmail, findById, findByUsername } from "../models/user.model.js";
import { findById as reqFindById, findByEmail as reqFindByEmail, findByUsername as reqFindByUsername, createRequest, verifyCode, markVerified, updateCode } from "../models/registrationRequest.model.js";
import { CSRF_COOKIE, TOKEN_COOKIE, authCookieOptions, csrfCookieOptions, generateCsrfToken, sessionMaxAgeMs, signToken, verifyPassword, normalizePasswordInput } from "../utils/auth.js";
import { sendVerificationCode } from "../utils/mailer.js";
import { asyncHandler, badRequest, conflict, forbidden, notFound, unauthorized } from "../utils/http.js";
import { Validator } from "../utils/validate.js";
import { logger } from "../utils/logger.js";
function appModeFromRequest(req, bodyMode) {
  const headerMode = String(req.get("x-app-mode") || "").trim().toLowerCase();
  const normalizedHeaderMode = ["site", "admin"].includes(headerMode) ? headerMode : null;
  if (normalizedHeaderMode) return normalizedHeaderMode;
  const normalizedBodyMode = String(bodyMode || "").trim().toLowerCase();
  return ["site", "admin"].includes(normalizedBodyMode) ? normalizedBodyMode : null;
}
function issueAccessSession(res, user) {
  const maxAge = sessionMaxAgeMs();
  const token = signToken(user);
  const csrf = generateCsrfToken();
  res.cookie(TOKEN_COOKIE, token, authCookieOptions(maxAge));
  res.cookie(CSRF_COOKIE, csrf, csrfCookieOptions(maxAge));
  return csrf;
}
function clearSessionCookies(res) {
  res.clearCookie(TOKEN_COOKIE, authCookieOptions(0));
  res.clearCookie(CSRF_COOKIE, csrfCookieOptions(0));
}
function publicUser(u) {
  return {
    id: u.id,
    username: u.username,
    fullName: u.fullName ?? u.username,
    email: u.email,
    role: u.role,
    eventId: u.eventId ?? null,
    eventName: u.eventName ?? null,
    checkpointId: u.checkpointId ?? null,
    checkpointName: u.checkpointName ?? null,
    checkpointStatus: u.checkpointStatus ?? null,
    objectId: u.objectId ?? null,
    objectName: u.objectName ?? null,
    objectAddress: u.objectAddress ?? null
  };
}
function generateSixDigitCode() {
  return String(Math.floor(100000 + Math.random() * 900000));
}
export const register = asyncHandler(async (req, res) => {
  const data = new Validator(req.body).string("username", {
    required: true,
    min: 3,
    max: 50
  }).string("fullName", {
    required: true,
    min: 2,
    max: 150
  }).email("email", {
    required: true
  }).result();
  if (await findByUsername(data.username)) {
    throw conflict("Пользователь с таким логином уже существует");
  }
  if (await findByEmail(data.email)) {
    throw conflict("Пользователь с таким email уже существует");
  }
  if (await reqFindByUsername(data.username)) {
    throw conflict("Пользователь с таким логином уже подал заявку");
  }
  if (await reqFindByEmail(data.email)) {
    throw conflict("Пользователь с таким email уже подал заявку");
  }
  const code = generateSixDigitCode();
  const codeExpiresAt = new Date(Date.now() + 15 * 60 * 1000);
  try {
    await sendVerificationCode(data.email, code);
  } catch (err) {
    logger.error(`Ошибка отправки кода: ${err.message}`);
    throw badRequest("Не удалось отправить письмо");
  }
  const request = await createRequest({
    username: data.username,
    email: data.email,
    fullName: data.fullName,
    code,
    codeExpiresAt
  });
  logger.info(`Заявка на регистрацию: ${data.username}, email=${data.email}`);
  res.status(201).json({
    requestId: request.id,
    email: request.email
  });
});
export const verifyEmail = asyncHandler(async (req, res) => {
  const data = new Validator(req.body).integer("requestId", {
    required: true,
    positive: true
  }).string("code", {
    required: true,
    min: 6,
    max: 10
  }).result();
  const request = await verifyCode(data.requestId, data.code);
  if (!request) {
    throw badRequest("Неверный или устаревший код");
  }
  await markVerified(data.requestId);
  logger.info(`Email подтверждён: заявка id=${data.requestId}`);
  res.json({
    message: "Email подтверждён. Ожидайте одобрения администратора."
  });
});
export const resendCode = asyncHandler(async (req, res) => {
  const data = new Validator(req.body).integer("requestId", {
    required: true,
    positive: true
  }).result();
  const request = await reqFindById(data.requestId);
  if (!request) throw notFound("Заявка не найдена");
  if (request.email_verified) throw badRequest("Email уже подтверждён");
  const code = generateSixDigitCode();
  const codeExpiresAt = new Date(Date.now() + 15 * 60 * 1000);
  await updateCode(data.requestId, code, codeExpiresAt);
  try {
    await sendVerificationCode(request.email, code);
  } catch (err) {
    logger.error(`Ошибка повторной отправки кода: ${err.message}`);
    throw badRequest("Не удалось отправить письмо");
  }
  logger.info(`Код повторно отправлен: заявка id=${data.requestId}`);
  res.json({
    message: "Код отправлен повторно"
  });
});
export const login = asyncHandler(async (req, res) => {
  const data = new Validator(req.body).string("username", {
    required: true
  }).string("password", {
    required: true,
    trim: false
  }).string("appMode", {
    max: 20
  }).result();
  const user = await findByUsername(data.username);
  const password = normalizePasswordInput(data.password);
  if (!user || !(await verifyPassword(password, user.passwordHash))) {
    throw unauthorized("Неверный логин или пароль");
  }
  if (!user.active) {
    throw unauthorized("Пользователь деактивирован");
  }
  const appMode = appModeFromRequest(req, data.appMode);
  if (appMode === "site" && user.role === "admin") {
    throw unauthorized("Неверный логин или пароль");
  }
  if (appMode === "admin" && user.role !== "admin") {
    throw forbidden("Вход в админ-панель доступен только администратору", {
      code: "USE_SITE_LOGIN"
    });
  }
  const csrfToken = issueAccessSession(res, user);
  logger.info(`Успешный вход: ${user.fullName || user.username} (id=${user.id})`);
  res.json({
    user: publicUser(user),
    csrfToken
  });
});
export const logout = asyncHandler(async (_req, res) => {
  clearSessionCookies(res);
  res.status(204).end();
});
export const me = asyncHandler(async (req, res) => {
  const user = await findById(req.user.id);
  if (!user) throw unauthorized("Пользователь не найден");
  res.json({
    user: publicUser(user)
  });
});
export const csrf = asyncHandler(async (req, res) => {
  let token = req.cookies?.[CSRF_COOKIE];
  if (!token) {
    token = generateCsrfToken();
    res.cookie(CSRF_COOKIE, token, csrfCookieOptions(sessionMaxAgeMs()));
  }
  res.json({
    csrfToken: token
  });
});