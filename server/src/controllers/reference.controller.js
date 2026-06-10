import { listEvents, listFilterOptions, listObjects } from "../models/reference.model.js";
import { listCheckpoints } from "../models/checkpoint.model.js";
import { listGuardsByCheckpoint, listEmployeesByCheckpoint, listUsersByEvent } from "../models/user.model.js";
import { asyncHandler, badRequest } from "../utils/http.js";
export const getEvents = asyncHandler(async (req, res) => {
  res.json({
    data: await listEvents(req.user)
  });
});
export const getCheckpoints = asyncHandler(async (req, res) => {
  const eventId = req.query.eventId;
  res.json({
    data: await listCheckpoints(req.user, eventId)
  });
});
export const getObjects = asyncHandler(async (req, res) => {
  res.json({
    data: await listObjects(req.user)
  });
});
export const getFilters = asyncHandler(async (req, res) => {
  res.json({
    data: await listFilterOptions(req.user)
  });
});
export const getGuards = asyncHandler(async (req, res) => {
  const checkpointId = Number(req.query.checkpointId);
  if (!Number.isInteger(checkpointId) || checkpointId < 1) {
    throw badRequest("Некорректный идентификатор КПП");
  }
  if (req.user.role !== "admin") {
    const userCheckpointId = req.user.checkpointId ?? req.user.eventId ?? null;
    if (!userCheckpointId || String(userCheckpointId) !== String(checkpointId)) {
      throw badRequest("Некорректный идентификатор КПП");
    }
  }
  res.json({
    data: await listGuardsByCheckpoint(checkpointId)
  });
});
export const getEmployees = asyncHandler(async (req, res) => {
  const checkpointId = Number(req.query.checkpointId);
  if (!Number.isInteger(checkpointId) || checkpointId < 1) {
    throw badRequest("Некорректный идентификатор КПП");
  }
  if (req.user.role !== "admin") {
    const userCheckpointId = req.user.checkpointId ?? req.user.eventId ?? null;
    if (!userCheckpointId || String(userCheckpointId) !== String(checkpointId)) {
      throw badRequest("Некорректный идентификатор КПП");
    }
  }
  res.json({
    data: await listEmployeesByCheckpoint(checkpointId)
  });
});
export const getUsersByEvent = asyncHandler(async (req, res) => {
  const eventId = Number(req.query.eventId);
  if (!Number.isInteger(eventId) || eventId < 1) {
    throw badRequest("Некорректный идентификатор мероприятия");
  }
  if (req.user.role !== "admin") {
    const userEventId = req.user.eventId ?? null;
    if (!userEventId || String(userEventId) !== String(eventId)) {
      throw badRequest("Некорректный идентификатор мероприятия");
    }
  }
  res.json({
    data: await listUsersByEvent(eventId)
  });
});