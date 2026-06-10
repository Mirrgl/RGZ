import { createIncident, deleteIncident, getIncidentById, listIncidents, updateIncident, updateIncidentState } from "../models/incident.model.js";
import { logAction } from "../models/audit.model.js";
import { asyncHandler, badRequest, conflict, forbidden, notFound } from "../utils/http.js";
import { logger } from "../utils/logger.js";
import { canAccessIncident } from "../utils/access.js";
import { parseQuery, validateIncidentBody, ensureIncidentCreationAllowed } from "../utils/validators.js";
import { applyIncidentScope, scopedIncidentBody } from "../utils/scopes.js";
import { TRANSITIONS } from "../constants/incident.js";
export const list = asyncHandler(async (req, res) => {
  const opts = applyIncidentScope(req.user, parseQuery(req.query));
  const {
    rows,
    total
  } = await listIncidents(opts);
  res.json({
    data: rows,
    pagination: {
      page: opts.page,
      limit: opts.limit,
      total,
      totalPages: Math.max(1, Math.ceil(total / opts.limit))
    }
  });
});
export const getOne = asyncHandler(async (req, res) => {
  const id = Number(req.params.id);
  if (!Number.isInteger(id)) throw badRequest("Некорректный идентификатор");
  const incident = await getIncidentById(id);
  if (!incident || !canAccessIncident(req.user, incident)) throw notFound("Инцидент не найден");
  res.json({
    data: incident
  });
});
export const create = asyncHandler(async (req, res) => {
  const createdAt = new Date().toISOString();
  const data = await validateIncidentBody({
    ...scopedIncidentBody(req, req.body),
    datetime: createdAt,
    state: "Новый"
  });
  data.datetime = createdAt;
  data.state = "Новый";
  await ensureIncidentCreationAllowed(req, data);
  data.createdBy = req.user.id;
  const incident = await createIncident(data);
  await logAction({
    userId: req.user.id,
    checkpointId: incident.checkpointId,
    incidentId: incident.id,
    action: `Создана критическая ситуация #${incident.id}`
  });
  logger.info(`Создан инцидент id=${incident.id} (пользователь ${req.user.fullName || req.user.username})`);
  res.status(201).json({
    data: incident
  });
});
export const update = asyncHandler(async (req, res) => {
  const id = Number(req.params.id);
  if (!Number.isInteger(id)) throw badRequest("Некорректный идентификатор");
  const current = await getIncidentById(id);
  if (!current || !canAccessIncident(req.user, current)) throw notFound("Инцидент не найден");
  const data = await validateIncidentBody(scopedIncidentBody(req, req.body));
  const incident = await updateIncident(id, data);
  await logAction({
    userId: req.user.id,
    checkpointId: incident.checkpointId,
    incidentId: incident.id,
    action: `Обновлена критическая ситуация #${incident.id}`
  });
  logger.info(`Обновлён инцидент id=${id} (пользователь ${req.user.fullName || req.user.username})`);
  res.json({
    data: incident
  });
});
export const remove = asyncHandler(async (req, res) => {
  const id = Number(req.params.id);
  if (!Number.isInteger(id)) throw badRequest("Некорректный идентификатор");
  const current = await getIncidentById(id);
  if (!current || !canAccessIncident(req.user, current)) throw notFound("Инцидент не найден");
  if (current.state !== "Ликвидирован") {
    throw conflict("Удаление возможно только после ликвидации критической ситуации");
  }
  const deleted = await deleteIncident(id);
  if (!deleted) throw notFound("Инцидент не найден");
  await logAction({
    userId: req.user.id,
    checkpointId: current.checkpointId,
    incidentId: current.id,
    action: `Удалена критическая ситуация #${current.id}`
  });
  logger.info(`Удалён инцидент id=${id} (пользователь ${req.user.fullName || req.user.username})`);
  res.status(204).end();
});
export const transition = asyncHandler(async (req, res) => {
  const id = Number(req.params.id);
  if (!Number.isInteger(id)) throw badRequest("Некорректный идентификатор");
  const {
    action
  } = req.body;
  const t = TRANSITIONS[action];
  if (!t) throw badRequest("Неизвестное действие");
  if (!t.roles.includes(req.user.role)) {
    throw forbidden("Недостаточно прав для данного перехода");
  }
  const incident = await getIncidentById(id);
  if (!incident || !canAccessIncident(req.user, incident)) throw notFound("Инцидент не найден");
  if (incident.state !== t.from) {
    throw conflict(`Переход недоступен: ожидается статус «${t.from}», текущий «${incident.state}»`);
  }
  const updated = await updateIncidentState(id, t.to);
  await logAction({
    userId: req.user.id,
    checkpointId: updated.checkpointId,
    incidentId: updated.id,
    action: `Статус критической ситуации #${updated.id}: «${t.from}» → «${t.to}»`
  });
  logger.info(`Переход инцидента id=${id}: «${t.from}» → «${t.to}» (пользователь ${req.user.fullName || req.user.username})`);
  res.json({
    data: updated
  });
});