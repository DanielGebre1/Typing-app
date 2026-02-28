import api from "./axios";
import { LeaderboardEntry } from "./auth.api";

export interface SaveResultPayload {
  wpm: number;
  rawWpm: number;
  accuracy: number;
  duration: number;
}

export interface SaveResultResponse {
  success: boolean;
  message?: string;
}

export async function saveResult(payload: SaveResultPayload): Promise<SaveResultResponse> {
  const res = await api.post<SaveResultResponse>("/api/results", payload);
  return res.data;
}

export async function getLeaderboard(limit = 10): Promise<LeaderboardEntry[]> {
  const res = await api.get<{ success: boolean; data: LeaderboardEntry[] }>(
    "/api/results/leaderboard",
    { params: { limit } }
  );
  return res.data.data;
}
