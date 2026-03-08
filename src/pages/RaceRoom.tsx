import React, { useEffect, useState, useRef } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { useAuth } from "../hooks/useAuth";
import { useRaceStore, RatingChange } from "../store/race.store";

const RaceRoom: React.FC = () => {
    const { roomId } = useParams<{ roomId: string }>();
    const navigate = useNavigate();
    const { user } = useAuth();
    const { room, leaveRoom, setReady, updateProgress, initSocketListeners, cleanupSocketListeners } = useRaceStore();

    const [inputTyped, setInputTyped] = useState("");
    const [countdown, setCountdown] = useState<number | null>(null);
    const inputRef = useRef<HTMLInputElement>(null);

    const currentUserObj = user ? { id: user.id, name: user.name } : null;
    const [localUserId, setLocalUserId] = useState<string | null>(null);

    useEffect(() => {
        if (!room) {
            navigate("/multiplayer");
        } else {
            if (user) setLocalUserId(user.id);
        }
    }, [room, navigate, user, localUserId]);

    useEffect(() => {
        initSocketListeners();
        return () => {
            cleanupSocketListeners();
        };
    }, [initSocketListeners, cleanupSocketListeners]);

    useEffect(() => {
        if (room?.status === "countdown" && countdown === null) {
            setCountdown(5);
        }
    }, [room?.status, countdown]);

    useEffect(() => {
        if (countdown !== null && countdown > 0) {
            const timer = setTimeout(() => setCountdown(countdown - 1), 1000);
            return () => clearTimeout(timer);
        }
        if (countdown === 0) {
            setCountdown(null);
        }
    }, [countdown]);

    useEffect(() => {
        if (room?.status === "racing" && inputRef.current) {
            inputRef.current.focus();
        }
    }, [room?.status]);

    if (!room) return null;

    const currentUserId = localUserId || room.players[room.players.length - 1]?.userId;
    const myPlayer = room.players.find(p => p.userId === currentUserId);
    const isReady = myPlayer?.isReady || false;

    const handleReady = () => {
        if (roomId && currentUserId) {
            setReady(roomId, currentUserId);
        }
    };

    const handleLeave = () => {
        leaveRoom();
        navigate("/multiplayer");
    };

    const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        if (room.status !== "racing" || myPlayer?.finished) return;

        const value = e.target.value;
        const textTarget = room.text.substring(0, value.length);
        if (value !== textTarget) return;

        setInputTyped(value);
        const progress = Math.min(100, Math.floor((value.length / room.text.length) * 100));

        if (roomId && currentUserId) {
            updateProgress(roomId, currentUserId, progress);
        }
    };

    const renderText = () => {
        const text = room.text;
        return text.split("").map((char, index) => {
            let colorClass = "text-slate-500";
            if (index < inputTyped.length) {
                colorClass = "text-amber-400";
            } else if (index === inputTyped.length) {
                colorClass = "text-slate-100 bg-slate-700/50 rounded-sm";
            }
            return (
                <span key={index} className={colorClass}>
                    {char}
                </span>
            );
        });
    };

    // Get rating change for a specific user
    const getRatingChange = (userId: string): RatingChange | undefined => {
        return room.ratingChanges?.find(rc => rc.userId === userId);
    };

    const renderRatingBadge = (rating?: number) => {
        if (!rating && rating !== 0) return null;
        return (
            <span className="ml-2 inline-flex items-center gap-1 rounded-md bg-amber-500/10 px-1.5 py-0.5 text-[10px] font-mono font-medium text-amber-400 border border-amber-500/20">
                <svg className="h-2.5 w-2.5" viewBox="0 0 24 24" fill="currentColor">
                    <path d="M11.049 2.927c.3-.921 1.603-.921 1.902 0l1.519 4.674a1 1 0 00.95.69h4.915c.969 0 1.371 1.24.588 1.81l-3.976 2.888a1 1 0 00-.363 1.118l1.518 4.674c.3.922-.755 1.688-1.538 1.118l-3.976-2.888a1 1 0 00-1.176 0l-3.976 2.888c-.783.57-1.838-.197-1.538-1.118l1.518-4.674a1 1 0 00-.363-1.118l-3.976-2.888c-.784-.57-.38-1.81.588-1.81h4.914a1 1 0 00.951-.69l1.519-4.674z" />
                </svg>
                {rating}
            </span>
        );
    };

    const renderRatingChange = (rc: RatingChange) => {
        const isPositive = rc.change >= 0;
        return (
            <span className={`ml-2 text-xs font-mono font-bold ${isPositive ? "text-emerald-400" : "text-rose-400"}`}>
                {isPositive ? "+" : ""}{rc.change}
            </span>
        );
    };

    return (
        <div className="flex flex-col gap-6 py-6 max-w-4xl mx-auto w-full">
            <div className="flex items-center justify-between border-b border-slate-800 pb-4">
                <div>
                    <div className="flex items-center gap-3">
                        <h2 className="text-xl font-bold text-slate-100">Race Room</h2>
                        {room.ranked && (
                            <span className="inline-flex items-center gap-1 rounded-md bg-gradient-to-r from-amber-600/20 to-orange-500/20 px-2 py-0.5 text-xs font-bold uppercase tracking-wider text-amber-400 border border-amber-500/30">
                                <svg className="h-3 w-3" viewBox="0 0 24 24" fill="currentColor">
                                    <path fillRule="evenodd" d="M5.166 2.621v.858c-1.035.148-2.059.33-3.071.543a.75.75 0 00-.584.859 6.753 6.753 0 006.138 5.6 6.73 6.73 0 002.743 1.346A6.707 6.707 0 019.279 15H8.54c-1.036 0-1.875.84-1.875 1.875V19.5h-.75a.75.75 0 000 1.5h12.75a.75.75 0 000-1.5h-.75v-2.625c0-1.036-.84-1.875-1.875-1.875h-.739a6.707 6.707 0 01-1.112-3.173 6.73 6.73 0 002.743-1.347 6.753 6.753 0 006.139-5.6.75.75 0 00-.585-.858 47.077 47.077 0 00-3.07-.543V2.62a.75.75 0 00-.658-.744 49.22 49.22 0 00-6.093-.377c-2.063 0-4.096.128-6.093.377a.75.75 0 00-.657.744zm0 2.629c0 1.196.312 2.32.857 3.294A5.266 5.266 0 013.16 5.337a45.6 45.6 0 012.006-.343v.256zm13.5 0v-.256c.674.1 1.343.214 2.006.343a5.265 5.265 0 01-2.863 3.207 6.72 6.72 0 00.857-3.294z" clipRule="evenodd" />
                                </svg>
                                Ranked
                            </span>
                        )}
                    </div>
                    <p className="text-sm text-slate-400 font-mono mt-1 w-fit px-2 py-0.5 rounded bg-slate-800">
                        ID: {room.id}
                    </p>
                </div>
                <button
                    onClick={handleLeave}
                    className="rounded-md border border-slate-700 bg-slate-800 px-4 py-2 text-sm font-medium text-slate-300 hover:bg-slate-700 hover:text-slate-100 transition-colors"
                >
                    Leave Room
                </button>
            </div>

            <div className="flex flex-col gap-4">
                <h3 className="text-lg font-semibold text-slate-200">Players ({room.players.length}/4 limit)</h3>

                <div className="flex flex-col gap-3">
                    {room.players.map((player) => {
                        const rc = getRatingChange(player.userId);
                        return (
                            <div key={player.socketId} className="flex flex-col gap-2 rounded-xl border border-slate-800 bg-slate-900/40 p-4">
                                <div className="flex items-center justify-between">
                                    <span className="font-medium text-slate-200 flex items-center gap-2 flex-wrap">
                                        {player.name}
                                        {player.userId === currentUserId && <span className="text-[10px] uppercase font-bold text-amber-500 bg-amber-500/10 px-1.5 py-0.5 rounded">You</span>}
                                        {room.ranked && renderRatingBadge(player.rating)}
                                        {room.status === "finished" && rc && renderRatingChange(rc)}
                                    </span>
                                    {room.status === "waiting" && (
                                        <span className={`text-xs font-semibold uppercase px-2 py-1 rounded-md ${player.isReady ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20' : 'bg-slate-800 text-slate-400'}`}>
                                            {player.isReady ? 'Ready' : 'Not Ready'}
                                        </span>
                                    )}
                                    {room.status === "finished" && player.finished && (
                                        <span className="text-xs text-amber-500 font-mono">
                                            Finished!
                                        </span>
                                    )}
                                </div>

                                <div className="h-4 w-full rounded-full bg-slate-800 overflow-hidden ring-1 ring-inset ring-slate-800">
                                    <div
                                        className="h-full bg-gradient-to-r from-amber-600 to-amber-400 transition-all duration-300 ease-out"
                                        style={{ width: `${player.progress}%` }}
                                    />
                                </div>
                            </div>
                        );
                    })}
                </div>
            </div>

            {room.status === "waiting" && (
                <div className="mt-8 flex justify-center">
                    {room.players.length < 2 && !room.ranked && (
                        <div className="text-slate-400 text-sm animate-pulse">Waiting for more players to join...</div>
                    )}

                    {!room.ranked && (
                        <button
                            onClick={handleReady}
                            disabled={isReady}
                            className={`rounded-lg px-8 py-3 font-semibold transition-all ${isReady
                                ? "bg-slate-800 text-slate-400 cursor-not-allowed"
                                : "bg-amber-500 text-slate-950 hover:bg-amber-400 shadow-[0_0_20px_rgba(245,158,11,0.2)]"
                                }`}
                        >
                            {isReady ? 'Waiting for others...' : 'I am Ready'}
                        </button>
                    )}

                    {room.ranked && (
                        <div className="text-amber-400 text-sm animate-pulse font-medium">
                            Ranked match starting soon...
                        </div>
                    )}
                </div>
            )}

            {room.status === "countdown" && (
                <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/80 backdrop-blur-sm">
                    <div className="text-[12rem] font-bold text-amber-400 animate-pulse drop-shadow-[0_0_30px_rgba(245,158,11,0.5)]">
                        {countdown}
                    </div>
                </div>
            )}

            {(room.status === "racing" || room.status === "finished") && (
                <div className="mt-4 rounded-2xl border border-slate-700 bg-slate-800/50 p-6 md:p-8 shadow-2xl relative overflow-hidden">

                    {room.status === "finished" && (
                        <div className="absolute inset-0 z-10 flex flex-col items-center justify-center bg-slate-900/95 backdrop-blur-md">
                            <h3 className="text-4xl font-bold text-amber-400 mb-6 tracking-tight">Race Finished!</h3>
                            <div className="flex flex-col gap-3 w-72">
                                {room.results.map((p, i) => {
                                    const rc = getRatingChange(p.userId);
                                    return (
                                        <div key={p.userId} className={`flex items-center justify-between p-3 rounded-lg ${i === 0 ? 'bg-amber-500/20 border border-amber-500/30 font-bold text-amber-400' : 'bg-slate-800 text-slate-200'}`}>
                                            <span className="flex items-center gap-2">
                                                <span className={`text-xs font-bold w-6 h-6 flex items-center justify-center rounded-full ${i === 0 ? 'bg-amber-500 text-slate-950' : i === 1 ? 'bg-slate-600 text-slate-200' : 'bg-slate-700 text-slate-300'}`}>
                                                    {i + 1}
                                                </span>
                                                {p.name}
                                            </span>
                                            <span className="flex items-center gap-2">
                                                {room.ranked && rc && (
                                                    <>
                                                        <span className={`text-sm font-mono font-bold ${rc.change >= 0 ? 'text-emerald-400' : 'text-rose-400'}`}>
                                                            {rc.change >= 0 ? '+' : ''}{rc.change}
                                                        </span>
                                                        <span className="text-[10px] text-slate-500 font-mono">
                                                            {rc.newRating}
                                                        </span>
                                                    </>
                                                )}
                                            </span>
                                        </div>
                                    );
                                })}
                            </div>
                            <button
                                onClick={handleLeave}
                                className="mt-8 text-sm text-slate-400 hover:text-slate-200 underline underline-offset-4"
                            >
                                Return to Lobby
                            </button>
                        </div>
                    )}

                    <div
                        className="text-xl md:text-2xl font-mono leading-relaxed tracking-wide select-none"
                        style={{ wordSpacing: "0.2em" }}
                    >
                        {renderText()}
                    </div>

                    <input
                        ref={inputRef}
                        type="text"
                        className="opacity-0 absolute inset-0 w-full h-full z-0 cursor-default"
                        autoFocus
                        autoComplete="off"
                        autoCorrect="off"
                        autoCapitalize="off"
                        spellCheck="false"
                        value={inputTyped}
                        onChange={handleInputChange}
                        disabled={room.status !== "racing" || myPlayer?.finished}
                    />
                </div>
            )}

        </div>
    );
};

export default RaceRoom;
