import { Router } from "express";
import { csrf, login, logout, me, register, verifyEmail, resendCode } from "../controllers/auth.controller.js";
import { authenticate } from "../middleware/auth.js";
const router = Router();

/**
 * @swagger
 * /api/auth/register:
 *   post:
 *     tags: [Auth]
 *     summary: Регистрация заявки
 *     description: Создаёт заявку на регистрацию и отправляет код подтверждения на email.
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [username, fullName, email]
 *             properties:
 *               username: { type: string, minLength: 3, maxLength: 50 }
 *               fullName: { type: string, minLength: 2, maxLength: 150 }
 *               email: { type: string, format: email }
 *     responses:
 *       201:
 *         description: Заявка создана
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 requestId: { type: integer }
 *                 email: { type: string }
 *       400:
 *         description: Ошибка валидации
 *       409:
 *         description: Конфликт данных
 */
router.post("/register", register);

/**
 * @swagger
 * /api/auth/verify-email:
 *   post:
 *     tags: [Auth]
 *     summary: Подтверждение email
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [requestId, code]
 *             properties:
 *               requestId: { type: integer }
 *               code: { type: string, minLength: 6, maxLength: 10 }
 *     responses:
 *       200:
 *         description: Email подтверждён
 *       400:
 *         description: Неверный или устаревший код
 */
router.post("/verify-email", verifyEmail);

/**
 * @swagger
 * /api/auth/resend-code:
 *   post:
 *     tags: [Auth]
 *     summary: Повторная отправка кода
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [requestId]
 *             properties:
 *               requestId: { type: integer }
 *     responses:
 *       200:
 *         description: Код отправлен повторно
 *       400:
 *         description: Email уже подтверждён
 */
router.post("/resend-code", resendCode);

/**
 * @swagger
 * /api/auth/login:
 *   post:
 *     tags: [Auth]
 *     summary: Вход в систему
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [username, password]
 *             properties:
 *               username: { type: string }
 *               password: { type: string }
 *               appMode: { type: string, maxLength: 20, description: "site или admin" }
 *     responses:
 *       200:
 *         description: Успешный вход
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 user: { $ref: "#/components/schemas/PublicUser" }
 *                 csrfToken: { type: string }
 *       401:
 *         description: Неверный логин или пароль
 *       403:
 *         description: Недостаточно прав
 */
router.post("/login", login);

/**
 * @swagger
 * /api/auth/logout:
 *   post:
 *     tags: [Auth]
 *     summary: Выход из системы
 *     security:
 *       - cookieAuth: []
 *     responses:
 *       204:
 *         description: Сессия завершена
 */
router.post("/logout", logout);

/**
 * @swagger
 * /api/auth/me:
 *   get:
 *     tags: [Auth]
 *     summary: Текущий пользователь
 *     security:
 *       - cookieAuth: []
 *     responses:
 *       200:
 *         description: Данные текущего пользователя
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 user: { $ref: "#/components/schemas/PublicUser" }
 *       401:
 *         description: Не авторизован
 */
router.get("/me", authenticate, me);

/**
 * @swagger
 * /api/auth/csrf:
 *   get:
 *     tags: [Auth]
 *     summary: Получить CSRF-токен
 *     responses:
 *       200:
 *         description: CSRF-токен
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 csrfToken: { type: string }
 */
router.get("/csrf", csrf);

export default router;