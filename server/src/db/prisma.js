import "dotenv/config";
import { PrismaPg } from "@prisma/adapter-pg";
import { PrismaClient } from "@prisma/client";
import { env } from "../config/env.js";
import { logger } from "../utils/logger.js";
function pgConfig() {
  if (env.db.url) {
    return {
      connectionString: env.db.url
    };
  }
  return {
    host: env.db.host,
    port: env.db.port,
    user: env.db.user,
    database: env.db.database,
    password: env.db.password,
    max: 10,
    idleTimeoutMillis: 30000
  };
}
const adapter = new PrismaPg(pgConfig(), {
  schema: "public"
});
export const prisma = new PrismaClient({
  adapter
});
export async function assertPrismaConnection() {
  await prisma.$queryRaw`SELECT 1`;
  logger.info("Подключение к БД через Prisma установлено");
}
export async function disconnectPrisma() {
  await prisma.$disconnect();
}