import { prisma } from "../db/prisma.js";
import { incidentInclude, mapIncident } from "./incident.mapper.js";
function buildWhere({
  search,
  state,
  threatLevel,
  eventId,
  checkpointId,
  createdBy,
  excludeInactive
}) {
  const where = {};
  if (search) {
    where.OR = [{
      description: {
        contains: search,
        mode: "insensitive"
      }
    }, {
      type: {
        contains: search,
        mode: "insensitive"
      }
    }];
  }
  if (state) where.state = state;
  if (threatLevel) where.threatLevel = threatLevel;
  if (checkpointId) where.checkpointId = checkpointId;
  if (createdBy) where.authorId = createdBy;
  if (eventId || excludeInactive) {
    where.checkpoint = {
      is: {}
    };
    if (eventId) where.checkpoint.is.eventId = eventId;
    if (excludeInactive) where.checkpoint.is.status = {
      not: "inactive"
    };
  }
  return where;
}
function buildOrder(sort, order) {
  const sortOrder = order === "asc" ? "asc" : "desc";
  const orderByMap = {
    id: {
      id: sortOrder
    },
    datetime: {
      createdAt: sortOrder
    },
    threatLevel: {
      threatLevel: sortOrder
    },
    state: {
      state: sortOrder
    },
    type: {
      type: sortOrder
    }
  };
  return [orderByMap[sort] ?? {
    createdAt: "desc"
  }, {
    id: "desc"
  }];
}
export async function listIncidents(opts) {
  const {
    page,
    limit,
    sort,
    order
  } = opts;
  const where = buildWhere(opts);
  const offset = (page - 1) * limit;
  const [total, rows] = await prisma.$transaction([prisma.incident.count({
    where
  }), prisma.incident.findMany({
    where,
    include: incidentInclude,
    orderBy: buildOrder(sort, order),
    skip: offset,
    take: limit
  })]);
  return {
    rows: rows.map(mapIncident),
    total
  };
}
export async function getIncidentById(id) {
  const incident = await prisma.incident.findUnique({
    where: {
      id
    },
    include: incidentInclude
  });
  return mapIncident(incident);
}
export async function createIncident(data) {
  const checkpointId = data.checkpointId ?? data.eventId;
  const incident = await prisma.incident.create({
    data: {
      checkpointId,
      createdAt: data.datetime ? new Date(data.datetime) : new Date(),
      type: data.type ?? null,
      threatLevel: data.threatLevel ?? null,
      state: "Новый",
      description: data.description ?? null,
      authorId: data.createdBy ?? null
    },
    include: incidentInclude
  });
  return mapIncident(incident);
}
export async function updateIncident(id, data) {
  const checkpointId = data.checkpointId ?? data.eventId;
  const result = await prisma.incident.updateMany({
    where: {
      id
    },
    data: {
      checkpointId,
      createdAt: data.datetime ? new Date(data.datetime) : undefined,
      type: data.type ?? null,
      threatLevel: data.threatLevel ?? null,
      state: data.state ?? undefined,
      description: data.description ?? null
    }
  });
  if (!result.count) return null;
  return getIncidentById(id);
}
export async function updateIncidentState(id, state) {
  const result = await prisma.incident.updateMany({
    where: {
      id
    },
    data: {
      state
    }
  });
  if (!result.count) return null;
  return getIncidentById(id);
}
export async function deleteIncident(id) {
  const result = await prisma.incident.deleteMany({
    where: {
      id
    }
  });
  return result.count ? {
    id
  } : null;
}
export { checkpointExists, getCheckpointStatus } from "./checkpoint.model.js";