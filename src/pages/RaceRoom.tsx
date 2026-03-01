import React, { useEffect, useState, useRef } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { useAuth } from "../hooks/useAuth";
import { useRaceStore } from "../store/race.store";

const RaceRoom: React.FC = () => {
    const { roomId } = useParams<{ roomId: string }>();
    const navigate = useNavigate();
    const { user } = useAuth();
    const { room, leaveRoom, setReady, updateProgress, initSocketListeners, cleanupSocketListeners } = useRaceStore();

    const [inputTyped, setInputTyped] = useState("");
    const [countdown, setCountdown] = useState<number | null>(null);
    const inputRef = useRef<HTMLInputElement>(null);

    // We need to identify who "we" are in the game
    const currentUserObj = user ? { id: user.id, name: user.name } : null;
    // If not logged in, we rely on the room state tracking our socketId if possible, but Zustand doesn't expose socketId easily here unless we pass it.
    // We can just find the player that doesn't have an opponent flag or use localStorage. 
    // Let's assume we store local "userId" in state, or just try to match by name for simplicity if guest.
    const [localUserId, setLocalUserId] = useState<string | null>(null);

    useEffect(() => {
        // If we land here but have no room state, go back
        if (!room) {
            navigate("/multiplayer");
        } else {
            // Best effort to find our user id
            if (user) setLocalUserId(user.id);
            else if (!localUserId) {
                // Find a user ID that might be ours.. this is a bit hacky for guests,
                // ideally we'd store the generated ID in session storage.
            }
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

    const currentUserId = localUserId || room.players[room.players.length - 1]?.userId; // Fallback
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

        // Only allow typing matching characters
        const textTarget = room.text.substring(0, value.length);
        if (value !== textTarget) {
            return; // prevent inserting wrong characters (or we can allow it and highlight red, but strict mode is easier)
        }

        setInputTyped(value);

        const progress = Math.min(100, Math.floor((value.length / room.text.length) * 100));

        if (roomId && currentUserId) {
            // Send progress update
            // Performance note: In a real app we might throttle this
            updateProgress(roomId, currentUserId, progress);
        }
    };

    // Render text with highlighting
    const renderText = () => {
        const text = room.text;
        return text.split("").map((char, index) => {
            let colorClass = "text-slate-500";
            if (index < inputTyped.length) {
                // Since we strictly match in `handleInputChange`, everything typed is correct
                colorClass = "text-amber-400";
            } else if (index === inputTyped.length) {
                colorClass = "text-slate-100 bg-slate-700/50 rounded-sm"; // underline/cursor
            }
            return (
                <span key={index} className={colorClass}>
                    {char}
                </span>
            );
        });
    };

    return (
        <div className="flex flex-col gap-6 py-6 max-w-4xl mx-auto w-full">
            <div className="flex items-center justify-between border-b border-slate-800 pb-4">
                <div>
                    <h2 className="text-xl font-bold text-slate-100">Race Room</h2>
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
                    {room.players.map((player) => (
                        <div key={player.socketId} className="flex flex-col gap-2 rounded-xl border border-slate-800 bg-slate-900/40 p-4">
                            <div className="flex items-center justify-between">
                                <span className="font-medium text-slate-200 flex items-center gap-2">
                                    {player.name}
                                    {player.userId === currentUserId && <span className="text-[10px] uppercase font-bold text-amber-500 bg-amber-500/10 px-1.5 py-0.5 rounded">You</span>}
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
                    ))}
                </div>
            </div>

            {room.status === "waiting" && (
                <div className="mt-8 flex justify-center">
                    {room.players.length < 2 && (
                        <div className="text-slate-400 text-sm animate-pulse">Waiting for more players to join...</div>
                    )}

                    {(room.players.length >= 2 || true) && (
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
                            <div className="flex flex-col gap-3 w-64">
                                {room.results.map((p, i) => (
                                    <div key={p.userId} className={`flex items-center justify-between p-3 rounded-lg ${i === 0 ? 'bg-amber-500/20 border border-amber-500/30 font-bold text-amber-400' : 'bg-slate-800 text-slate-200'}`}>
                                        <span>#{i + 1} {p.name}</span>
                                    </div>
                                ))}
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
