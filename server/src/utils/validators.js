import { checkpointExists, getCheckpointStatus } from "../models/incident.model.js";
import { badRequest, conflict } from "./http.js";
import { Validator } from "./validate.js";
import { INCIDENT_STATES, THREAT_LEVELS } from "../constants/incident.js";
const MAX_LIMIT = 100;
export function parseQuery(q) {
  let page = Number.parseInt(q.page, 10);
  let limit = Number.parseInt(q.limit, 10);
  if (!Number.isInteger(page) || page < 1) page = 1;
  if (!Number.isInteger(limit) || limit < 1) limit = 10;
  if (limit > MAX_LIMIT) limit = MAX_LIMIT;
  return {
    page,
    limit,
    search: q.search?.trim() || undefined,
    state: q.state?.trim() || undefined,
    threatLevel: q.threatLevel?.trim() || undefined,
    eventId: q.eventId ? Number(q.eventId) : undefined,
    checkpointId: q.checkpointId ? Number(q.checkpointId) : undefined,
    excludeInactive: q.excludeInactive === "true",
    sort: q.sort || "datetime",
    order: q.order === "asc" ? "asc" : "desc"
  };
}
export async function validateIncidentBody(body) {
  const normalizedBody = {
    ...body,
    eventId: body.eventId ?? body.checkpointId
  };
  const data = new Validator(normalizedBody).integer("eventId", {
    required: true,
    positive: true
  }).datetime("datetime", {
    required: true
  }).string("type", {
    max: 100
  }).string("threatLevel", {
    max: 30
  }).string("state", {
    max: 50
  }).string("description", {
    max: 5000
  }).result();
  data.checkpointId = data.eventId;
  const fieldErrors = {};
  if (!(await checkpointExists(data.checkpointId))) {
    fieldErrors.checkpointId = "Указанный КПП не найден";
  }
  if (data.threatLevel && !THREAT_LEVELS.includes(data.threatLevel)) {
    fieldErrors.threatLevel = `Допустимые значения: ${THREAT_LEVELS.join(", ")}`;
  }
  if (data.state && !INCIDENT_STATES.includes(data.state)) {
    fieldErrors.state = `Допустимые значения: ${INCIDENT_STATES.join(", ")}`;
  }
  if (Object.keys(fieldErrors).length) {
    throw badRequest("Ошибка валидации данных", fieldErrors);
  }
  return data;
}
export async function ensureIncidentCreationAllowed(req, data) {
  const status = await getCheckpointStatus(data.checkpointId ?? data.eventId);
  if (!status) throw badRequest("Указанный КПП не найден");
  if (req.user.role === "Охрана" && status === "inactive") {
    throw conflict("Создание критической ситуации на выключенном КПП запрещено");
  }
}