import { Router } from "express";
import { create, getOne, list, remove, transition, update } from "../controllers/incidents.controller.js";
import { authenticate, requireAdmin, requireRole } from "../middleware/auth.js";
import { csrfProtection } from "../middleware/csrf.js";
const router = Router();
router.use(authenticate);

/**
 * @swagger
 * /api/incidents:
 *   get:
 *     tags: [Incidents]
 *     summary: Список инцидентов
 *     security:
 *       - cookieAuth: []
 *     parameters:
 *       - name: page
 *         in: query
 *         schema: { type: integer, default: 1 }
 *       - name: limit
 *         in: query
 *         schema: { type: integer, default: 20 }
 *       - name: state
 *         in: query
 *         schema: { type: string }
 *       - name: type
 *         in: query
 *         schema: { type: string }
 *       - name: threatLevel
 *         in: query
 *         schema: { type: string }
 *       - name: checkpointId
 *         in: query
 *         schema: { type: integer }
 *       - name: eventId
 *         in: query
 *         schema: { type: integer }
 *       - name: dateFrom
 *         in: query
 *         schema: { type: string, format: date }
 *       - name: dateTo
 *         in: query
 *         schema: { type: string, format: date }
 *       - name: search
 *         in: query
 *         schema: { type: string }
 *     responses:
 *       200:
 *         description: Список инцидентов с пагинацией
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 data:
 *                   type: array
 *                   items:
 *                     $ref: "#/components/schemas/Incident"
 *                 pagination:
 *                   type: object
 *                   properties:
 *                     page: { type: integer }
 *                     limit: { type: integer }
 *                     total: { type: integer }
 *                     totalPages: { type: integer }
 */
router.get("/", list);

/**
 * @swagger
 * /api/incidents/{id}:
 *   get:
 *     tags: [Incidents]
 *     summary: Получить инцидент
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
 *         description: Инцидент
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 data:
 *                   $ref: "#/components/schemas/Incident"
 *       404:
 *         description: Не найдено
 */
router.get("/:id", getOne);

/**
 * @swagger
 * /api/incidents:
 *   post:
 *     tags: [Incidents]
 *     summary: Создать инцидент
 *     security:
 *       - cookieAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             $ref: "#/components/schemas/IncidentInput"
 *     responses:
 *       201:
 *         description: Создано
 *       400:
 *         description: Ошибка валидации
 */
router.post("/", requireRole("admin", "Охрана"), csrfProtection, create);

/**
 * @swagger
 * /api/incidents/{id}/transition:
 *   post:
 *     tags: [Incidents]
 *     summary: Переход статуса инцидента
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
 *             required: [action]
 *             properties:
 *               action:
 *                 type: string
 *                 enum: [take, close, confirm]
 *                 description: take (Новый→В работе), close (В работе→Закрыт охранником), confirm (Закрыт охранником→Ликвидирован)
 *     responses:
 *       200:
 *         description: Статус изменён
 *       400:
 *         description: Некорректный переход
 *       403:
 *         description: Недостаточно прав
 *       409:
 *         description: Переход недоступен
 */
router.post("/:id/transition", requireRole("admin", "ГБР", "Охрана"), csrfProtection, transition);

/**
 * @swagger
 * /api/incidents/{id}:
 *   put:
 *     tags: [Incidents]
 *     summary: Обновить инцидент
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
 *             $ref: "#/components/schemas/IncidentInput"
 *     responses:
 *       200:
 *         description: Обновлено
 *       404:
 *         description: Не найдено
 */
router.put("/:id", requireAdmin, csrfProtection, update);

/**
 * @swagger
 * /api/incidents/{id}:
 *   delete:
 *     tags: [Incidents]
 *     summary: Удалить инцидент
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
 *       404:
 *         description: Не найдено
 *       409:
 *         description: Удаление возможно только после ликвидации
 */
router.delete("/:id", requireAdmin, csrfProtection, remove);

export default router;