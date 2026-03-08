import { Server } from "socket.io";
import { calculateMultiplayerRatings, type RatingChange } from "../utils/elo.js";
import * as raceHistoryService from "../services/raceHistoryService.js";

export interface Player {
    userId: string;
    name: string;
    socketId: string;
    progress: number;
    finished: boolean;
    finishTime?: number;
    isReady: boolean;
    rating?: number;
}

export interface Room {
    id: string;
    players: Player[];
    text: string;
    status: "waiting" | "countdown" | "racing" | "finished";
    startTime: number;
    results: Player[];
    ranked: boolean;
    ratingChanges?: RatingChange[];
}

const TEXTS = [
    "The quick brown fox jumps over the lazy dog. It is a very common pangram containing every letter of the English alphabet at least once.",
    "Programming is the process of creating a set of instructions that tell a computer how to perform a task.",
    "Typing fast is an essential skill in the modern digital age, allowing for improved productivity and communication speed.",
    "Real-time multiplayer games use technologies like WebSockets to maintain a persistent connection between the client and server.",
];

export class RoomManager {
    private rooms: Map<string, Room> = new Map();
    private io: Server;

    constructor(io: Server) {
        this.io = io;
    }

    private generateRoomId(): string {
        return Math.random().toString(36).substring(2, 8).toUpperCase();
    }

    private getRandomText(): string {
        return TEXTS[Math.floor(Math.random() * TEXTS.length)];
    }

    createRoom(socketId: string, userId: string, name: string, ranked: boolean = false): Room {
        const roomId = this.generateRoomId();
        const newRoom: Room = {
            id: roomId,
            players: [
                {
                    userId,
                    name,
                    socketId,
                    progress: 0,
                    finished: false,
                    isReady: false,
                },
            ],
            text: this.getRandomText(),
            status: "waiting",
            startTime: 0,
            results: [],
            ranked,
        };
        this.rooms.set(roomId, newRoom);
        return newRoom;
    }

    /**
     * Create a ranked room for matched players from matchmaking.
     * All players are auto-joined and auto-readied.
     */
    createRankedRoom(
        players: { socketId: string; userId: string; userName: string; rating: number }[]
    ): Room {
        const roomId = this.generateRoomId();
        const newRoom: Room = {
            id: roomId,
            players: players.map((p) => ({
                userId: p.userId,
                name: p.userName,
                socketId: p.socketId,
                progress: 0,
                finished: false,
                isReady: true,
                rating: p.rating,
            })),
            text: this.getRandomText(),
            status: "waiting",
            startTime: 0,
            results: [],
            ranked: true,
        };
        this.rooms.set(roomId, newRoom);
        return newRoom;
    }

    joinRoom(roomId: string, socketId: string, userId: string, name: string): Room {
        const room = this.rooms.get(roomId);
        if (!room) {
            throw new Error("Room not found");
        }
        if (room.status !== "waiting") {
            throw new Error("Game has already started");
        }
        if (room.players.some((p) => p.userId === userId)) {
            throw new Error("Player already in room");
        }

        room.players.push({
            userId,
            name,
            socketId,
            progress: 0,
            finished: false,
            isReady: false,
        });

        return room;
    }

    setPlayerReady(roomId: string, userId: string): Room | null {
        const room = this.rooms.get(roomId);
        if (!room) return null;

        const player = room.players.find((p) => p.userId === userId);
        if (player) {
            player.isReady = true;
        }

        if (
            room.status === "waiting" &&
            room.players.length >= 2 &&
            room.players.every((p) => p.isReady)
        ) {
            this.startCountdown(room);
        }

        return room;
    }

    startCountdown(room: Room) {
        room.status = "countdown";
        this.io.to(room.id).emit("countdown_start", room);

        let count = 5;
        const interval = setInterval(() => {
            count--;
            if (count <= 0) {
                clearInterval(interval);
                this.startRace(room);
            }
        }, 1000);
    }

    private startRace(room: Room) {
        room.status = "racing";
        room.startTime = Date.now();
        this.io.to(room.id).emit("race_start", room);

        // Auto-end race after 2 minutes if not finished
        setTimeout(() => {
            const activeRoom = this.rooms.get(room.id);
            if (activeRoom && activeRoom.status === "racing") {
                this.endRace(activeRoom);
            }
        }, 120000);
    }

    updateProgress(roomId: string, userId: string, progress: number): Room | null {
        const room = this.rooms.get(roomId);
        if (!room || room.status !== "racing") return null;

        const player = room.players.find((p) => p.userId === userId);
        if (!player || player.finished) return null;

        // Anti-cheat: Validate progress increment
        if (progress - player.progress > 20) {
            console.warn(`Suspicious progress jump for user ${userId}: ${player.progress} -> ${progress}`);
            return room; // Ignore update
        }

        // Anti-cheat: Ensure minimum time has passed for this amount of progress
        const elapsedTime = Date.now() - room.startTime;
        const minTimeForProgress = (progress / 100) * 1000;
        if (elapsedTime < minTimeForProgress) {
            console.warn(`Suspicious fast typing for user ${userId}`);
            return room;
        }

        player.progress = Math.min(100, progress);

        this.io.to(room.id).emit("progress_update", room.players);

        if (player.progress === 100) {
            this.finishRaceForPlayer(room, player);
        }

        return room;
    }

    private finishRaceForPlayer(room: Room, player: Player) {
        player.finished = true;
        player.finishTime = Date.now();
        room.results.push(player);

        if (room.players.every((p) => p.finished)) {
            this.endRace(room);
        }
    }

    private async endRace(room: Room) {
        room.status = "finished";

        // Set finished for any players who didn't finish
        room.players.forEach((p) => {
            if (!p.finished) {
                p.finished = true;
                p.finishTime = Date.now() + 10000; // Penalize players who didn't finish
                room.results.push(p);
            }
        });

        room.results.sort((a, b) => (a.finishTime || 0) - (b.finishTime || 0));

        // Handle ranked rating updates
        if (room.ranked) {
            try {
                const playerRatings = room.results.map((p, index) => ({
                    userId: p.userId,
                    rating: p.rating || 1000,
                    position: index + 1,
                }));

                const ratingChanges = calculateMultiplayerRatings(playerRatings);
                room.ratingChanges = ratingChanges;

                // Build race history results
                const historyResults = room.results.map((p, index) => {
                    const rc = ratingChanges.find((r) => r.userId === p.userId);
                    return {
                        userId: p.userId,
                        name: p.name,
                        position: index + 1,
                        ratingBefore: rc?.oldRating || 1000,
                        ratingAfter: rc?.newRating || 1000,
                    };
                });

                // Save race history
                await raceHistoryService.saveRaceHistory(room.id, historyResults, true);

                // Update user ratings in DB
                const ratingUpdates = ratingChanges.map((rc, index) => ({
                    userId: rc.userId,
                    newRating: rc.newRating,
                    won: index === 0, // First place wins
                }));
                await raceHistoryService.updateUserRatings(ratingUpdates);

                // Emit rating update to all players in the room
                this.io.to(room.id).emit("rating_updated", ratingChanges);

                console.log(`[Ranked] Race ${room.id} finished. Rating changes:`, ratingChanges);
            } catch (error) {
                console.error("[Ranked] Failed to process rating updates:", error);
            }
        }

        this.io.to(room.id).emit("race_results", room);
    }

    handleDisconnect(socketId: string) {
        for (const [roomId, room] of this.rooms.entries()) {
            const playerIndex = room.players.findIndex((p) => p.socketId === socketId);
            if (playerIndex !== -1) {
                const player = room.players[playerIndex];
                room.players.splice(playerIndex, 1);

                if (room.players.length === 0) {
                    this.rooms.delete(roomId);
                } else {
                    this.io.to(roomId).emit("player_left", { userId: player.userId, players: room.players });

                    if (room.status === "racing" && room.players.every((p) => p.finished)) {
                        this.endRace(room);
                    }
                }
                break;
            }
        }
    }

    /**
     * Get a room by its ID.
     */
    getRoom(roomId: string): Room | undefined {
        return this.rooms.get(roomId);
    }
}
