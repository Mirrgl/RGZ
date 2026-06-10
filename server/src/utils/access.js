export function checkpointIdOf(user) {
  return user?.checkpointId ?? null;
}
export function canAccessCheckpoint(user, checkpointId) {
  if (!user) return false;
  if (user.role === "admin") return true;
  return Number(checkpointIdOf(user)) === Number(checkpointId);
}
export function canAccessIncident(user, incident) {
  if (!user || !incident) return false;
  if (user.role === "admin") return true;
  if (user.role === "ГБР") {
    return Number(incident.eventId) === Number(user.eventId);
  }
  const userCheckpointId = Number(checkpointIdOf(user));
  const incidentCheckpointId = Number(incident.checkpointId);
  if (incidentCheckpointId !== userCheckpointId) return false;
  if (user.role === "Охрана") {
    return Number(incident.createdBy ?? incident.authorId) === Number(user.id);
  }
  return true;
}