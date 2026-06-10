import { Router } from "express";
import { getCheckpoints, getEmployees, getEvents, getFilters, getGuards, getObjects, getUsersByEvent } from "../controllers/reference.controller.js";
import { authenticate } from "../middleware/auth.js";
const router = Router();
router.use(authenticate);

/**
 * @swagger
 * /api/reference/events:
 *   get:
 *     tags: [Reference]
 *     summary: Справочник мероприятий
 *     security:
 *       - cookieAuth: []
 *     responses:
 *       200:
 *         description: Список мероприятий
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 data:
 *                   type: array
 *                   items:
 *                     $ref: "#/components/schemas/Event"
 */
router.get("/events", getEvents);

/**
 * @swagger
 * /api/reference/checkpoints:
 *   get:
 *     tags: [Reference]
 *     summary: Справочник КПП
 *     security:
 *       - cookieAuth: []
 *     parameters:
 *       - name: eventId
 *         in: query
 *         schema: { type: integer }
 *         description: Фильтр по мероприятию
 *     responses:
 *       200:
 *         description: Список КПП
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 data:
 *                   type: array
 *                   items:
 *                     $ref: "#/components/schemas/Checkpoint"
 */
router.get("/checkpoints", getCheckpoints);

/**
 * @swagger
 * /api/reference/objects:
 *   get:
 *     tags: [Reference]
 *     summary: Справочник объектов
 *     security:
 *       - cookieAuth: []
 *     responses:
 *       200:
 *         description: Список объектов
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 data:
 *                   type: array
 *                   items:
 *                     $ref: "#/components/schemas/ObjectModel"
 */
router.get("/objects", getObjects);

/**
 * @swagger
 * /api/reference/guards:
 *   get:
 *     tags: [Reference]
 *     summary: Справочник охранников (ГБР) по КПП
 *     security:
 *       - cookieAuth: []
 *     parameters:
 *       - name: checkpointId
 *         in: query
 *         required: true
 *         schema: { type: integer }
 *     responses:
 *       200:
 *         description: Список охранников
 *       400:
 *         description: Некорректный идентификатор КПП
 */
router.get("/guards", getGuards);

/**
 * @swagger
 * /api/reference/employees:
 *   get:
 *     tags: [Reference]
 *     summary: Справочник сотрудников (Охрана) по КПП
 *     security:
 *       - cookieAuth: []
 *     parameters:
 *       - name: checkpointId
 *         in: query
 *         required: true
 *         schema: { type: integer }
 *     responses:
 *       200:
 *         description: Список сотрудников
 *       400:
 *         description: Некорректный идентификатор КПП
 */
router.get("/employees", getEmployees);

/**
 * @swagger
 * /api/reference/users-by-event:
 *   get:
 *     tags: [Reference]
 *     summary: Пользователи по мероприятию
 *     security:
 *       - cookieAuth: []
 *     parameters:
 *       - name: eventId
 *         in: query
 *         required: true
 *         schema: { type: integer }
 *     responses:
 *       200:
 *         description: Список пользователей
 *       400:
 *         description: Некорректный идентификатор мероприятия
 */
router.get("/users-by-event", getUsersByEvent);

/**
 * @swagger
 * /api/reference/filters:
 *   get:
 *     tags: [Reference]
 *     summary: Справочник фильтров
 *     security:
 *       - cookieAuth: []
 *     responses:
 *       200:
 *         description: Справочник фильтров
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 data:
 *                   type: object
 */
router.get("/filters", getFilters);

export default router;