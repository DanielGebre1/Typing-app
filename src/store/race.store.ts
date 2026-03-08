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
    rating?: number;
}

export interface RatingChange {
    userId: string;
    oldRating: number;
    newRating: number;
    change: number;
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

interface RaceState {
    room: Room | null;
    error: string | null;

    // Matchmaking state
    isSearching: boolean;
    searchStartTime: number | null;
    ratingChanges: RatingChange[] | null;

    createRoom: (userId: string, name: string) => void;
    joinRoom: (roomId: string, userId: string, name: string) => void;
    leaveRoom: () => void;
    setReady: (roomId: string, userId: string) => void;
    updateProgress: (roomId: string, userId: string, progress: number) => void;

    // Matchmaking actions
    joinMatchmaking: (userId: string) => void;
    leaveMatchmaking: () => void;

    initSocketListeners: () => void;
    cleanupSocketListeners: () => void;
}

export const useRaceStore = create<RaceState>((set) => ({
    room: null,
    error: null,
    isSearching: false,
    searchStartTime: null,
    ratingChanges: null,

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
        set({ room: null, error: null, ratingChanges: null });
    },

    setReady: (roomId, userId) => {
        socket.emit("player_ready", { roomId, userId });
    },

    updateProgress: (roomId, userId, progress) => {
        socket.emit("typing_progress", { roomId, userId, progress });
    },

    joinMatchmaking: (userId) => {
        socket.connect();
        socket.emit("join_matchmaking", { userId });
        set({ isSearching: true, searchStartTime: Date.now(), error: null });
    },

    leaveMatchmaking: () => {
        socket.emit("leave_matchmaking");
        set({ isSearching: false, searchStartTime: null });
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

        // Matchmaking events
        socket.on("matchmaking_found", (room: Room) => {
            set({ room, isSearching: false, searchStartTime: null, error: null });
        });

        socket.on("matchmaking_status", (data: { status: string; queueSize?: number }) => {
            if (data.status === "cancelled") {
                set({ isSearching: false, searchStartTime: null });
            }
        });

        socket.on("rating_updated", (ratingChanges: RatingChange[]) => {
            set((state) => ({
                ratingChanges,
                room: state.room ? { ...state.room, ratingChanges } : null,
            }));
        });

        socket.on("error", (data: { message: string }) => {
            set({ error: data.message, isSearching: false });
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
        socket.off("matchmaking_found");
        socket.off("matchmaking_status");
        socket.off("rating_updated");
        socket.off("error");
    },
}));
