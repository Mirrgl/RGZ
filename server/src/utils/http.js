export class AppError extends Error {
  constructor(status, message, details = undefined) {
    super(message);
    this.name = "AppError";
    this.status = status;
    this.details = details;
  }
}
export const badRequest = (msg = "Некорректный запрос", details) => new AppError(400, msg, details);
export const unauthorized = (msg = "Требуется авторизация") => new AppError(401, msg);
export const forbidden = (msg = "Доступ запрещён", details) => new AppError(403, msg, details);
export const notFound = (msg = "Ресурс не найден") => new AppError(404, msg);
export const conflict = (msg = "Конфликт данных") => new AppError(409, msg);
export const asyncHandler = fn => (req, res, next) => Promise.resolve(fn(req, res, next)).catch(next);