import { prisma } from "../db/prisma.js";
import { checkpointIdOf } from "../utils/access.js";
function mapObject(object) {
  if (!object) return null;
  const checkpointsCount = (object.events ?? []).reduce((sum, event) => sum + (event.checkpoints?.length ?? 0), 0);
  return {
    id: object.id,
    name: object.name,
    address: object.address,
    description: object.description,
    createdAt: object.createdAt,
    checkpointsCount
  };
}
function objectWhereForUser(user) {
  if (!user || user.role === "admin") return {};
  if (user.role === "ГБР") {
    return {
      events: {
        some: {
          id: user.eventId
        }
      }
    };
  }
  return {
    events: {
      some: {
        checkpoints: {
          some: {
            id: checkpointIdOf(user)
          }
        }
      }
    }
  };
}
const objectInclude = {
  events: {
    include: {
      checkpoints: true
    }
  }
};
export async function listObjects(user) {
  const objects = await prisma.objectEntity.findMany({
    where: objectWhereForUser(user),
    include: objectInclude,
    orderBy: {
      name: "asc"
    }
  });
  return objects.map(mapObject);
}
export async function objectExists(id) {
  const count = await prisma.objectEntity.count({
    where: {
      id
    }
  });
  return count > 0;
}
export async function getObjectById(id, user = null) {
  const object = await prisma.objectEntity.findFirst({
    where: {
      id,
      ...objectWhereForUser(user)
    },
    include: objectInclude
  });
  return mapObject(object);
}
export async function createObject(data) {
  const object = await prisma.objectEntity.create({
    data: {
      name: data.name,
      address: data.address ?? null,
      description: data.description ?? null
    },
    include: objectInclude
  });
  return mapObject(object);
}
export async function updateObject(id, data) {
  const result = await prisma.objectEntity.updateMany({
    where: {
      id
    },
    data: {
      name: data.name,
      address: data.address ?? null,
      description: data.description ?? null
    }
  });
  if (!result.count) return null;
  return getObjectById(id);
}
export async function deleteObject(id) {
  const result = await prisma.objectEntity.deleteMany({
    where: {
      id
    }
  });
  return result.count ? {
    id
  } : null;
}