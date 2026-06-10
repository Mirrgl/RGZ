export function handleApiError(err, push, fallback = "Ошибка") {
  const msg = err.response?.data?.error?.message || fallback;
  push(msg, "error");
  return msg;
}