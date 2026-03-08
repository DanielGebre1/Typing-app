import { Server } from "socket.io";

export interface QueueEntry {
    socketId: string;
    userId: string;
    userName: string;
    rating: number;
    joinedAt: number;
}

/**
 * In-memory matchmaking queue for ranked races.
 * Matches players within a rating tolerance that widens over time.
 */
export class MatchmakingService {
    private queue: QueueEntry[] = [];
    private io: Server;
    private matchInterval: ReturnType<typeof setInterval> | null = null;
    private onMatchFound: (players: QueueEntry[]) => void;

    // Base rating tolerance; widens over time
    private static readonly BASE_TOLERANCE = 100;
    private static readonly TOLERANCE_INCREASE_PER_10S = 25;
    private static readonly MIN_PLAYERS = 2;
    private static readonly MAX_PLAYERS = 4;
    private static readonly SWEEP_INTERVAL_MS = 3000;

    constructor(io: Server, onMatchFound: (players: QueueEntry[]) => void) {
        this.io = io;
        this.onMatchFound = onMatchFound;
        this.startPeriodicSweep();
    }

    /**
     * Add a player to the matchmaking queue.
     * Returns true if successfully added, false if already in queue.
     */
    addToQueue(entry: QueueEntry): boolean {
        // Prevent duplicates
        if (this.queue.some((q) => q.userId === entry.userId || q.socketId === entry.socketId)) {
            return false;
        }

        this.queue.push(entry);
        console.log(`[Matchmaking] ${entry.userName} (${entry.rating}) joined queue. Queue size: ${this.queue.length}`);

        // Immediately try to match
        this.attemptMatch();
        return true;
    }

    /**
     * Remove a player from the queue (cancel search or disconnect).
     */
    removeFromQueue(socketId: string): boolean {
        const index = this.queue.findIndex((q) => q.socketId === socketId);
        if (index !== -1) {
            const removed = this.queue.splice(index, 1)[0];
            console.log(`[Matchmaking] ${removed.userName} left queue. Queue size: ${this.queue.length}`);
            return true;
        }
        return false;
    }

    /**
     * Remove a player by userId.
     */
    removeByUserId(userId: string): boolean {
        const index = this.queue.findIndex((q) => q.userId === userId);
        if (index !== -1) {
            this.queue.splice(index, 1);
            return true;
        }
        return false;
    }

    /**
     * Check if a user is already in the queue.
     */
    isInQueue(userId: string): boolean {
        return this.queue.some((q) => q.userId === userId);
    }

    /**
     * Get the current queue size.
     */
    getQueueSize(): number {
        return this.queue.length;
    }

    /**
     * Attempt to match players from the queue.
     * Groups players within tolerance based on the longest-waiting player's tolerance.
     */
    private attemptMatch(): void {
        if (this.queue.length < MatchmakingService.MIN_PLAYERS) return;

        const now = Date.now();

        // Sort by join time (longest waiting first)
        const sorted = [...this.queue].sort((a, b) => a.joinedAt - b.joinedAt);

        for (const anchor of sorted) {
            // Calculate dynamic tolerance based on wait time
            const waitTimeSeconds = (now - anchor.joinedAt) / 1000;
            const tolerance =
                MatchmakingService.BASE_TOLERANCE +
                Math.floor(waitTimeSeconds / 10) * MatchmakingService.TOLERANCE_INCREASE_PER_10S;

            // Find compatible players
            const compatible = this.queue.filter(
                (q) =>
                    q.socketId !== anchor.socketId &&
                    Math.abs(q.rating - anchor.rating) <= tolerance
            );

            if (compatible.length >= MatchmakingService.MIN_PLAYERS - 1) {
                // Take up to MAX_PLAYERS total (anchor + compatible)
                const matchedPlayers = [anchor, ...compatible.slice(0, MatchmakingService.MAX_PLAYERS - 1)];

                // Remove matched players from queue
                for (const player of matchedPlayers) {
                    const idx = this.queue.findIndex((q) => q.socketId === player.socketId);
                    if (idx !== -1) this.queue.splice(idx, 1);
                }

                console.log(
                    `[Matchmaking] Match found! Players: ${matchedPlayers.map((p) => `${p.userName}(${p.rating})`).join(", ")}`
                );

                this.onMatchFound(matchedPlayers);
                return; // Process one match at a time
            }
        }
    }

    /**
     * Periodic sweep to re-attempt matching with widened tolerances.
     */
    private startPeriodicSweep(): void {
        this.matchInterval = setInterval(() => {
            if (this.queue.length >= MatchmakingService.MIN_PLAYERS) {
                this.attemptMatch();
            }
        }, MatchmakingService.SWEEP_INTERVAL_MS);
    }

    /**
     * Cleanup (for graceful shutdown).
     */
    destroy(): void {
        if (this.matchInterval) {
            clearInterval(this.matchInterval);
            this.matchInterval = null;
        }
        this.queue = [];
    }
}
