import React, { useEffect, useState, useCallback } from "react";
import { LeaderboardEntry } from "../api/auth.api";
import { getLeaderboard } from "../api/results.api";

const Leaderboard: React.FC = () => {
  const [entries, setEntries] = useState<LeaderboardEntry[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const loadLeaderboard = useCallback(() => {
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

  useEffect(() => {
    loadLeaderboard();

    const handleRefresh = () => {
      loadLeaderboard();
    };

    window.addEventListener("leaderboard_refresh", handleRefresh);
    return () => {
      window.removeEventListener("leaderboard_refresh", handleRefresh);
    };
  }, [loadLeaderboard]);

  return (
    <div className="mx-auto flex w-full max-w-5xl flex-col gap-4 px-4 py-6">
      <div>
        <h2 className="text-lg font-semibold text-slate-50">Leaderboard</h2>
        <p className="text-xs text-slate-400">
          Top scores by WPM from the community.
        </p>
      </div>

      {isLoading && (
        <p className="text-sm text-slate-300">Loading leaderboard...</p>
      )}

      {error && (
        <p className="text-xs text-rose-400">
          {error}
        </p>
      )}

      {!isLoading && !error && entries.length === 0 && (
        <p className="text-sm text-slate-400">
          No results yet. Complete a test to appear here.
        </p>
      )}

      {!isLoading && entries.length > 0 && (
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
    </div>
  );
};

export default Leaderboard;

