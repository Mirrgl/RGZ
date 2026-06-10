import { prisma } from "../db/prisma.js";
import { checkpointIdOf } from "../utils/access.js";
const checkpointInclude = {
  event: {
    include: {
      object: true
    }
  },
  incidents: true
};
function checkpointWhereForUser(user) {
  if (!user || user.role === "admin") return {};
  if (user.role === "ГБР") {
    return {
      eventId: user.eventId
    };
  }
  return {
    id: checkpointIdOf(user)
  };
}
function mapCheckpoint(checkpoint, guardsCountByEvent = new Map()) {
  if (!checkpoint) return null;
  const event = checkpoint.event ?? null;
  const object = event?.object ?? null;
  return {
    id: checkpoint.id,
    checkpointId: checkpoint.id,
    eventId: checkpoint.eventId,
    name: checkpoint.name,
    checkpointName: checkpoint.name,
    eventName: event?.name ?? null,
    checkpointLocation: checkpoint.location,
    startDate: event?.startDate ?? null,
    endDate: event?.endDate ?? null,
    status: checkpoint.status ?? "active",
    type: checkpoint.type,
    objectId: event?.objectId ?? null,
    objectName: object?.name ?? null,
    objectAddress: object?.address ?? null,
    guardsCount: guardsCountByEvent.get(checkpoint.eventId) ?? 0,
    activeIncidentsCount: (checkpoint.incidents ?? []).filter(incident => incident.state !== "Ликвидирован").length
  };
}
async function guardsCountForCheckpoints(checkpoints) {
  const eventIds = [...new Set(checkpoints.map(checkpoint => checkpoint.eventId).filter(Boolean))];
  if (!eventIds.length) return new Map();
  const rows = await prisma.userEventAssignment.groupBy({
    by: ["eventId"],
    where: {
      eventId: {
        in: eventIds
      },
      user: {
        active: true,
        role: {
          is: {
            code: "ГБР"
          }
        }
      }
    },
    _count: {
      userId: true
    }
  });
  return new Map(rows.map(row => [row.eventId, row._count.userId]));
}
export async function listCheckpoints(user, eventId) {
  const where = {
    ...checkpointWhereForUser(user)
  };
  if (eventId) {
    where.eventId = Number(eventId);
  }
  const checkpoints = await prisma.checkpoint.findMany({
    where,
    include: checkpointInclude,
    orderBy: {
      id: "asc"
    }
  });
  const guardsCountByEvent = await guardsCountForCheckpoints(checkpoints);
  return checkpoints.map(checkpoint => mapCheckpoint(checkpoint, guardsCountByEvent));
}
export async function getCheckpointById(id, user = null) {
  const checkpoint = await prisma.checkpoint.findFirst({
    where: {
      id,
      ...checkpointWhereForUser(user)
    },
    include: checkpointInclude
  });
  if (!checkpoint) return null;
  const guardsCountByEvent = await guardsCountForCheckpoints([checkpoint]);
  return mapCheckpoint(checkpoint, guardsCountByEvent);
}
export async function checkpointExists(id) {
  const count = await prisma.checkpoint.count({
    where: {
      id
    }
  });
  return count > 0;
}
export async function checkpointHasIncidents(id) {
  const count = await prisma.incident.count({
    where: {
      checkpointId: id
    }
  });
  return count > 0;
}
export async function getCheckpointStatus(id) {
  const checkpoint = await prisma.checkpoint.findUnique({
    where: {
      id
    },
    select: {
      status: true
    }
  });
  return checkpoint?.status ?? null;
}
export async function createCheckpoint(data) {
  const checkpoint = await prisma.checkpoint.create({
    data: {
      eventId: data.eventId ?? null,
      name: data.name,
      type: data.type ?? null,
      status: data.status ?? "active",
      location: data.checkpointLocation ?? data.location ?? null
    },
    include: checkpointInclude
  });
  const guardsCountByEvent = await guardsCountForCheckpoints([checkpoint]);
  return mapCheckpoint(checkpoint, guardsCountByEvent);
}
export async function updateCheckpoint(id, data) {
  const result = await prisma.checkpoint.updateMany({
    where: {
      id
    },
    data: {
      name: data.name,
      type: data.type ?? null,
      status: data.status ?? "active",
      location: data.checkpointLocation ?? data.location ?? null,
      lastUpdated: new Date()
    }
  });
  if (!result.count) return null;
  return getCheckpointById(id);
}
export async function updateCheckpointStatus(id, status) {
  const result = await prisma.checkpoint.updateMany({
    where: {
      id
    },
    data: {
      status,
      lastUpdated: new Date()
    }
  });
  if (!result.count) return null;
  return getCheckpointById(id);
}
export async function deleteCheckpoint(id) {
  const result = await prisma.checkpoint.deleteMany({
    where: {
      id
    }
  });
  return result.count ? {
    id
  } : null;
}