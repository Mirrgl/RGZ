import { prisma } from "../db/prisma.js";
import { checkpointIdOf } from "../utils/access.js";
export { listEvents } from "./event.model.js";
export { listObjects } from "./object.model.js";
function incidentScopeWhere(user) {
  if (!user || user.role === "admin") return {};
  if (user.role === "ГБР") {
    return {
      checkpoint: {
        is: {
          eventId: user.eventId
        }
      }
    };
  }
  const where = {
    checkpointId: checkpointIdOf(user)
  };
  if (user.role === "Охрана") {
    where.authorId = user.id;
  }
  return where;
}
export async function listFilterOptions(user) {
  const where = incidentScopeWhere(user);
  const [statesRows, threatRows] = await prisma.$transaction([prisma.incident.findMany({
    where,
    distinct: ["state"],
    select: {
      state: true
    },
    orderBy: {
      state: "asc"
    }
  }), prisma.incident.findMany({
    where: {
      ...where,
      threatLevel: {
        not: null
      }
    },
    distinct: ["threatLevel"],
    select: {
      threatLevel: true
    },
    orderBy: {
      threatLevel: "asc"
    }
  })]);
  return {
    states: statesRows.map(row => row.state).filter(Boolean),
    threatLevels: threatRows.map(row => row.threatLevel).filter(Boolean)
  };
}