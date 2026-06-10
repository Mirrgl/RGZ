import { prisma } from "../db/prisma.js";
import { mapUser, userInclude } from "./user.mapper.js";
function roleRank(role) {
  if (role === "admin") return 1;
  if (role === "ГБР") return 2;
  if (role === "Охрана") return 3;
  return 4;
}
function byName(a, b) {
  return (a.fullName || a.username || "").localeCompare(b.fullName || b.username || "", "ru") || (a.username || "").localeCompare(b.username || "", "ru");
}
async function writeUserAssignment(tx, userId, role, checkpointId = null, eventId = null) {
  await tx.userCheckpointAssignment.deleteMany({
    where: {
      userId
    }
  });
  await tx.userEventAssignment.deleteMany({
    where: {
      userId
    }
  });
  if (role === "ГБР") {
    await tx.userEventAssignment.create({
      data: {
        userId,
        eventId
      }
    });
  }
  if (role === "Охрана") {
    await tx.userCheckpointAssignment.create({
      data: {
        userId,
        checkpointId
      }
    });
  }
}
export async function findByUsername(username) {
  const user = await prisma.user.findFirst({
    where: {
      username: {
        equals: username,
        mode: "insensitive"
      }
    },
    include: userInclude
  });
  return mapUser(user, {
    includePassword: true
  });
}
export async function findByEmail(email) {
  const user = await prisma.user.findUnique({
    where: {
      email
    },
    select: {
      id: true
    }
  });
  return user ?? null;
}
export async function findById(id) {
  const user = await prisma.user.findUnique({
    where: {
      id
    },
    include: userInclude
  });
  return mapUser(user);
}
export async function listUsers() {
  const users = await prisma.user.findMany({
    include: userInclude,
    orderBy: {
      createdAt: "desc"
    }
  });
  return users.map(mapUser);
}
export async function updateUserRole(id, role, checkpointId = null, eventId = null, active = undefined) {
  const existing = await prisma.user.findUnique({
    where: {
      id
    },
    select: {
      id: true
    }
  });
  if (!existing) return null;
  await prisma.$transaction(async tx => {
    await tx.user.update({
      where: {
        id
      },
      data: {
        role,
        ...(active !== undefined ? {
          active: Boolean(active)
        } : {})
      }
    });
    await writeUserAssignment(tx, id, role, checkpointId, eventId);
  });
  return findById(id);
}
export async function updateUserCheckpoint(id, checkpointId) {
  const user = await findById(id);
  if (!user) return null;
  if (user.role !== "Охрана") return user;
  await prisma.userCheckpointAssignment.upsert({
    where: {
      userId: id
    },
    update: {
      checkpointId
    },
    create: {
      userId: id,
      checkpointId
    }
  });
  return findById(id);
}
export async function findFirstCheckpointId() {
  const checkpoint = await prisma.checkpoint.findFirst({
    where: {
      status: {
        not: "inactive"
      }
    },
    orderBy: {
      id: "asc"
    },
    select: {
      id: true
    }
  });
  return checkpoint?.id ?? null;
}
export async function listGuardsByCheckpoint(checkpointId) {
  const checkpoint = await prisma.checkpoint.findUnique({
    where: {
      id: checkpointId
    },
    select: {
      eventId: true
    }
  });
  if (!checkpoint) return [];
  const users = await prisma.user.findMany({
    where: {
      role: "ГБР",
      eventAssignments: {
        some: {
          eventId: checkpoint.eventId
        }
      }
    },
    include: userInclude
  });
  return users.map(mapUser).sort(byName);
}
export async function listUsersByEvent(eventId) {
  const users = await prisma.user.findMany({
    where: {
      OR: [{
        eventAssignments: {
          some: {
            eventId
          }
        }
      }, {
        checkpointAssignments: {
          some: {
            checkpoint: {
              is: {
                eventId
              }
            }
          }
        }
      }]
    },
    include: userInclude
  });
  return users.map(mapUser).sort((a, b) => roleRank(a.role) - roleRank(b.role) || byName(a, b));
}
export async function listEmployeesByCheckpoint(checkpointId) {
  const users = await prisma.user.findMany({
    where: {
      role: "Охрана",
      checkpointAssignments: {
        some: {
          checkpointId
        }
      }
    },
    include: userInclude
  });
  return users.map(mapUser).sort(byName);
}
export async function deleteUser(id) {
  const result = await prisma.user.deleteMany({
    where: {
      id
    }
  });
  return result.count ? {
    id
  } : null;
}
export async function createUser({
  username,
  email,
  passwordHash,
  fullName,
  role = "Охрана",
  kppId = null,
  eventId = null
}) {
  const created = await prisma.$transaction(async tx => {
    const user = await tx.user.create({
      data: {
        username,
        email,
        passwordHash,
        fullName: fullName || username,
        role
      },
      select: {
        id: true
      }
    });
    await writeUserAssignment(tx, user.id, role, kppId, eventId);
    return user;
  });
  return findById(created.id);
}