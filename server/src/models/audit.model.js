import { prisma } from "../db/prisma.js";
import { checkpointIdOf } from "../utils/access.js";
const auditInclude = {
  user: {
    include: {
      role: true,
      eventAssignments: true,
      checkpointAssignments: true
    }
  },
  checkpoint: true,
  incident: {
    include: {
      checkpoint: true
    }
  }
};
function auditWhereForUser(user) {
  if (!user || user.role === "admin") return {};
  if (user.role === "ГБР") {
    return {
      OR: [{
        checkpoint: {
          is: {
            eventId: user.eventId
          }
        }
      }, {
        incident: {
          is: {
            checkpoint: {
              is: {
                eventId: user.eventId
              }
            }
          }
        }
      }, {
        user: {
          is: {
            eventAssignments: {
              some: {
                eventId: user.eventId
              }
            }
          }
        }
      }, {
        user: {
          is: {
            checkpointAssignments: {
              some: {
                checkpoint: {
                  is: {
                    eventId: user.eventId
                  }
                }
              }
            }
          }
        }
      }]
    };
  }
  const checkpointId = checkpointIdOf(user);
  return {
    OR: [{
      checkpointId
    }, {
      incident: {
        is: {
          checkpointId
        }
      }
    }]
  };
}
function mapAuditLog(row) {
  const checkpoint = row.checkpoint ?? row.incident?.checkpoint ?? null;
  return {
    id: row.id,
    userId: row.userId,
    username: row.user?.fullName || row.user?.username || null,
    checkpointId: checkpoint?.id ?? null,
    checkpointName: checkpoint?.name ?? null,
    incidentId: row.incidentId,
    action: row.action,
    datetime: row.createdAt
  };
}
export async function logAction({
  userId,
  checkpointId = null,
  incidentId = null,
  action
}) {
  if (!action) return null;
  const row = await prisma.auditLog.create({
    data: {
      userId: userId ?? null,
      checkpointId: incidentId ? null : checkpointId ?? null,
      incidentId: incidentId ?? null,
      action
    },
    select: {
      id: true
    }
  });
  return row ?? null;
}
export async function listAuditLog(user, {
  limit = 100
} = {}) {
  const rows = await prisma.auditLog.findMany({
    where: auditWhereForUser(user),
    include: auditInclude,
    orderBy: [{
      createdAt: "desc"
    }, {
      id: "desc"
    }],
    take: limit
  });
  return rows.map(mapAuditLog);
}