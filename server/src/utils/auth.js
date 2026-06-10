import crypto from "node:crypto";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import { env } from "../config/env.js";
const SALT_ROUNDS = 12;
export function hashPassword(plain) {
  return bcrypt.hash(plain, SALT_ROUNDS);
}
export function generatePassword(length = 12) {
  const chars = "ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnopqrstuvwxyz23456789";
  const bytes = crypto.randomBytes(length);
  let result = "";
  for (let i = 0; i < length; i++) {
    result += chars[bytes[i] % chars.length];
  }
  return result;
}
export function normalizePasswordInput(value) {
  return String(value ?? "").trim();
}
export function verifyPassword(plain, hash) {
  return bcrypt.compare(plain, hash);
}
export function signToken(user) {
  return jwt.sign({
    sub: user.id,
    username: user.username,
    fullName: user.fullName ?? user.username,
    role: user.role,
    eventId: user.eventId ?? null,
    checkpointId: user.checkpointId ?? user.eventId ?? null,
    objectId: user.objectId ?? null
  }, env.jwt.secret, {
    expiresIn: env.jwt.expiresIn
  });
}
export function verifyToken(token) {
  return jwt.verify(token, env.jwt.secret);
}
export function generateCsrfToken() {
  return crypto.randomBytes(24).toString("hex");
}
export const TOKEN_COOKIE = "token";
export const CSRF_COOKIE = "csrfToken";
function cookieOptions(options) {
  if (!env.cookie.domain) return options;
  return {
    ...options,
    domain: env.cookie.domain
  };
}
export function authCookieOptions(maxAgeMs) {
  return cookieOptions({
    httpOnly: true,
    secure: env.cookie.secure,
    sameSite: env.cookie.sameSite,
    path: "/",
    maxAge: maxAgeMs
  });
}
export function csrfCookieOptions(maxAgeMs) {
  return cookieOptions({
    httpOnly: true,
    secure: env.cookie.secure,
    sameSite: env.cookie.sameSite,
    path: "/",
    maxAge: maxAgeMs
  });
}
function durationToMs(value, fallbackMs) {
  const match = /^(\d+)([smhd])$/.exec(String(value));
  if (!match) return fallbackMs;
  const n = Number(match[1]);
  const unit = match[2];
  const mult = {
    s: 1000,
    m: 60000,
    h: 3600000,
    d: 86400000
  }[unit];
  return n * mult;
}
export function sessionMaxAgeMs() {
  return durationToMs(env.jwt.expiresIn, 2 * 60 * 60 * 1000);
}