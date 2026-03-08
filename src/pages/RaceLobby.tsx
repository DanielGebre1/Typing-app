import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../hooks/useAuth";
import { useRaceStore } from "../store/race.store";

const RaceLobby: React.FC = () => {
    const navigate = useNavigate();
    const { user } = useAuth();
    const {
        room,
        createRoom,
        joinRoom,
        joinMatchmaking,
        leaveMatchmaking,
        isSearching,
        searchStartTime,
        error,
        initSocketListeners,
        cleanupSocketListeners,
    } = useRaceStore();

    const [name, setName] = useState(user?.name || "");
    const [roomId, setRoomId] = useState("");
    const [elapsed, setElapsed] = useState(0);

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

    // Elapsed time ticker while searching
    useEffect(() => {
        if (!isSearching || !searchStartTime) {
            setElapsed(0);
            return;
        }
        const interval = setInterval(() => {
            setElapsed(Math.floor((Date.now() - searchStartTime) / 1000));
        }, 1000);
        return () => clearInterval(interval);
    }, [isSearching, searchStartTime]);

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

    const handleRankedMatch = () => {
        if (!user) return;
        joinMatchmaking(user.id);
    };

    const handleCancelSearch = () => {
        leaveMatchmaking();
    };

    const formatSearchTime = (seconds: number) => {
        const m = Math.floor(seconds / 60);
        const s = seconds % 60;
        return `${m}:${s.toString().padStart(2, "0")}`;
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

                {/* Searching Overlay */}
                {isSearching && (
                    <div className="mb-6 flex flex-col items-center gap-4 rounded-xl border border-amber-500/20 bg-amber-500/5 p-6">
                        <div className="relative flex items-center justify-center">
                            <div className="h-16 w-16 animate-spin rounded-full border-4 border-slate-700 border-t-amber-400"></div>
                            <svg
                                className="absolute h-6 w-6 text-amber-400"
                                xmlns="http://www.w3.org/2000/svg"
                                viewBox="0 0 24 24"
                                fill="currentColor"
                            >
                                <path d="M11.049 2.927c.3-.921 1.603-.921 1.902 0l1.519 4.674a1 1 0 00.95.69h4.915c.969 0 1.371 1.24.588 1.81l-3.976 2.888a1 1 0 00-.363 1.118l1.518 4.674c.3.922-.755 1.688-1.538 1.118l-3.976-2.888a1 1 0 00-1.176 0l-3.976 2.888c-.783.57-1.838-.197-1.538-1.118l1.518-4.674a1 1 0 00-.363-1.118l-3.976-2.888c-.784-.57-.38-1.81.588-1.81h4.914a1 1 0 00.951-.69l1.519-4.674z" />
                            </svg>
                        </div>
                        <div className="text-center">
                            <p className="text-sm font-medium text-amber-400">Searching for ranked match...</p>
                            <p className="mt-1 text-xs text-slate-400">
                                Rating: <span className="text-amber-300 font-mono">{user?.rating ?? 1000}</span>
                                {" · "}
                                Time: <span className="text-slate-300 font-mono">{formatSearchTime(elapsed)}</span>
                            </p>
                        </div>
                        <button
                            onClick={handleCancelSearch}
                            className="rounded-lg border border-slate-700 bg-slate-800 px-6 py-2 text-sm font-medium text-slate-300 transition-colors hover:bg-slate-700 hover:text-slate-100"
                        >
                            Cancel
                        </button>
                    </div>
                )}

                <div className="flex flex-col gap-6">
                    {/* Ranked Match Button */}
                    {!isSearching && (
                        <div className="flex flex-col gap-2">
                            <button
                                onClick={handleRankedMatch}
                                disabled={!user}
                                className="group relative w-full overflow-hidden rounded-lg bg-gradient-to-r from-amber-600 to-orange-500 py-3.5 text-sm font-bold text-white shadow-lg shadow-amber-500/20 transition-all hover:shadow-amber-500/40 hover:brightness-110 disabled:opacity-50 disabled:cursor-not-allowed disabled:shadow-none"
                            >
                                <span className="flex items-center justify-center gap-2">
                                    <svg
                                        className="h-5 w-5"
                                        xmlns="http://www.w3.org/2000/svg"
                                        viewBox="0 0 24 24"
                                        fill="currentColor"
                                    >
                                        <path
                                            fillRule="evenodd"
                                            d="M5.166 2.621v.858c-1.035.148-2.059.33-3.071.543a.75.75 0 00-.584.859 6.753 6.753 0 006.138 5.6 6.73 6.73 0 002.743 1.346A6.707 6.707 0 019.279 15H8.54c-1.036 0-1.875.84-1.875 1.875V19.5h-.75a.75.75 0 000 1.5h12.75a.75.75 0 000-1.5h-.75v-2.625c0-1.036-.84-1.875-1.875-1.875h-.739a6.707 6.707 0 01-1.112-3.173 6.73 6.73 0 002.743-1.347 6.753 6.753 0 006.139-5.6.75.75 0 00-.585-.858 47.077 47.077 0 00-3.07-.543V2.62a.75.75 0 00-.658-.744 49.22 49.22 0 00-6.093-.377c-2.063 0-4.096.128-6.093.377a.75.75 0 00-.657.744zm0 2.629c0 1.196.312 2.32.857 3.294A5.266 5.266 0 013.16 5.337a45.6 45.6 0 012.006-.343v.256zm13.5 0v-.256c.674.1 1.343.214 2.006.343a5.265 5.265 0 01-2.863 3.207 6.72 6.72 0 00.857-3.294z"
                                            clipRule="evenodd"
                                        />
                                    </svg>
                                    Ranked Match
                                </span>
                            </button>
                            {!user && (
                                <p className="text-xs text-slate-500 text-center">
                                    Log in to play ranked matches
                                </p>
                            )}
                        </div>
                    )}

                    {/* Divider */}
                    {!isSearching && (
                        <>
                            <div className="relative flex items-center py-1">
                                <div className="flex-grow border-t border-slate-800"></div>
                                <span className="shrink-0 px-4 text-xs uppercase text-slate-500 font-medium">
                                    or play casual
                                </span>
                                <div className="flex-grow border-t border-slate-800"></div>
                            </div>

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
                                    Create Casual Room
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
                        </>
                    )}
                </div>
            </div>
        </div>
    );
};

export default RaceLobby;
