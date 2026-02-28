import { Router } from "express";
import {
  createResult,
  getMyResults,
  getLeaderboard,
  createResultValidation,
  leaderboardQueryValidation,
  requireAuth,
} from "../controllers/resultsController.js";

const router = Router();

router.post("/", requireAuth, createResultValidation, createResult);
router.get("/me", requireAuth, getMyResults);
router.get("/leaderboard", leaderboardQueryValidation, getLeaderboard);

export default router;
