import nodemailer from "nodemailer";
import { env } from "../config/env.js";
import { logger } from "./logger.js";
function createTransport() {
  if (!env.mail.host || !env.mail.user || !env.mail.pass) {
    return null;
  }
  return nodemailer.createTransport({
    host: env.mail.host,
    port: env.mail.port,
    secure: env.mail.secure,
    auth: {
      user: env.mail.user,
      pass: env.mail.pass
    },
    connectionTimeout: 10000,
    greetingTimeout: 10000,
    socketTimeout: 10000,
    tls: {
      rejectUnauthorized: false
    }
  });
}
export async function verifyMailer() {
  const t = createTransport();
  if (!t) {
    logger.warn("Почта не настроена: не заданы MAIL_HOST / MAIL_USER / MAIL_PASS");
    return false;
  }
  try {
    await t.verify();
    logger.info("SMTP подключение OK");
    return true;
  } catch (err) {
    logger.warn("SMTP ошибка подключения:", err.message);
    return false;
  }
}
async function send({
  to,
  subject,
  text
}) {
  const t = createTransport();
  if (!t) {
    logger.warn(`Письмо не отправлено (SMTP не настроен): ${subject} → ${to}`);
    return null;
  }
  try {
    const info = await t.sendMail({
      from: env.mail.from,
      to,
      subject,
      text
    });
    logger.info(`Письмо отправлено: ${subject} → ${to}`);
    return info;
  } catch (err) {
    logger.error(`Ошибка отправки письма: ${err.message}`);
    throw err;
  }
}
export function sendVerificationCode(to, code) {
  return send({
    to,
    subject: "Код подтверждения регистрации",
    text: `Здравствуйте!\n\nВаш код подтверждения: ${code}\n\nКод действителен в течение 15 минут.\n\nЕсли вы не регистрировались на сайте, проигнорируйте это письмо.`
  });
}
export function sendCredentials(to, username, password) {
  return send({
    to,
    subject: "Доступ в систему учёта инцидентов",
    text: `Здравствуйте!\n\nВаша заявка одобрена. Данные для входа:\n\nЛогин: ${username}\nПароль: ${password}\n\nРекомендуем сменить пароль после первого входа.`
  });
}