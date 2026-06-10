import { Router } from "express";
import { create, getOne, list, remove, update, updateStatus } from "../controllers/checkpoints.controller.js";
import { authenticate, requireAdmin } from "../middleware/auth.js";
import { csrfProtection } from "../middleware/csrf.js";
const router = Router();
router.use(authenticate);

/**
 * @swagger
 * /api/checkpoints:
 *   get:
 *     tags: [Checkpoints]
 *     summary: Список КПП
 *     security:
 *       - cookieAuth: []
 *     parameters:
 *       - name: eventId
 *         in: query
 *         schema:
 *           type: integer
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
router.get("/", list);

/**
 * @swagger
 * /api/checkpoints/{id}:
 *   get:
 *     tags: [Checkpoints]
 *     summary: Получить КПП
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
 *         description: КПП
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 data:
 *                   $ref: "#/components/schemas/Checkpoint"
 *       404:
 *         description: Не найдено
 */
router.get("/:id", getOne);

/**
 * @swagger
 * /api/checkpoints:
 *   post:
 *     tags: [Checkpoints]
 *     summary: Создать КПП
 *     security:
 *       - cookieAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             $ref: "#/components/schemas/CheckpointInput"
 *     responses:
 *       201:
 *         description: Создано
 *       400:
 *         description: Ошибка валидации
 */
router.post("/", requireAdmin, csrfProtection, create);

/**
 * @swagger
 * /api/checkpoints/{id}:
 *   put:
 *     tags: [Checkpoints]
 *     summary: Обновить КПП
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
 *             $ref: "#/components/schemas/CheckpointInput"
 *     responses:
 *       200:
 *         description: Обновлено
 *       404:
 *         description: Не найдено
 */
router.put("/:id", requireAdmin, csrfProtection, update);

/**
 * @swagger
 * /api/checkpoints/{id}/status:
 *   patch:
 *     tags: [Checkpoints]
 *     summary: Изменить статус КПП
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
 *             required: [status]
 *             properties:
 *               status:
 *                 type: string
 *                 enum: [active, inactive, emergency]
 *     responses:
 *       200:
 *         description: Статус обновлён
 *       400:
 *         description: Недопустимый статус
 */
router.patch("/:id/status", requireAdmin, csrfProtection, updateStatus);

/**
 * @swagger
 * /api/checkpoints/{id}:
 *   delete:
 *     tags: [Checkpoints]
 *     summary: Удалить КПП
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
 *         description: Невозможно удалить КПП с привязанными инцидентами
 */
router.delete("/:id", requireAdmin, csrfProtection, remove);

export default router;