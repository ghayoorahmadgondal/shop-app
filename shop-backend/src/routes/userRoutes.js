import express from "express";
import {
  registerUser,
  loginUser,
  getUsers,
  getUserById,
  deleteUser,
} from "../controllers/userController.js";
import { authRequired, adminOnly } from "../middleware/auth.js";

const router = express.Router();

router.post("/register", registerUser);
router.post("/login", loginUser);
router.get("/", authRequired, adminOnly, getUsers);
router.get("/:id", authRequired, adminOnly, getUserById);
router.delete("/:id", authRequired, adminOnly, deleteUser);

export default router;