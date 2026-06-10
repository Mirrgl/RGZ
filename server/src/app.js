import express from "express";
import cookieParser from "cookie-parser";
import cors from "cors";
import morgan from "morgan";
import { env } from "./config/env.js";
import { logger } from "./utils/logger.js";
import { errorHandler, notFoundHandler } from "./middleware/error.js";
import { mountSwagger } from "./docs/swagger.js";
import authRoutes from "./routes/auth.routes.js";
import incidentRoutes from "./routes/incidents.routes.js";
import referenceRoutes from "./routes/reference.routes.js";
import eventRoutes from "./routes/events.routes.js";
import checkpointRoutes from "./routes/checkpoints.routes.js";
import objectRoutes from "./routes/objects.routes.js";
import auditRoutes from "./routes/audit.routes.js";
import userRoutes from "./routes/users.routes.js";
export function createApp() {
  const app = express();
  app.set("trust proxy", 1);
  if (env.corsOrigins.length > 0) {
    const corsOrigins = new Set(env.corsOrigins);
    app.use(cors({
      origin(origin, callback) {
        if (!origin || corsOrigins.has(origin)) {
          return callback(null, true);
        }
        return callback(new Error(`CORS origin forbidden: ${origin}`));
      },
      credentials: true,
      allowedHeaders: ["Content-Type", "X-CSRF-Token"]
    }));
    logger.info(`CORS включён для origin: ${env.corsOrigins.join(", ")}`);
  }
  app.use(express.json());
  app.use(cookieParser());
  app.use(morgan("tiny", {
    stream: {
      write: msg => logger.info(msg.trim())
    }
  }));
  app.get("/api/health", (_req, res) => {
    res.json({
      status: "ok",
      uptime: process.uptime()
    });
  });
  mountSwagger(app);
  app.use("/api/auth", authRoutes);
  app.use("/api/incidents", incidentRoutes);
  app.use("/api/reference", referenceRoutes);
  app.use("/api/events", eventRoutes);
  app.use("/api/checkpoints", checkpointRoutes);
  app.use("/api/objects", objectRoutes);
  app.use("/api/audit-log", auditRoutes);
  app.use("/api/users", userRoutes);
  app.use(notFoundHandler);
  app.use(errorHandler);
  return app;
}