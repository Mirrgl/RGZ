import { createApp } from "./app.js";
import { env } from "./config/env.js";
import { assertPrismaConnection, disconnectPrisma } from "./db/prisma.js";
import { logger } from "./utils/logger.js";
async function start() {
  try {
    await assertPrismaConnection();
  } catch (err) {
    logger.error("Не удалось подключиться к БД через Prisma:", err.message);
    process.exit(1);
  }
  const app = createApp();
  const server = app.listen(env.port, env.host, () => {
    logger.info(`Сервер запущен: http://${env.host}:${env.port} (${env.nodeEnv})`);
    logger.info(`Документация API: http://${env.host}:${env.port}/api/docs`);
  });
  const shutdown = async signal => {
    logger.info(`Получен сигнал ${signal}, останавливаю сервер...`);
    server.close(async () => {
      await disconnectPrisma();
      logger.info("Сервер остановлен.");
      process.exit(0);
    });
  };
  process.on("SIGINT", () => shutdown("SIGINT"));
  process.on("SIGTERM", () => shutdown("SIGTERM"));
}
start();