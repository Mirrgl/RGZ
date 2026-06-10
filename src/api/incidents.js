import { api } from "../utilities/api";
export function getIncidents(params = {}) {
  const qs = new URLSearchParams(params).toString();
  return api.get(`/incidents?${qs}`);
}
export function getIncident(id) {
  return api.get(`/incidents/${id}`);
}
export function createIncident(data) {
  return api.post("/incidents", data);
}
export function updateIncident(id, data) {
  return api.patch(`/incidents/${id}`, data);
}
export function deleteIncident(id) {
  return api.delete(`/incidents/${id}`);
}
export function transitionIncident(id, action) {
  return api.post(`/incidents/${id}/transition`, {
    action
  });
}