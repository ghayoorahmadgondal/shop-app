import express from "express";
import { getStats, getNotifications, markAllRead, markRead } from "../controllers/adminController.js";
import { authRequired, adminOnly } from "../middleware/auth.js";

const router = express.Router();
router.use(authRequired, adminOnly);

router.get("/stats", getStats);
router.get("/notifications", getNotifications);
router.patch("/notifications/read-all", markAllRead);
router.patch("/notifications/:id/read", markRead);

export default router;