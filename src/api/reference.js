import { api } from "../utilities/api";
export function getEvents() {
  return api.get("/reference/events");
}
export function getObjects() {
  return api.get("/reference/objects");
}
export function getFilters() {
  return api.get("/reference/filters");
}
export function getGuards(checkpointId) {
  return api.get(`/reference/guards?checkpointId=${checkpointId}`);
}
export function getEmployees(checkpointId) {
  return api.get(`/reference/employees?checkpointId=${checkpointId}`);
}
export function getUsersByEvent(eventId) {
  return api.get(`/reference/users-by-event?eventId=${eventId}`);
}