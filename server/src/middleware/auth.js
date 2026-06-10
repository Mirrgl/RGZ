import { findById } from "../models/user.model.js";
import { TOKEN_COOKIE, verifyToken } from "../utils/auth.js";
import { forbidden, unauthorized } from "../utils/http.js";
export async function authenticate(req, _res, next) {
  const token = req.cookies?.[TOKEN_COOKIE];
  if (!token) {
    return next(unauthorized("Требуется авторизация: токен отсутствует"));
  }
  try {
    const payload = verifyToken(token);
    const user = await findById(payload.sub);
    if (!user) {
      return next(unauthorized("Пользователь не найден"));
    }
    const checkpointId = user.checkpointId ?? user.eventId ?? null;
    if ((user.role === "ГБР" || user.role === "Охрана") && !checkpointId) {
      return next(forbidden("Пользователь не привязан к мероприятию"));
    }
    if (user.active === false) {
      return next(forbidden("Пользователь отключён"));
    }
    req.user = {
      id: user.id,
      username: user.username,
      fullName: user.fullName ?? user.username,
      role: user.role,
      eventId: user.eventId ?? null,
      checkpointId,
      checkpointName: user.checkpointName ?? user.eventName ?? null,
      checkpointStatus: user.checkpointStatus ?? null,
      objectId: user.objectId ?? null,
      objectName: user.objectName ?? null
    };
    return next();
  } catch {
    return next(unauthorized("Недействительный или просроченный токен"));
  }
}
export function requireRole(...roles) {
  return function (req, _res, next) {
    if (!roles.includes(req.user?.role)) {
      return next(forbidden(`Недостаточно прав: требуется одна из ролей: ${roles.join(", ")}`));
    }
    return next();
  };
}
export function requireAdmin(req, _res, next) {
  return requireRole("admin")(req, _res, next);
}