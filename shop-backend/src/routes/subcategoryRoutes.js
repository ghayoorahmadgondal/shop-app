import express from "express";
import {
  getSubcategories,
  createSubcategory,
  deleteSubcategory,
} from "../controllers/categoryController.js";
import { authRequired, adminOnly } from "../middleware/auth.js";

const router = express.Router();

router.get("/", getSubcategories);
router.post("/", authRequired, adminOnly, createSubcategory);
router.delete("/:id", authRequired, adminOnly, deleteSubcategory);

export default router;