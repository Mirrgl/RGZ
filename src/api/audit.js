import { api } from "../utilities/api";
export function getAuditLog() {
  return api.get("/audit-log");
}