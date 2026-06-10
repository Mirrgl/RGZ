import { listAuditLog } from "../models/audit.model.js";
import { asyncHandler } from "../utils/http.js";
export const list = asyncHandler(async (req, res) => {
  const limit = Number.isInteger(Number(req.query.limit)) ? Math.min(Math.max(Number(req.query.limit), 1), 200) : 100;
  res.json({
    data: await listAuditLog(req.user, {
      limit
    })
  });
});