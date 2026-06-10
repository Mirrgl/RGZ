import { AppError } from "../utils/http.js";
import { logger } from "../utils/logger.js";
export function notFoundHandler(req, _res, next) {
  next(new AppError(404, `Маршрут не найден: ${req.method} ${req.originalUrl}`));
}
function prismaStatus(err) {
  if (err?.code === "P2002") return {
    status: 409,
    message: "Конфликт данных",
    details: err.meta
  };
  if (err?.code === "P2003") return {
    status: 400,
    message: "Нарушение внешнего ключа",
    details: err.meta
  };
  if (err?.code === "P2025") return {
    status: 404,
    message: "Запись не найдена",
    details: err.meta
  };
  return null;
}
export function errorHandler(err, req, res, _next) {
  const prismaError = prismaStatus(err);
  const status = prismaError?.status ?? (err instanceof AppError ? err.status : 500);
  const message = prismaError?.message ?? err.message;
  const details = prismaError?.details ?? err.details;
  if (status >= 500) {
    logger.error(`${req.method} ${req.originalUrl} ->`, err.stack || err.message);
  } else {
    logger.warn(`${req.method} ${req.originalUrl} -> ${status}: ${message}`);
  }
  res.status(status).json({
    error: {
      status,
      message: status >= 500 ? "Внутренняя ошибка сервера" : message || "Ошибка запроса",
      ...(details ? {
        details
      } : {})
    }
  });
}