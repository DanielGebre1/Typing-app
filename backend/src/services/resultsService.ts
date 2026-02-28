import { prisma } from "../prisma/client.js";
import { AppError } from "../middleware/errorHandler.js";
import type { CreateResultInput } from "../validators/resultValidators.js";

export async function createResult(userId: string, input: CreateResultInput) {
  const result = await prisma.typingResult.create({
    data: {
      userId,
      wpm: input.wpm,
      rawWpm: input.rawWpm,
      accuracy: input.accuracy,
      duration: input.duration,
    },
  });
  return result;
}

export async function getMyResults(userId: string) {
  const results = await prisma.typingResult.findMany({
    where: { userId },
    orderBy: { createdAt: "desc" },
  });
  return results;
}

export async function getLeaderboard(limit: number) {
  const results = await prisma.typingResult.findMany({
    take: limit,
    orderBy: { wpm: "desc" },
    include: {
      user: {
        select: { name: true },
      },
    },
  });
  return results.map((r) => ({
    id: r.id,
    wpm: r.wpm,
    rawWpm: r.rawWpm,
    accuracy: r.accuracy,
    duration: r.duration,
    createdAt: r.createdAt,
    userName: r.user.name,
  }));
}
