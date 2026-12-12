import express from "express";
import {
  getProducts,
  getAllProductsAdmin,
  getProductById,
  createProduct,
  updateProduct,
  deleteProduct,
} from "../controllers/productController.js";
import { authRequired, adminOnly } from "../middleware/auth.js";

const router = express.Router();

router.get("/", getProducts);
router.get("/all", authRequired, adminOnly, getAllProductsAdmin); // must stay above "/:id"
router.get("/:id", getProductById);
router.post("/", authRequired, adminOnly, createProduct);
router.put("/:id", authRequired, adminOnly, updateProduct);
router.delete("/:id", authRequired, adminOnly, deleteProduct);

export default router;