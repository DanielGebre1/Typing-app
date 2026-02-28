import type { Request, Response } from "express";
import { asyncHandler } from "../middleware/asyncHandler.js";
import { authMiddleware } from "../middleware/auth.js";
import { validate } from "../middleware/validate.js";
import { createResultSchema, leaderboardQuerySchema } from "../validators/resultValidators.js";
import * as resultsService from "../services/resultsService.js";
import { sendSuccess } from "../utils/response.js";

export const createResult = asyncHandler(async (req: Request, res: Response) => {
  if (!req.user) throw new Error("User not set");
  const data = req.body as Parameters<typeof resultsService.createResult>[1];
  const result = await resultsService.createResult(req.user.userId, data);
  sendSuccess(res, result, 201);
});

export const getMyResults = asyncHandler(async (req: Request, res: Response) => {
  if (!req.user) throw new Error("User not set");
  const results = await resultsService.getMyResults(req.user.userId);
  sendSuccess(res, results);
});

export const getLeaderboard = asyncHandler(async (req: Request, res: Response) => {
  const limit = (req.query as unknown as { limit: number }).limit ?? 10;
  const results = await resultsService.getLeaderboard(limit);
  sendSuccess(res, results);
});

export const createResultValidation = validate(createResultSchema, "body");
export const leaderboardQueryValidation = validate(leaderboardQuerySchema, "query");
export const requireAuth = authMiddleware;
