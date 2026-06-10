import { createCheckpoint, deleteCheckpoint, getCheckpointById, updateCheckpoint, updateCheckpointStatus, listCheckpoints, checkpointHasIncidents } from "../models/checkpoint.model.js";
import { logAction } from "../models/audit.model.js";
import { asyncHandler, badRequest, conflict, notFound } from "../utils/http.js";
import { Validator } from "../utils/validate.js";
const STATUSES = ["active", "inactive", "emergency"];
function parseId(value) {
  const id = Number(value);
  if (!Number.isInteger(id) || id < 1) throw badRequest("Некорректный идентификатор КПП");
  return id;
}
function checkpointBody(body, {
  partial = false
} = {}) {
  const v = new Validator(body).string("name", {
    required: !partial,
    min: partial ? undefined : 1,
    max: 150
  }).string("location", {
    max: 200
  }).string("checkpointLocation", {
    max: 500
  }).string("status", {
    max: 30
  }).string("type", {
    max: 100
  }).datetime("startDate").datetime("endDate").result();
  const objectId = body.objectId === null || body.objectId === undefined || body.objectId === "" ? null : Number(body.objectId);
  if (objectId !== null && (!Number.isInteger(objectId) || objectId < 1)) {
    throw badRequest("Некорректный объект");
  }
  if (v.status && !STATUSES.includes(v.status)) {
    throw badRequest(`Недопустимый статус КПП. Допустимые значения: ${STATUSES.join(", ")}`);
  }
  return {
    ...v,
    objectId
  };
}
export const list = asyncHandler(async (req, res) => {
  const eventId = req.query.eventId ? Number(req.query.eventId) : undefined;
  res.json({
    data: await listCheckpoints(req.user, eventId)
  });
});
export const getOne = asyncHandler(async (req, res) => {
  const id = parseId(req.params.id);
  const checkpoint = await getCheckpointById(id, req.user);
  if (!checkpoint) throw notFound("КПП не найден");
  res.json({
    data: checkpoint
  });
});
export const create = asyncHandler(async (req, res) => {
  const data = checkpointBody(req.body);
  const eventId = req.body.eventId === null || req.body.eventId === undefined || req.body.eventId === "" ? null : Number(req.body.eventId);
  if (eventId === null || !Number.isInteger(eventId) || eventId < 1) {
    throw badRequest("Необходимо указать мероприятие");
  }
  data.eventId = eventId;
  const checkpoint = await createCheckpoint(data);
  await logAction({
    userId: req.user.id,
    checkpointId: checkpoint.id,
    action: `Создан КПП «${checkpoint.name}»`
  });
  res.status(201).json({
    data: checkpoint
  });
});
export const update = asyncHandler(async (req, res) => {
  const id = parseId(req.params.id);
  const data = checkpointBody(req.body);
  const checkpoint = await updateCheckpoint(id, data);
  if (!checkpoint) throw notFound("КПП не найден");
  await logAction({
    userId: req.user.id,
    checkpointId: checkpoint.id,
    action: `Обновлён КПП «${checkpoint.name}»`
  });
  res.json({
    data: checkpoint
  });
});
export const updateStatus = asyncHandler(async (req, res) => {
  const id = parseId(req.params.id);
  const {
    status
  } = req.body;
  if (!STATUSES.includes(status)) {
    throw badRequest(`Недопустимый статус КПП. Допустимые значения: ${STATUSES.join(", ")}`);
  }
  const checkpoint = await updateCheckpointStatus(id, status);
  if (!checkpoint) throw notFound("КПП не найден");
  await logAction({
    userId: req.user.id,
    checkpointId: checkpoint.id,
    action: `Статус КПП изменён на ${status}`
  });
  res.json({
    data: checkpoint
  });
});
export const remove = asyncHandler(async (req, res) => {
  const id = parseId(req.params.id);
  const checkpoint = await getCheckpointById(id);
  if (!checkpoint) throw notFound("КПП не найден");
  if (await checkpointHasIncidents(id)) {
    throw conflict("Невозможно удалить КПП с привязанными инцидентами");
  }
  const deleted = await deleteCheckpoint(id);
  if (!deleted) throw notFound("КПП не найден");
  await logAction({
    userId: req.user.id,
    checkpointId: id,
    action: `Удалён КПП${checkpoint?.name ? ` «${checkpoint.name}»` : ""}`
  });
  res.status(204).end();
});