import { Server, Socket } from "socket.io";
import { Server as HttpServer } from "http";
import { RoomManager } from "../services/RoomManager.js";

export const initSocket = (httpServer: HttpServer) => {
    const io = new Server(httpServer, {
        cors: {
            origin: "*", // Depending on setup, might want to restrict this
            methods: ["GET", "POST"],
        },
    });

    const roomManager = new RoomManager(io);

    io.on("connection", (socket: Socket) => {
        console.log(`Socket connected: ${socket.id}`);

        socket.on("create_room", (data: { userId: string; name: string }) => {
            try {
                const room = roomManager.createRoom(socket.id, data.userId, data.name);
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

        socket.on("disconnect", () => {
            console.log(`Socket disconnected: ${socket.id}`);
            roomManager.handleDisconnect(socket.id);
        });
    });

    return io;
};
