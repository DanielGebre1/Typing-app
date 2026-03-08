/**
 * ELO Rating Calculation Utility
 *
 * Implements the standard ELO formula adapted for multiplayer races.
 * K-factor: 32 (standard for new/intermediate players)
 */

const K_FACTOR = 32;

export interface PlayerRating {
    userId: string;
    rating: number;
    position: number; // 1 = first place, 2 = second, etc.
}

export interface RatingChange {
    userId: string;
    oldRating: number;
    newRating: number;
    change: number;
}

/**
 * Calculate the expected score of playerA against playerB.
 * E = 1 / (1 + 10^((ratingB - ratingA) / 400))
 */
export function calculateExpectedScore(ratingA: number, ratingB: number): number {
    return 1 / (1 + Math.pow(10, (ratingB - ratingA) / 400));
}

/**
 * Calculate the new rating after a single match.
 * R' = R + K * (S - E)
 *
 * @param currentRating - Current ELO rating
 * @param actualScore - 1 for win, 0 for loss, 0.5 for draw
 * @param expectedScore - Expected score from calculateExpectedScore()
 * @param k - K-factor (default 32)
 */
export function calculateNewRating(
    currentRating: number,
    actualScore: number,
    expectedScore: number,
    k: number = K_FACTOR
): number {
    return Math.round(currentRating + k * (actualScore - expectedScore));
}

/**
 * Calculate multiplayer ELO rating changes.
 *
 * For multiplayer races, each player is compared pairwise against every other player.
 * A player who finishes ahead of another scores 1 (win), behind scores 0 (loss).
 * The total rating change is the sum of the pairwise changes, divided by (N-1)
 * to normalize so that a single race doesn't cause extreme swings.
 *
 * @param players Array of players with their current rating and finish position
 * @returns Array of rating changes for each player
 */
export function calculateMultiplayerRatings(players: PlayerRating[]): RatingChange[] {
    if (players.length < 2) {
        return players.map((p) => ({
            userId: p.userId,
            oldRating: p.rating,
            newRating: p.rating,
            change: 0,
        }));
    }

    const numOpponents = players.length - 1;

    return players.map((player) => {
        let totalRatingChange = 0;

        for (const opponent of players) {
            if (opponent.userId === player.userId) continue;

            const expectedScore = calculateExpectedScore(player.rating, opponent.rating);

            // Player with lower position number (e.g. 1st) beat the one with higher (e.g. 3rd)
            let actualScore: number;
            if (player.position < opponent.position) {
                actualScore = 1; // win
            } else if (player.position > opponent.position) {
                actualScore = 0; // loss
            } else {
                actualScore = 0.5; // tie (same position, shouldn't normally happen)
            }

            totalRatingChange += K_FACTOR * (actualScore - expectedScore);
        }

        // Normalize by number of opponents to prevent extreme swings
        const normalizedChange = Math.round(totalRatingChange / numOpponents);
        const newRating = Math.max(0, player.rating + normalizedChange); // Floor at 0

        return {
            userId: player.userId,
            oldRating: player.rating,
            newRating,
            change: newRating - player.rating,
        };
    });
}
