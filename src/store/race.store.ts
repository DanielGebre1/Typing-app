import { create } from "zustand";
import { socket } from "../socket/socket";

export interface Player {
    userId: string;
    name: string;
    socketId: string;
    progress: number;
    finished: boolean;
    finishTime?: number;
    isReady: boolean;
}

export interface Room {
    id: string;
    players: Player[];
    text: string;
    status: "waiting" | "countdown" | "racing" | "finished";
    startTime: number;
    results: Player[];
}

interface RaceState {
    room: Room | null;
    error: string | null;

    createRoom: (userId: string, name: string) => void;
    joinRoom: (roomId: string, userId: string, name: string) => void;
    leaveRoom: () => void;
    setReady: (roomId: string, userId: string) => void;
    updateProgress: (roomId: string, userId: string, progress: number) => void;

    initSocketListeners: () => void;
    cleanupSocketListeners: () => void;
}

export const useRaceStore = create<RaceState>((set) => ({
    room: null,
    error: null,

    createRoom: (userId, name) => {
        socket.connect();
        socket.emit("create_room", { userId, name });
    },

    joinRoom: (roomId, userId, name) => {
        socket.connect();
        socket.emit("join_room", { roomId, userId, name });
    },

    leaveRoom: () => {
        socket.disconnect();
        set({ room: null, error: null });
    },

    setReady: (roomId, userId) => {
        socket.emit("player_ready", { roomId, userId });
    },

    updateProgress: (roomId, userId, progress) => {
        socket.emit("typing_progress", { roomId, userId, progress });
    },

    initSocketListeners: () => {
        socket.on("room_joined", (room: Room) => {
            set({ room, error: null });
        });

        socket.on("player_joined", (players: Player[]) => {
            set((state) => ({
                room: state.room ? { ...state.room, players } : null,
            }));
        });

        socket.on("room_updated", (room: Room) => {
            set({ room });
        });

        socket.on("countdown_start", (room: Room) => {
            set({ room });
        });

        socket.on("race_start", (room: Room) => {
            set({ room });
        });

        socket.on("progress_update", (players: Player[]) => {
            set((state) => ({
                room: state.room ? { ...state.room, players } : null,
            }));
        });

        socket.on("race_results", (room: Room) => {
            set({ room });
        });

        socket.on("player_left", ({ players }: { userId: string; players: Player[] }) => {
            set((state) => ({
                room: state.room ? { ...state.room, players } : null,
            }));
        });

        socket.on("error", (data: { message: string }) => {
            set({ error: data.message });
        });
    },

    cleanupSocketListeners: () => {
        socket.off("room_joined");
        socket.off("player_joined");
        socket.off("room_updated");
        socket.off("countdown_start");
        socket.off("race_start");
        socket.off("progress_update");
        socket.off("race_results");
        socket.off("player_left");
        socket.off("error");
    },
}));
