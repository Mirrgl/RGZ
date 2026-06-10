import { createObject, deleteObject, getObjectById, listObjects, updateObject } from "../models/object.model.js";
import { asyncHandler, badRequest, notFound } from "../utils/http.js";
import { Validator } from "../utils/validate.js";
function parseId(value) {
  const id = Number(value);
  if (!Number.isInteger(id) || id < 1) throw badRequest("Некорректный идентификатор объекта");
  return id;
}
function objectBody(body) {
  return new Validator(body).string("name", {
    required: true,
    min: 1,
    max: 255
  }).string("address", {
    max: 500
  }).string("description", {
    max: 5000
  }).result();
}
export const list = asyncHandler(async (req, res) => {
  res.json({
    data: await listObjects(req.user)
  });
});
export const getOne = asyncHandler(async (req, res) => {
  const id = parseId(req.params.id);
  const object = await getObjectById(id, req.user);
  if (!object) throw notFound("Объект не найден");
  res.json({
    data: object
  });
});
export const create = asyncHandler(async (req, res) => {
  const object = await createObject(objectBody(req.body));
  res.status(201).json({
    data: object
  });
});
export const update = asyncHandler(async (req, res) => {
  const id = parseId(req.params.id);
  const object = await updateObject(id, objectBody(req.body));
  if (!object) throw notFound("Объект не найден");
  res.json({
    data: object
  });
});
export const remove = asyncHandler(async (req, res) => {
  const id = parseId(req.params.id);
  const deleted = await deleteObject(id);
  if (!deleted) throw notFound("Объект не найден");
  res.status(204).end();
});