import express from "express";
import {
  getCategories,
  createCategory,
  updateCategory,
  deleteCategory,
} from "../controllers/categoryController.js";
import { authRequired, adminOnly } from "../middleware/auth.js";

const router = express.Router();

router.get("/", getCategories);
router.post("/", authRequired, adminOnly, createCategory);
router.put("/:id", authRequired, adminOnly, updateCategory);
router.delete("/:id", authRequired, adminOnly, deleteCategory);

export default router;