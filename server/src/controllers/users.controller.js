import { logAction } from "../models/audit.model.js";
import { findById, findByUsername, findByEmail, listUsers, updateUserRole, createUser, deleteUser } from "../models/user.model.js";
import { listVerified, deleteRequest, findById as reqFindById } from "../models/registrationRequest.model.js";
import { checkpointExists } from "../models/checkpoint.model.js";
import { eventExists } from "../models/event.model.js";
import { generatePassword, hashPassword } from "../utils/auth.js";
import { sendCredentials } from "../utils/mailer.js";
import { asyncHandler, badRequest, conflict, notFound } from "../utils/http.js";
import { logger } from "../utils/logger.js";
const VALID_ROLES = ["admin", "ГБР", "Охрана"];
const APPROVE_ROLES = ["ГБР", "Охрана"];
export const deleteUserController = asyncHandler(async (req, res) => {
  const id = Number(req.params.id);
  if (!Number.isInteger(id)) throw badRequest("Некорректный идентификатор");
  if (id === req.user.id) {
    throw badRequest("Нельзя удалить собственную учётную запись");
  }
  const user = await findById(id);
  if (!user) throw notFound("Пользователь не найден");
  const deleted = await deleteUser(id);
  if (!deleted) throw notFound("Пользователь не найден");
  logger.info(`Пользователь удалён: ${user.fullName || user.username} (id=${id})`);
  await logAction({
    userId: req.user.id,
    checkpointId: user.checkpointId ?? null,
    action: `Удалён пользователь: ${user.fullName || user.username}`
  });
  res.status(204).end();
});
export const list = asyncHandler(async (_req, res) => {
  const users = await listUsers();
  res.json({
    data: users
  });
});
export const listRequests = asyncHandler(async (_req, res) => {
  const requests = await listVerified();
  res.json({
    data: requests
  });
});
export const approveRequest = asyncHandler(async (req, res) => {
  const id = Number(req.params.id);
  if (!Number.isInteger(id)) throw badRequest("Некорректный идентификатор");
  const {
    role,
    eventId,
    checkpointId
  } = req.body;
  if (!APPROVE_ROLES.includes(role)) {
    throw badRequest(`Недопустимая роль: ${APPROVE_ROLES.join(", ")}`);
  }
  const request = await reqFindById(id);
  if (!request) throw notFound("Заявка не найдена");
  if (!request.email_verified) throw badRequest("Email не подтверждён");
  if (role === "ГБР") {
    if (!eventId || !Number.isInteger(Number(eventId))) {
      throw badRequest("Для охранника нужно указать мероприятие");
    }
    if (!(await eventExists(Number(eventId)))) throw badRequest("Мероприятие не найдено");
  }
  if (role === "Охрана") {
    if (!checkpointId || !Number.isInteger(Number(checkpointId))) {
      throw badRequest("Для сотрудника нужно указать КПП");
    }
    if (!(await checkpointExists(Number(checkpointId)))) throw badRequest("КПП не найден");
  }
  if (await findByUsername(request.username)) {
    throw conflict("Пользователь с таким логином уже существует");
  }
  if (await findByEmail(request.email)) {
    throw conflict("Пользователь с таким email уже существует");
  }
  const password = generatePassword();
  const passwordHash = await hashPassword(password);
  try {
    await sendCredentials(request.email, request.username, password);
  } catch (err) {
    logger.error(`Ошибка отправки credentials: ${err.message}`);
    throw badRequest(`Не удалось отправить письмо с паролем (${err.message}). Проверьте настройки SMTP.`);
  }
  const user = await createUser({
    username: request.username,
    email: request.email,
    passwordHash,
    fullName: request.full_name,
    role,
    kppId: role === "Охрана" ? Number(checkpointId) : null,
    eventId: role === "ГБР" ? Number(eventId) : null
  });
  await deleteRequest(id);
  logger.info(`Пользователь одобрён: ${request.username} (роль=${role})`);
  await logAction({
    userId: req.user.id,
    checkpointId: user.checkpointId ?? null,
    action: `Одобрена заявка: ${user.fullName || user.username} (${user.role})`
  });
  res.status(201).json({
    data: user
  });
});
export const rejectRequest = asyncHandler(async (req, res) => {
  const id = Number(req.params.id);
  if (!Number.isInteger(id)) throw badRequest("Некорректный идентификатор");
  const request = await reqFindById(id);
  if (!request) throw notFound("Заявка не найдена");
  await deleteRequest(id);
  logger.info(`Заявка отклонена: ${request.username}`);
  await logAction({
    userId: req.user.id,
    action: `Отклонена заявка: ${request.full_name || request.username}`
  });
  res.status(204).end();
});
export const updateRole = asyncHandler(async (req, res) => {
  const id = Number(req.params.id);
  if (!Number.isInteger(id)) throw badRequest("Некорректный идентификатор");
  const {
    role
  } = req.body;
  const checkpointId = req.body.checkpointId === null || req.body.checkpointId === undefined || req.body.checkpointId === "" ? null : Number(req.body.checkpointId);
  const eventId = req.body.eventId === null || req.body.eventId === undefined || req.body.eventId === "" ? null : Number(req.body.eventId);
  const active = req.body.active === undefined ? undefined : Boolean(req.body.active);
  if (!VALID_ROLES.includes(role)) {
    throw badRequest(`Недопустимая роль. Допустимые значения: ${VALID_ROLES.join(", ")}`);
  }
  if (checkpointId !== null && !Number.isInteger(checkpointId)) {
    throw badRequest("Некорректный КПП");
  }
  if (checkpointId !== null && !(await checkpointExists(checkpointId))) {
    throw badRequest("Указанный КПП не найден");
  }
  if (eventId !== null && !(await eventExists(eventId))) {
    throw badRequest("Указанное мероприятие не найдено");
  }
  const current = await findById(id);
  if (!current) throw notFound("Пользователь не найден");
  if (id === req.user.id && current.role === "admin") {
    if (role !== "admin") {
      throw badRequest("Нельзя изменить собственную роль администратора");
    }
    if (active === false) {
      throw badRequest("Нельзя отключить собственную учётную запись администратора");
    }
  }
  if (role === "ГБР" && !eventId) {
    throw badRequest("Для охранника нужно указать мероприятие");
  }
  if (role === "Охрана" && !checkpointId) {
    throw badRequest("Для сотрудника нужно указать КПП");
  }
  const user = await updateUserRole(id, role, checkpointId, eventId, active);
  if (!user) throw notFound("Пользователь не найден");
  await logAction({
    userId: req.user.id,
    checkpointId: user.checkpointId ?? null,
    action: `Изменён доступ пользователя ${user.fullName || user.username}: роль ${user.role}`
  });
  res.json({
    data: user
  });
});