import React, { useEffect, useState, useCallback } from "react";
import { LeaderboardEntry } from "../api/auth.api";
import { getLeaderboard, getRankedLeaderboard, type RankedLeaderboardEntry } from "../api/results.api";

type TabType = "wpm" | "ranked";

const Leaderboard: React.FC = () => {
  const [tab, setTab] = useState<TabType>("wpm");
  const [entries, setEntries] = useState<LeaderboardEntry[]>([]);
  const [rankedEntries, setRankedEntries] = useState<RankedLeaderboardEntry[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const loadWpmLeaderboard = useCallback(() => {
    setIsLoading(true);
    setError(null);
    getLeaderboard(10)
      .then((data) => setEntries(data))
      .catch((err: any) => {
        const message =
          err.response?.data?.message ?? err.message ?? "Failed to load leaderboard.";
        setError(message);
      })
      .finally(() => setIsLoading(false));
  }, []);

  const loadRankedLeaderboard = useCallback(() => {
    setIsLoading(true);
    setError(null);
    getRankedLeaderboard(20)
      .then((data) => setRankedEntries(data))
      .catch((err: any) => {
        const message =
          err.response?.data?.message ?? err.message ?? "Failed to load ranked leaderboard.";
        setError(message);
      })
      .finally(() => setIsLoading(false));
  }, []);

  useEffect(() => {
    if (tab === "wpm") {
      loadWpmLeaderboard();
    } else {
      loadRankedLeaderboard();
    }
  }, [tab, loadWpmLeaderboard, loadRankedLeaderboard]);

  useEffect(() => {
    const handleRefresh = () => {
      if (tab === "wpm") loadWpmLeaderboard();
      else loadRankedLeaderboard();
    };
    window.addEventListener("leaderboard_refresh", handleRefresh);
    return () => {
      window.removeEventListener("leaderboard_refresh", handleRefresh);
    };
  }, [tab, loadWpmLeaderboard, loadRankedLeaderboard]);

  return (
    <div className="mx-auto flex w-full max-w-5xl flex-col gap-4 px-4 py-6">
      <div>
        <h2 className="text-lg font-semibold text-slate-50">Leaderboard</h2>
        <p className="text-xs text-slate-400">
          Top players from the community.
        </p>
      </div>

      {/* Tab Switcher */}
      <div className="flex gap-1 rounded-lg bg-slate-900/60 p-1 border border-slate-800 w-fit">
        <button
          onClick={() => setTab("wpm")}
          className={`rounded-md px-4 py-2 text-sm font-medium transition-all ${tab === "wpm"
              ? "bg-slate-800 text-slate-100 shadow-sm"
              : "text-slate-400 hover:text-slate-200"
            }`}
        >
          WPM
        </button>
        <button
          onClick={() => setTab("ranked")}
          className={`rounded-md px-4 py-2 text-sm font-medium transition-all flex items-center gap-1.5 ${tab === "ranked"
              ? "bg-gradient-to-r from-amber-600/20 to-orange-500/20 text-amber-400 shadow-sm border border-amber-500/20"
              : "text-slate-400 hover:text-slate-200"
            }`}
        >
          <svg className="h-3.5 w-3.5" viewBox="0 0 24 24" fill="currentColor">
            <path fillRule="evenodd" d="M5.166 2.621v.858c-1.035.148-2.059.33-3.071.543a.75.75 0 00-.584.859 6.753 6.753 0 006.138 5.6 6.73 6.73 0 002.743 1.346A6.707 6.707 0 019.279 15H8.54c-1.036 0-1.875.84-1.875 1.875V19.5h-.75a.75.75 0 000 1.5h12.75a.75.75 0 000-1.5h-.75v-2.625c0-1.036-.84-1.875-1.875-1.875h-.739a6.707 6.707 0 01-1.112-3.173 6.73 6.73 0 002.743-1.347 6.753 6.753 0 006.139-5.6.75.75 0 00-.585-.858 47.077 47.077 0 00-3.07-.543V2.62a.75.75 0 00-.658-.744 49.22 49.22 0 00-6.093-.377c-2.063 0-4.096.128-6.093.377a.75.75 0 00-.657.744zm0 2.629c0 1.196.312 2.32.857 3.294A5.266 5.266 0 013.16 5.337a45.6 45.6 0 012.006-.343v.256zm13.5 0v-.256c.674.1 1.343.214 2.006.343a5.265 5.265 0 01-2.863 3.207 6.72 6.72 0 00.857-3.294z" clipRule="evenodd" />
          </svg>
          Ranked
        </button>
      </div>

      {isLoading && (
        <p className="text-sm text-slate-300">Loading leaderboard...</p>
      )}

      {error && (
        <p className="text-xs text-rose-400">
          {error}
        </p>
      )}

      {/* WPM Leaderboard */}
      {tab === "wpm" && !isLoading && !error && entries.length === 0 && (
        <p className="text-sm text-slate-400">
          No results yet. Complete a test to appear here.
        </p>
      )}

      {tab === "wpm" && !isLoading && entries.length > 0 && (
        <div className="overflow-hidden rounded-xl border border-slate-800 bg-slate-950/60">
          <table className="min-w-full text-left text-sm">
            <thead className="bg-slate-900/80 text-xs uppercase tracking-wide text-slate-400">
              <tr>
                <th className="px-4 py-3">Rank</th>
                <th className="px-4 py-3">User</th>
                <th className="px-4 py-3">WPM</th>
                <th className="px-4 py-3">Accuracy</th>
                <th className="px-4 py-3">Duration</th>
              </tr>
            </thead>
            <tbody>
              {entries.map((entry, index) => (
                <tr
                  key={entry.id}
                  className={index % 2 === 0 ? "bg-slate-950/40" : "bg-slate-950/20"}
                >
                  <td className="px-4 py-2 text-slate-300">{index + 1}</td>
                  <td className="px-4 py-2 text-slate-100">
                    {entry.user?.name ?? "Anonymous"}
                  </td>
                  <td className="px-4 py-2 text-emerald-400">
                    {entry.wpm.toFixed(0)}
                  </td>
                  <td className="px-4 py-2 text-sky-400">
                    {entry.accuracy.toFixed(0)}%
                  </td>
                  <td className="px-4 py-2 text-slate-300">
                    {Math.round(entry.duration)}s
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* Ranked Leaderboard */}
      {tab === "ranked" && !isLoading && !error && rankedEntries.length === 0 && (
        <p className="text-sm text-slate-400">
          No ranked players yet. Play a ranked match to appear here.
        </p>
      )}

      {tab === "ranked" && !isLoading && rankedEntries.length > 0 && (
        <div className="overflow-hidden rounded-xl border border-amber-500/10 bg-slate-950/60">
          <table className="min-w-full text-left text-sm">
            <thead className="bg-slate-900/80 text-xs uppercase tracking-wide text-slate-400">
              <tr>
                <th className="px-4 py-3">Rank</th>
                <th className="px-4 py-3">Player</th>
                <th className="px-4 py-3">Rating</th>
                <th className="px-4 py-3">Races</th>
                <th className="px-4 py-3">W / L</th>
                <th className="px-4 py-3">Win Rate</th>
              </tr>
            </thead>
            <tbody>
              {rankedEntries.map((entry, index) => (
                <tr
                  key={entry.id}
                  className={`${index % 2 === 0 ? "bg-slate-950/40" : "bg-slate-950/20"} ${index < 3 ? "font-medium" : ""}`}
                >
                  <td className="px-4 py-2">
                    {index < 3 ? (
                      <span className={`inline-flex h-6 w-6 items-center justify-center rounded-full text-xs font-bold ${index === 0 ? "bg-amber-500 text-slate-950" :
                          index === 1 ? "bg-slate-400 text-slate-950" :
                            "bg-amber-800 text-amber-100"
                        }`}>
                        {index + 1}
                      </span>
                    ) : (
                      <span className="text-slate-400">{index + 1}</span>
                    )}
                  </td>
                  <td className="px-4 py-2 text-slate-100">{entry.name}</td>
                  <td className="px-4 py-2">
                    <span className="font-mono font-bold text-amber-400">{entry.rating}</span>
                  </td>
                  <td className="px-4 py-2 text-slate-300">{entry.totalRaces}</td>
                  <td className="px-4 py-2">
                    <span className="text-emerald-400">{entry.wins}</span>
                    <span className="text-slate-600 mx-1">/</span>
                    <span className="text-rose-400">{entry.losses}</span>
                  </td>
                  <td className="px-4 py-2 text-sky-400">
                    {entry.totalRaces > 0 ? `${((entry.wins / entry.totalRaces) * 100).toFixed(0)}%` : "—"}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
};

export default Leaderboard;
