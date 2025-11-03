// src/routes/taskRoutes.js

import express from "express";
import {
  getTasks,
  updateTask,
  deleteTask,
  addTask,
} from "../controllers/taskController.js";
import { signup, login, refreshAccessToken, logout } from "../controllers/authController.js";
import { authenticate } from "../controllers/authMiddleware.js";

const router = express.Router();

router.post("/signup", signup);
router.post("/login", login);
router.post("/refresh-token", refreshAccessToken);
router.post("/logout", logout);
router.get("/", authenticate, getTasks);
router.post("/", authenticate, addTask);
router.put("/:id", authenticate, updateTask);
router.delete("/:id", authenticate, deleteTask);

export default router;
