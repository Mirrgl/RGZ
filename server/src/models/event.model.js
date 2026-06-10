import { prisma } from "../db/prisma.js";
import { checkpointIdOf } from "../utils/access.js";
const eventInclude = {
  object: true,
  checkpoints: {
    include: {
      incidents: true
    }
  }
};
function mapEvent(event) {
  if (!event) return null;
  const checkpoints = event.checkpoints ?? [];
  return {
    id: event.id,
    name: event.name,
    startDate: event.startDate,
    endDate: event.endDate,
    objectId: event.objectId,
    objectName: event.object?.name ?? null,
    objectAddress: event.object?.address ?? null,
    totalCheckpoints: checkpoints.length,
    activeCheckpoints: checkpoints.filter(checkpoint => ["active", "emergency"].includes(checkpoint.status ?? "active")).length,
    totalIncidents: checkpoints.reduce((sum, checkpoint) => sum + (checkpoint.incidents?.length ?? 0), 0)
  };
}
function eventWhereForUser(user) {
  if (!user || user.role === "admin") return {};
  if (user.role === "ГБР") {
    return {
      id: user.eventId
    };
  }
  return {
    checkpoints: {
      some: {
        id: checkpointIdOf(user)
      }
    }
  };
}
export async function listEvents(user) {
  const events = await prisma.event.findMany({
    where: eventWhereForUser(user),
    include: eventInclude,
    orderBy: {
      name: "asc"
    }
  });
  return events.map(mapEvent);
}
export async function getEventById(id) {
  const event = await prisma.event.findUnique({
    where: {
      id
    },
    include: eventInclude
  });
  return mapEvent(event);
}
export async function eventExists(id) {
  const count = await prisma.event.count({
    where: {
      id
    }
  });
  return count > 0;
}
export async function eventHasCheckpoints(id) {
  const count = await prisma.checkpoint.count({
    where: {
      eventId: id
    }
  });
  return count > 0;
}
export async function createEvent(data) {
  const event = await prisma.event.create({
    data: {
      name: data.name,
      startDate: data.startDate ?? null,
      endDate: data.endDate ?? null,
      objectId: data.objectId ?? null
    },
    include: eventInclude
  });
  return mapEvent(event);
}
export async function updateEvent(id, data) {
  const result = await prisma.event.updateMany({
    where: {
      id
    },
    data: {
      name: data.name,
      startDate: data.startDate ?? null,
      endDate: data.endDate ?? null,
      objectId: data.objectId ?? null,
      lastUpdated: new Date()
    }
  });
  if (!result.count) return null;
  return getEventById(id);
}
export async function deleteEvent(id) {
  const result = await prisma.event.deleteMany({
    where: {
      id
    }
  });
  return result.count ? {
    id
  } : null;
}