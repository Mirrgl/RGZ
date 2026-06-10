import { prisma } from "../db/prisma.js";
function mapRequest(request) {
  if (!request) return null;
  return {
    id: request.id,
    username: request.username,
    email: request.email,
    full_name: request.fullName,
    email_code: request.emailCode,
    code_expires_at: request.codeExpiresAt,
    email_verified: request.emailVerified,
    created_at: request.createdAt
  };
}
export async function createRequest({
  username,
  email,
  fullName,
  code,
  codeExpiresAt
}) {
  const request = await prisma.registrationRequest.create({
    data: {
      username,
      email,
      fullName,
      emailCode: code,
      codeExpiresAt
    }
  });
  return mapRequest(request);
}
export async function findById(id) {
  const request = await prisma.registrationRequest.findUnique({
    where: {
      id
    }
  });
  return mapRequest(request);
}
export async function findByUsername(username) {
  const request = await prisma.registrationRequest.findFirst({
    where: {
      username: {
        equals: username,
        mode: "insensitive"
      }
    }
  });
  return mapRequest(request);
}
export async function findByEmail(email) {
  const request = await prisma.registrationRequest.findUnique({
    where: {
      email
    }
  });
  return mapRequest(request);
}
export async function verifyCode(id, code) {
  const request = await prisma.registrationRequest.findFirst({
    where: {
      id,
      emailCode: code,
      codeExpiresAt: {
        gt: new Date()
      }
    }
  });
  return mapRequest(request);
}
export async function markVerified(id) {
  const updated = await prisma.registrationRequest.updateMany({
    where: {
      id
    },
    data: {
      emailVerified: true,
      emailCode: null,
      codeExpiresAt: null
    }
  });
  if (!updated.count) return null;
  return findById(id);
}
export async function updateCode(id, code, codeExpiresAt) {
  const updated = await prisma.registrationRequest.updateMany({
    where: {
      id
    },
    data: {
      emailCode: code,
      codeExpiresAt,
      emailVerified: false
    }
  });
  if (!updated.count) return null;
  return findById(id);
}
export async function listVerified() {
  const requests = await prisma.registrationRequest.findMany({
    where: {
      emailVerified: true
    },
    orderBy: {
      createdAt: "desc"
    }
  });
  return requests.map(mapRequest);
}
export async function deleteRequest(id) {
  const result = await prisma.registrationRequest.deleteMany({
    where: {
      id
    }
  });
  return result.count ? {
    id
  } : null;
}