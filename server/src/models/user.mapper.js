export const userInclude = {
  checkpointAssignments: {
    include: {
      checkpoint: {
        include: {
          event: {
            include: {
              object: true
            }
          }
        }
      }
    }
  },
  eventAssignments: {
    include: {
      event: {
        include: {
          object: true
        }
      }
    }
  }
};
export function checkpointAssignmentOf(user) {
  return user?.checkpointAssignments?.[0] ?? null;
}
export function eventAssignmentOf(user) {
  return user?.eventAssignments?.[0] ?? null;
}
export function mapUser(user, {
  includePassword = false
} = {}) {
  if (!user) return null;
  const checkpoint = checkpointAssignmentOf(user)?.checkpoint ?? null;
  const event = eventAssignmentOf(user)?.event ?? checkpoint?.event ?? null;
  const object = event?.object ?? null;
  const mapped = {
    id: user.id,
    username: user.username,
    email: user.email,
    fullName: user.fullName,
    role: user.role,
    checkpointId: checkpoint?.id ?? null,
    eventId: event?.id ?? null,
    checkpointName: checkpoint?.name ?? null,
    eventName: event?.name ?? null,
    checkpointStatus: checkpoint?.status ?? "active",
    objectId: event?.objectId ?? null,
    objectName: object?.name ?? null,
    objectAddress: object?.address ?? null,
    active: user.active,
    createdAt: user.createdAt
  };
  if (includePassword) {
    mapped.passwordHash = user.passwordHash;
  }
  return mapped;
}