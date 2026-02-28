import type { Request, Response } from "express";
import { asyncHandler } from "../middleware/asyncHandler.js";
import { authMiddleware } from "../middleware/auth.js";
import { validate } from "../middleware/validate.js";
import { registerSchema, loginSchema } from "../validators/authValidators.js";
import * as authService from "../services/authService.js";
import { sendSuccess } from "../utils/response.js";

export const register = asyncHandler(async (req: Request, res: Response) => {
  const data = req.body as Parameters<typeof authService.register>[0];
  const result = await authService.register(data);
  sendSuccess(res, result, 201);
});

export const login = asyncHandler(async (req: Request, res: Response) => {
  const data = req.body as Parameters<typeof authService.login>[0];
  const result = await authService.login(data);
  sendSuccess(res, result);
});

export const me = asyncHandler(async (req: Request, res: Response) => {
  if (!req.user) throw new Error("User not set");
  const user = await authService.getMe(req.user.userId);
  sendSuccess(res, user);
});

export const registerValidation = validate(registerSchema, "body");
export const loginValidation = validate(loginSchema, "body");
export const requireAuth = authMiddleware;
