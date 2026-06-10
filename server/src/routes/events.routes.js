import { Router } from "express";
import { create, getOne, list, remove, update } from "../controllers/events.controller.js";
import { authenticate, requireAdmin } from "../middleware/auth.js";
import { csrfProtection } from "../middleware/csrf.js";
const router = Router();
router.use(authenticate);

/**
 * @swagger
 * /api/events:
 *   get:
 *     tags: [Events]
 *     summary: Список мероприятий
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
router.get("/", list);

/**
 * @swagger
 * /api/events/{id}:
 *   get:
 *     tags: [Events]
 *     summary: Получить мероприятие
 *     security:
 *       - cookieAuth: []
 *     parameters:
 *       - name: id
 *         in: path
 *         required: true
 *         schema:
 *           type: integer
 *     responses:
 *       200:
 *         description: Мероприятие
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 data:
 *                   $ref: "#/components/schemas/Event"
 *       404:
 *         description: Не найдено
 */
router.get("/:id", getOne);

/**
 * @swagger
 * /api/events:
 *   post:
 *     tags: [Events]
 *     summary: Создать мероприятие
 *     security:
 *       - cookieAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [name]
 *             properties:
 *               name: { type: string, minLength: 1, maxLength: 150 }
 *               startDate: { type: string, format: date-time, nullable: true }
 *               endDate: { type: string, format: date-time, nullable: true }
 *               objectId: { type: integer, nullable: true }
 *     responses:
 *       201:
 *         description: Создано
 *       400:
 *         description: Ошибка валидации
 */
router.post("/", requireAdmin, csrfProtection, create);

/**
 * @swagger
 * /api/events/{id}:
 *   put:
 *     tags: [Events]
 *     summary: Обновить мероприятие
 *     security:
 *       - cookieAuth: []
 *     parameters:
 *       - name: id
 *         in: path
 *         required: true
 *         schema:
 *           type: integer
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [name]
 *             properties:
 *               name: { type: string, minLength: 1, maxLength: 150 }
 *               startDate: { type: string, format: date-time, nullable: true }
 *               endDate: { type: string, format: date-time, nullable: true }
 *               objectId: { type: integer, nullable: true }
 *     responses:
 *       200:
 *         description: Обновлено
 *       404:
 *         description: Не найдено
 */
router.put("/:id", requireAdmin, csrfProtection, update);

/**
 * @swagger
 * /api/events/{id}:
 *   delete:
 *     tags: [Events]
 *     summary: Удалить мероприятие
 *     security:
 *       - cookieAuth: []
 *     parameters:
 *       - name: id
 *         in: path
 *         required: true
 *         schema:
 *           type: integer
 *     responses:
 *       204:
 *         description: Удалено
 *       409:
 *         description: Невозможно удалить мероприятие с привязанными КПП
 */
router.delete("/:id", requireAdmin, csrfProtection, remove);

export default router;