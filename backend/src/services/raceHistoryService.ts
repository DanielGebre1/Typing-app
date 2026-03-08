import { prisma } from "../prisma/client.js";

export interface RaceResult {
    userId: string;
    name: string;
    position: number;
    ratingBefore: number;
    ratingAfter: number;
}

/**
 * Save race history to the database.
 */
export async function saveRaceHistory(
    roomId: string,
    results: RaceResult[],
    ranked: boolean
) {
    const participantIds = results.map((r) => r.userId);

    const raceHistory = await prisma.raceHistory.create({
        data: {
            roomId,
            results: results as any,
            ranked,
            participants: {
                connect: participantIds.map((id) => ({ id })),
            },
        },
    });

    return raceHistory;
}

/**
 * Batch update user ratings and stats after a ranked race.
 */
export async function updateUserRatings(
    ratingChanges: {
        userId: string;
        newRating: number;
        won: boolean;
    }[]
) {
    const updates = ratingChanges.map((change) =>
        prisma.user.update({
            where: { id: change.userId },
            data: {
                rating: change.newRating,
                totalRaces: { increment: 1 },
                wins: change.won ? { increment: 1 } : undefined,
                losses: !change.won ? { increment: 1 } : undefined,
            },
        })
    );

    await prisma.$transaction(updates);
}

/**
 * Get ranked leaderboard sorted by rating descending.
 */
export async function getRankedLeaderboard(limit: number) {
    const users = await prisma.user.findMany({
        where: { totalRaces: { gt: 0 } },
        orderBy: { rating: "desc" },
        take: limit,
        select: {
            id: true,
            name: true,
            rating: true,
            totalRaces: true,
            wins: true,
            losses: true,
        },
    });

    return users;
}
