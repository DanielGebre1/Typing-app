import { Router } from "express";
import type { Request, Response } from "express";
import { asyncHandler } from "../middleware/asyncHandler.js";
import * as raceHistoryService from "../services/raceHistoryService.js";
import { sendSuccess } from "../utils/response.js";

const router = Router();

router.get(
    "/ranked",
    asyncHandler(async (req: Request, res: Response) => {
        const limit = parseInt(req.query.limit as string) || 20;
        const clamped = Math.min(Math.max(limit, 1), 100);
        const leaderboard = await raceHistoryService.getRankedLeaderboard(clamped);
        sendSuccess(res, leaderboard);
    })
);

export default router;
