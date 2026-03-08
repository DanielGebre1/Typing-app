import { Server, Socket } from "socket.io";
import { Server as HttpServer } from "http";
import { RoomManager } from "../services/RoomManager.js";
import { MatchmakingService, type QueueEntry } from "../services/MatchmakingService.js";
import { prisma } from "../prisma/client.js";

export const initSocket = (httpServer: HttpServer) => {
    const io = new Server(httpServer, {
        cors: {
            origin: "*",
            methods: ["GET", "POST"],
        },
    });

    const roomManager = new RoomManager(io);

    // Callback when matchmaking finds a match
    const handleMatchFound = (players: QueueEntry[]) => {
        const room = roomManager.createRankedRoom(
            players.map((p) => ({
                socketId: p.socketId,
                userId: p.userId,
                userName: p.userName,
                rating: p.rating,
            }))
        );

        // Join all matched players to the socket room
        for (const player of players) {
            const playerSocket = io.sockets.sockets.get(player.socketId);
            if (playerSocket) {
                playerSocket.join(room.id);
                playerSocket.emit("matchmaking_found", room);
            }
        }

        // Start countdown immediately since all players are auto-ready
        setTimeout(() => {
            roomManager.startCountdown(room);
        }, 2000); // 2s delay so clients can render the room first
    };

    const matchmaking = new MatchmakingService(io, handleMatchFound);

    io.on("connection", (socket: Socket) => {
        console.log(`Socket connected: ${socket.id}`);

        socket.on("create_room", (data: { userId: string; name: string }) => {
            try {
                const room = roomManager.createRoom(socket.id, data.userId, data.name, false);
                socket.join(room.id);
                socket.emit("room_joined", room);
            } catch (error: any) {
                socket.emit("error", { message: error.message });
            }
        });

        socket.on("join_room", (data: { roomId: string; userId: string; name: string }) => {
            try {
                const room = roomManager.joinRoom(data.roomId, socket.id, data.userId, data.name);
                socket.join(room.id);
                socket.emit("room_joined", room);
                socket.to(room.id).emit("player_joined", room.players);
            } catch (error: any) {
                socket.emit("error", { message: error.message });
            }
        });

        socket.on("player_ready", (data: { roomId: string; userId: string }) => {
            try {
                const room = roomManager.setPlayerReady(data.roomId, data.userId);
                if (room) {
                    io.to(room.id).emit("room_updated", room);
                }
            } catch (error: any) {
                socket.emit("error", { message: error.message });
            }
        });

        socket.on("typing_progress", (data: { roomId: string; userId: string; progress: number }) => {
            try {
                roomManager.updateProgress(data.roomId, data.userId, data.progress);
            } catch (error: any) {
                console.error("Error updating progress:", error.message);
            }
        });

        // ----- Matchmaking Events -----

        socket.on("join_matchmaking", async (data: { userId: string }) => {
            try {
                // Fetch user data from DB to get rating and name
                const user = await prisma.user.findUnique({
                    where: { id: data.userId },
                    select: { id: true, name: true, rating: true },
                });

                if (!user) {
                    socket.emit("error", { message: "User not found. Please log in." });
                    return;
                }

                const added = matchmaking.addToQueue({
                    socketId: socket.id,
                    userId: user.id,
                    userName: user.name,
                    rating: user.rating,
                    joinedAt: Date.now(),
                });

                if (!added) {
                    socket.emit("error", { message: "You are already in the matchmaking queue." });
                    return;
                }

                socket.emit("matchmaking_status", { status: "searching", queueSize: matchmaking.getQueueSize() });
            } catch (error: any) {
                console.error("Error joining matchmaking:", error.message);
                socket.emit("error", { message: "Failed to join matchmaking." });
            }
        });

        socket.on("leave_matchmaking", () => {
            const removed = matchmaking.removeFromQueue(socket.id);
            if (removed) {
                socket.emit("matchmaking_status", { status: "cancelled" });
            }
        });

        // ----- Disconnect -----

        socket.on("disconnect", () => {
            console.log(`Socket disconnected: ${socket.id}`);
            matchmaking.removeFromQueue(socket.id);
            roomManager.handleDisconnect(socket.id);
        });
    });

    return io;
};
