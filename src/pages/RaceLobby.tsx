import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../hooks/useAuth";
import { useRaceStore } from "../store/race.store";

const RaceLobby: React.FC = () => {
    const navigate = useNavigate();
    const { user } = useAuth();
    const { room, createRoom, joinRoom, error, initSocketListeners, cleanupSocketListeners } = useRaceStore();

    const [name, setName] = useState(user?.name || "");
    const [roomId, setRoomId] = useState("");

    useEffect(() => {
        initSocketListeners();
        return () => {
            cleanupSocketListeners();
        };
    }, [initSocketListeners, cleanupSocketListeners]);

    useEffect(() => {
        if (room && room.id) {
            navigate(`/multiplayer/${room.id}`);
        }
    }, [room, navigate]);

    const handleCreate = (e: React.FormEvent) => {
        e.preventDefault();
        if (!name.trim()) return;
        const userId = user?.id || `guest_${Math.random().toString(36).substring(2, 9)}`;
        createRoom(userId, name);
    };

    const handleJoin = (e: React.FormEvent) => {
        e.preventDefault();
        if (!name.trim() || !roomId.trim()) return;
        const userId = user?.id || `guest_${Math.random().toString(36).substring(2, 9)}`;
        joinRoom(roomId.toUpperCase(), userId, name);
    };

    return (
        <div className="flex flex-col items-center justify-center py-12">
            <div className="w-full max-w-md rounded-2xl border border-slate-800 bg-slate-900/50 p-8 shadow-xl backdrop-blur">
                <div className="mb-8 text-center">
                    <h1 className="text-3xl font-bold tracking-tight text-slate-100">
                        Multiplayer <span className="text-amber-400">Race</span>
                    </h1>
                    <p className="mt-2 text-sm text-slate-400">
                        Compete with friends in real-time typing battles
                    </p>
                </div>

                {error && (
                    <div className="mb-6 rounded-lg bg-red-500/10 p-3 text-sm text-red-500 ring-1 ring-red-500/20 text-center">
                        {error}
                    </div>
                )}

                <div className="flex flex-col gap-6">
                    <div className="flex flex-col gap-2">
                        <label className="text-sm font-medium text-slate-300">Your Name</label>
                        <input
                            type="text"
                            value={name}
                            onChange={(e) => setName(e.target.value)}
                            placeholder="Enter your display name"
                            className="w-full rounded-lg border border-slate-700 bg-slate-800 px-4 py-2.5 text-sm text-slate-100 placeholder:text-slate-500 focus:border-amber-500 focus:outline-none focus:ring-1 focus:ring-amber-500 transition-colors"
                        />
                    </div>

                    <div className="w-full border-t border-slate-800 pt-6">
                        <button
                            onClick={handleCreate}
                            disabled={!name.trim()}
                            className="w-full rounded-lg bg-amber-500 py-3 text-sm font-semibold text-slate-950 transition-colors hover:bg-amber-400 disabled:opacity-50 disabled:cursor-not-allowed"
                        >
                            Create New Room
                        </button>
                    </div>

                    <div className="relative flex items-center py-2">
                        <div className="flex-grow border-t border-slate-800"></div>
                        <span className="shrink-0 px-4 text-xs uppercase text-slate-500 font-medium">or</span>
                        <div className="flex-grow border-t border-slate-800"></div>
                    </div>

                    <div className="flex flex-col gap-3">
                        <input
                            type="text"
                            value={roomId}
                            onChange={(e) => setRoomId(e.target.value.toUpperCase())}
                            placeholder="Enter Room ID"
                            className="w-full rounded-lg border border-slate-700 bg-slate-800 px-4 py-2.5 text-sm text-center font-mono tracking-widest text-slate-100 placeholder:text-slate-500 placeholder:tracking-normal focus:border-amber-500 focus:outline-none focus:ring-1 focus:ring-amber-500 transition-colors uppercase"
                        />
                        <button
                            onClick={handleJoin}
                            disabled={!name.trim() || !roomId.trim()}
                            className="w-full rounded-lg bg-slate-800 py-3 text-sm font-semibold text-slate-300 transition-colors hover:bg-slate-700 hover:text-slate-100 border border-slate-700 ring-1 ring-transparent disabled:opacity-50 disabled:cursor-not-allowed"
                        >
                            Join Room
                        </button>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default RaceLobby;
