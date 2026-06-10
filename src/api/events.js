import { api } from "../utilities/api";
export function getEventsList() {
  return api.get("/events");
}
export function getEvent(id) {
  return api.get(`/events/${id}`);
}
export function createEvent(data) {
  return api.post("/events", data);
}
export function updateEvent(id, data) {
  return api.put(`/events/${id}`, data);
}
export function deleteEvent(id) {
  return api.delete(`/events/${id}`);
}