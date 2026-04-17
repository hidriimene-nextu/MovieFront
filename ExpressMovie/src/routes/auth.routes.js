import { Router } from "express";
import { requireAuth, requireAdmin } from "../auth.middleware.js";
import {
  register,
  login,
  refresh,
  logout,
  me,
  getAllUsers,
} from "../controllers/auth.controller.js";

const router = Router();

router.post("/register", register);
router.post("/login", login);
router.post("/refresh", refresh);
router.post("/logout", logout);
router.get("/me", requireAuth, me);
router.get("/users", requireAuth, requireAdmin, getAllUsers);

export default router;
