import { z } from "zod";

export const createResultSchema = z.object({
  wpm: z.number().min(0),
  rawWpm: z.number().min(0),
  accuracy: z.number().min(0).max(100),
  duration: z.number().int().min(1).max(3600), // 1s to 1h
});

export const leaderboardQuerySchema = z.object({
  limit: z
    .string()
    .optional()
    .transform((v) => (v ? parseInt(v, 10) : 10))
    .pipe(z.number().int().min(1).max(100)),
});

export type CreateResultInput = z.infer<typeof createResultSchema>;
export type LeaderboardQuery = z.infer<typeof leaderboardQuerySchema>;
