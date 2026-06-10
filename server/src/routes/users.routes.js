import { Router } from "express";
import { list, listRequests, approveRequest, rejectRequest, updateRole, deleteUserController } from "../controllers/users.controller.js";
import { authenticate, requireAdmin } from "../middleware/auth.js";
import { csrfProtection } from "../middleware/csrf.js";
const router = Router();
router.use(authenticate);

/**
 * @swagger
 * /api/users:
 *   get:
 *     tags: [Users]
 *     summary: Список пользователей
 *     security:
 *       - cookieAuth: []
 *     responses:
 *       200:
 *         description: Список пользователей
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 data:
 *                   type: array
 *                   items:
 *                     $ref: "#/components/schemas/User"
 */
router.get("/", requireAdmin, list);

/**
 * @swagger
 * /api/users/requests:
 *   get:
 *     tags: [Users]
 *     summary: Список подтверждённых заявок на регистрацию
 *     security:
 *       - cookieAuth: []
 *     responses:
 *       200:
 *         description: Заявки
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 data:
 *                   type: array
 *                   items:
 *                     $ref: "#/components/schemas/RegistrationRequest"
 */
router.get("/requests", requireAdmin, listRequests);

/**
 * @swagger
 * /api/users/requests/{id}/approve:
 *   post:
 *     tags: [Users]
 *     summary: Одобрить заявку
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
 *             required: [role]
 *             properties:
 *               role:
 *                 type: string
 *                 enum: [ГБР, Охрана]
 *               eventId: { type: integer, nullable: true }
 *               checkpointId: { type: integer, nullable: true }
 *     responses:
 *       201:
 *         description: Пользователь создан
 *       400:
 *         description: Ошибка валидации
 *       409:
 *         description: Конфликт
 */
router.post("/requests/:id/approve", requireAdmin, csrfProtection, approveRequest);

/**
 * @swagger
 * /api/users/requests/{id}/reject:
 *   post:
 *     tags: [Users]
 *     summary: Отклонить заявку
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
 *         description: Заявка удалена
 */
router.post("/requests/:id/reject", requireAdmin, csrfProtection, rejectRequest);

/**
 * @swagger
 * /api/users/{id}/role:
 *   patch:
 *     tags: [Users]
 *     summary: Изменить роль/доступ пользователя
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
 *             required: [role]
 *             properties:
 *               role:
 *                 type: string
 *                 enum: [admin, ГБР, Охрана]
 *               checkpointId: { type: integer, nullable: true }
 *               eventId: { type: integer, nullable: true }
 *               active: { type: boolean }
 *     responses:
 *       200:
 *         description: Обновлено
 *       400:
 *         description: Ошибка валидации
 */
router.patch("/:id/role", requireAdmin, csrfProtection, updateRole);

/**
 * @swagger
 * /api/users/{id}:
 *   delete:
 *     tags: [Users]
 *     summary: Удалить пользователя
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
 *       400:
 *         description: Нельзя удалить себя
 */
router.delete("/:id", requireAdmin, csrfProtection, deleteUserController);

export default router;