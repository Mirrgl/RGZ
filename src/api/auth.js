import { api } from "../utilities/api";
export function getCurrentUser() {
  return api.get("/auth/me");
}
export function login(credentials) {
  return api.post("/auth/login", credentials);
}
export function register(data) {
  return api.post("/auth/register", data);
}
export function verifyEmail(data) {
  return api.post("/auth/verify-email", data);
}
export function resendCode(data) {
  return api.post("/auth/resend-code", data);
}
export function logout() {
  return api.post("/auth/logout");
}