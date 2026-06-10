import dotenv from "dotenv";
dotenv.config();
function validateEnv(config) {
  if (config.isProd && config.jwt.secret.length < 32) {
    throw new Error("JWT_SECRET в production должен быть не короче 32 символов");
  }
  if (config.cookie.sameSite === "none" && !config.cookie.secure) {
    throw new Error("COOKIE_SAMESITE=none требует COOKIE_SECURE=true");
  }
  return config;
}
function required(name) {
  const value = process.env[name];
  if (!value) {
    throw new Error(`Не задана обязательная переменная окружения: ${name}`);
  }
  return value;
}
const config = {
  nodeEnv: process.env.NODE_ENV ?? "development",
  isProd: process.env.NODE_ENV === "production",
  host: process.env.HOST || "0.0.0.0",
  port: Number(process.env.PORT ?? 5000),
  db: {
    host: process.env.PGHOST ?? "/var/run/postgresql",
    port: Number(process.env.PGPORT ?? 5432),
    user: process.env.PGUSER ?? "obmetko",
    database: process.env.PGDATABASE ?? "security_db",
    password: process.env.PGPASSWORD ? process.env.PGPASSWORD : undefined,
    url: process.env.DATABASE_URL || null
  },
  jwt: {
    secret: required("JWT_SECRET"),
    expiresIn: process.env.JWT_EXPIRES_IN ?? "15m"
  },
  cookie: {
    secure: process.env.COOKIE_SECURE === "true",
    sameSite: process.env.COOKIE_SAMESITE ?? "lax",
    domain: process.env.COOKIE_DOMAIN || null
  },
  corsOrigins: (process.env.CORS_ORIGIN || "").split(",").map(origin => origin.trim()).filter(Boolean),
  mail: {
    host: process.env.MAIL_HOST || null,
    port: Number(process.env.MAIL_PORT || 465),
    secure: process.env.MAIL_SECURE === "true" || process.env.MAIL_SECURE === undefined,
    user: process.env.MAIL_USER || null,
    pass: process.env.MAIL_PASS || null,
    from: process.env.MAIL_FROM || process.env.MAIL_USER || null
  }
};
export const env = validateEnv(config);