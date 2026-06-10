import { Router } from "express";
import { create, getOne, list, remove, update } from "../controllers/objects.controller.js";
import { authenticate, requireAdmin } from "../middleware/auth.js";
import { csrfProtection } from "../middleware/csrf.js";
const router = Router();
router.use(authenticate);

/**
 * @swagger
 * /api/objects:
 *   get:
 *     tags: [Objects]
 *     summary: Список объектов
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
router.get("/", list);

/**
 * @swagger
 * /api/objects/{id}:
 *   get:
 *     tags: [Objects]
 *     summary: Получить объект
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
 *         description: Объект
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 data:
 *                   $ref: "#/components/schemas/ObjectModel"
 *       404:
 *         description: Не найдено
 */
router.get("/:id", getOne);

/**
 * @swagger
 * /api/objects:
 *   post:
 *     tags: [Objects]
 *     summary: Создать объект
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
 *               name: { type: string, minLength: 1, maxLength: 255 }
 *               address: { type: string, maxLength: 500 }
 *               description: { type: string, maxLength: 5000 }
 *     responses:
 *       201:
 *         description: Создано
 *       400:
 *         description: Ошибка валидации
 */
router.post("/", requireAdmin, csrfProtection, create);

/**
 * @swagger
 * /api/objects/{id}:
 *   put:
 *     tags: [Objects]
 *     summary: Обновить объект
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
 *               name: { type: string, minLength: 1, maxLength: 255 }
 *               address: { type: string, maxLength: 500 }
 *               description: { type: string, maxLength: 5000 }
 *     responses:
 *       200:
 *         description: Обновлено
 *       404:
 *         description: Не найдено
 */
router.put("/:id", requireAdmin, csrfProtection, update);

/**
 * @swagger
 * /api/objects/{id}:
 *   delete:
 *     tags: [Objects]
 *     summary: Удалить объект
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
 */
router.delete("/:id", requireAdmin, csrfProtection, remove);

export default router;