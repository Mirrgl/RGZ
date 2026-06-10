import { Router } from "express";
import { list } from "../controllers/audit.controller.js";
import { authenticate } from "../middleware/auth.js";
const router = Router();
router.use(authenticate);

/**
 * @swagger
 * /api/audit:
 *   get:
 *     tags: [Audit]
 *     summary: Журнал действий
 *     security:
 *       - cookieAuth: []
 *     parameters:
 *       - name: limit
 *         in: query
 *         schema:
 *           type: integer
 *           minimum: 1
 *           maximum: 200
 *           default: 100
 *     responses:
 *       200:
 *         description: Список записей аудита
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 data:
 *                   type: array
 *                   items:
 *                     $ref: "#/components/schemas/AuditLog"
 */
router.get("/", list);

export default router;