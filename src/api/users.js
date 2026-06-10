import { api } from "../utilities/api";
export function getUsers() {
  return api.get("/users");
}
export function getRequests() {
  return api.get("/users/requests");
}
export function approveRequest(id, data) {
  return api.post(`/users/requests/${id}/approve`, data);
}
export function rejectRequest(id) {
  return api.post(`/users/requests/${id}/reject`);
}
export function updateUserRole(id, data) {
  return api.patch(`/users/${id}/role`, data);
}
export function deleteUser(id) {
  return api.delete(`/users/${id}`);
}