import { Router } from "express";
import {
  register,
  login,
  me,
  registerValidation,
  loginValidation,
  requireAuth,
} from "../controllers/authController.js";

const router = Router();

router.post("/register", registerValidation, register);
router.post("/login", loginValidation, login);
router.get("/me", requireAuth, me);

export default router;
