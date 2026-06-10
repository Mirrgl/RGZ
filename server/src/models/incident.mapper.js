export const incidentInclude = {
  checkpoint: {
    include: {
      event: {
        include: {
          object: true
        }
      }
    }
  },
  author: true
};
export function mapIncident(incident) {
  if (!incident) return null;
  const checkpoint = incident.checkpoint ?? null;
  const event = checkpoint?.event ?? null;
  const object = event?.object ?? null;
  const author = incident.author ?? null;
  return {
    id: incident.id,
    checkpointId: incident.checkpointId,
    eventId: checkpoint?.eventId ?? null,
    checkpointName: checkpoint?.name ?? null,
    eventName: event?.name ?? null,
    checkpointStatus: checkpoint?.status ?? "active",
    objectId: event?.objectId ?? null,
    objectName: object?.name ?? null,
    objectAddress: object?.address ?? null,
    datetime: incident.createdAt,
    type: incident.type,
    threatLevel: incident.threatLevel,
    state: incident.state,
    description: incident.description,
    createdBy: incident.authorId,
    authorId: incident.authorId,
    createdByName: author?.fullName || author?.username || null
  };
}