import { createEvent, deleteEvent, eventHasCheckpoints, getEventById, listEvents, updateEvent } from "../models/event.model.js";
import { logAction } from "../models/audit.model.js";
import { asyncHandler, badRequest, conflict, notFound } from "../utils/http.js";
import { Validator } from "../utils/validate.js";
function parseId(value) {
  const id = Number(value);
  if (!Number.isInteger(id) || id < 1) throw badRequest("Некорректный идентификатор мероприятия");
  return id;
}
function eventBody(body) {
  const v = new Validator(body).string("name", {
    required: true,
    min: 1,
    max: 150
  }).datetime("startDate").datetime("endDate").result();
  const objectId = body.objectId === null || body.objectId === undefined || body.objectId === "" ? null : Number(body.objectId);
  if (objectId !== null && (!Number.isInteger(objectId) || objectId < 1)) {
    throw badRequest("Некорректный объект");
  }
  return {
    ...v,
    objectId
  };
}
export const list = asyncHandler(async (req, res) => {
  res.json({
    data: await listEvents(req.user)
  });
});
export const getOne = asyncHandler(async (req, res) => {
  const id = parseId(req.params.id);
  const event = await getEventById(id);
  if (!event) throw notFound("Мероприятие не найдено");
  res.json({
    data: event
  });
});
export const create = asyncHandler(async (req, res) => {
  const data = eventBody(req.body);
  const event = await createEvent(data);
  await logAction({
    userId: req.user.id,
    action: `Создано мероприятие «${event.name}»`
  });
  res.status(201).json({
    data: event
  });
});
export const update = asyncHandler(async (req, res) => {
  const id = parseId(req.params.id);
  const data = eventBody(req.body);
  const event = await updateEvent(id, data);
  if (!event) throw notFound("Мероприятие не найдено");
  await logAction({
    userId: req.user.id,
    action: `Обновлено мероприятие «${event.name}»`
  });
  res.json({
    data: event
  });
});
export const remove = asyncHandler(async (req, res) => {
  const id = parseId(req.params.id);
  const event = await getEventById(id);
  if (!event) throw notFound("Мероприятие не найдено");
  if (await eventHasCheckpoints(id)) {
    throw conflict("Невозможно удалить мероприятие с привязанными КПП");
  }
  const deleted = await deleteEvent(id);
  if (!deleted) throw notFound("Мероприятие не найдено");
  await logAction({
    userId: req.user.id,
    action: `Удалено мероприятие «${event.name}»`
  });
  res.status(204).end();
});