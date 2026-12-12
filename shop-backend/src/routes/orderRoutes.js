import express from "express";
import {
  createOrder,
  getOrders,
  getOrderById,
  updateOrderStatus,
} from "../controllers/orderController.js";
import { authRequired, adminOnly } from "../middleware/auth.js";

const router = express.Router();
router.use(authRequired);

router.post("/", createOrder);
router.get("/", getOrders);
router.get("/:id", getOrderById);
router.patch("/:id/status", adminOnly, updateOrderStatus);

export default router;