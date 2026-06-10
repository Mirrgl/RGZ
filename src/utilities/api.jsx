import axios from "axios";
const rawBase = import.meta.env.VITE_API_URL || "/api";
const baseURL = rawBase.endsWith("/api") ? rawBase : rawBase.replace(/\/+$/, "") + "/api";
export const api = axios.create({
  baseURL,
  withCredentials: true,
  timeout: 20000
});
let csrfToken = "";
let csrfPromise = null;
export function setCsrfToken(token) {
  csrfToken = token || "";
}
export function clearCsrfToken() {
  csrfToken = "";
}
export function getCsrfToken() {
  return csrfToken;
}
export async function fetchCsrfToken() {
  if (!csrfPromise) {
    csrfPromise = api.get("/auth/csrf").then(res => {
      setCsrfToken(res.data?.csrfToken);
      return csrfToken;
    }).finally(() => {
      csrfPromise = null;
    });
  }
  return csrfPromise;
}
api.interceptors.request.use(config => {
  const method = String(config.method || "get").toLowerCase();
  if (method !== "get" && method !== "head" && csrfToken) {
    config.headers["X-CSRF-Token"] = csrfToken;
  }
  return config;
});
api.interceptors.response.use(res => res, async err => {
  if (err.response?.status === 401) {
    clearCsrfToken();
    window.dispatchEvent(new CustomEvent("auth:logout", {
      detail: "unauthorized"
    }));
  }
  return Promise.reject(err);
});