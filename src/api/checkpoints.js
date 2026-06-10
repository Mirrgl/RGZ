import { api } from "../utilities/api";
export function getCheckpoints(eventId) {
  const qs = eventId ? `?eventId=${eventId}` : "";
  return api.get(`/reference/checkpoints${qs}`);
}
export function getCheckpoint(id) {
  return api.get(`/checkpoints/${id}`);
}
export function createCheckpoint(data) {
  return api.post("/checkpoints", data);
}
export function updateCheckpoint(id, data) {
  return api.put(`/checkpoints/${id}`, data);
}
export function updateCheckpointStatus(id, status) {
  return api.patch(`/checkpoints/${id}/status`, {
    status
  });
}
export function deleteCheckpoint(id) {
  return api.delete(`/checkpoints/${id}`);
}