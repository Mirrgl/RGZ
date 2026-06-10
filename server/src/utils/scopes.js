import { checkpointIdOf } from "./access.js";
export function applyIncidentScope(user, opts = {}) {
  if (user.role === "admin") return opts;
  if (user.role === "ГБР") {
    return {
      ...opts,
      eventId: user.eventId,
      checkpointId: undefined
    };
  }
  const checkpointId = checkpointIdOf(user);
  const scoped = {
    ...opts,
    eventId: undefined,
    checkpointId
  };
  if (user.role === "Охрана") scoped.createdBy = user.id;
  return scoped;
}
export function scopedIncidentBody(req, body) {
  if (req.user.role === "admin") return body;
  if (req.user.role === "ГБР") return body;
  const checkpointId = checkpointIdOf(req.user);
  return {
    ...body,
    eventId: checkpointId,
    checkpointId
  };
}