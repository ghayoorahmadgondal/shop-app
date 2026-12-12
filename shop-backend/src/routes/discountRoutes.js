import express from "express";
import {
  listDiscounts,
  saveDiscount,
  toggleDiscount,
  deleteDiscount,
} from "../controllers/discountController.js";
import { authRequired, adminOnly } from "../middleware/auth.js";

const router = express.Router();
router.use(authRequired, adminOnly);

router.get("/", listDiscounts);
router.post("/", saveDiscount);
router.patch("/:id", toggleDiscount);
router.delete("/:id", deleteDiscount);

export default router;