import React from "react";
import { useProfileData } from "../hooks/useProfileData";
import StatsCard from "../components/StatsCard";
import PerformanceChart from "../components/PerformanceChart";

const Profile: React.FC = () => {
    const { user, results, stats, isLoading, error } = useProfileData();

    const formatDate = (dateString: string) => {
        return new Date(dateString).toLocaleDateString(undefined, {
            year: "numeric",
            month: "long",
            day: "numeric",
        });
    };

    const formatDurationRaw = (seconds: number) => {
        const min = Math.floor(seconds / 60);
        const sec = Math.floor(seconds % 60);
        if (min === 0) return `${sec}s`;
        return `${min}m ${sec}s`;
    };

    if (isLoading) {
        return (
            <div className="mx-auto w-full max-w-5xl px-4 py-8 animate-pulse">
                <div className="h-16 w-1/3 rounded-lg bg-slate-800 mb-8" />
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
                    {[1, 2, 3, 4].map((i) => (
                        <div key={i} className="h-28 rounded-xl bg-slate-800" />
                    ))}
                </div>
                <div className="h-80 w-full rounded-xl bg-slate-800 mb-8" />
                <div className="h-64 w-full rounded-xl bg-slate-800" />
            </div>
        );
    }

    if (error) {
        return (
            <div className="mx-auto flex w-full max-w-5xl flex-col items-center justify-center px-4 py-20 text-center">
                <p className="mb-2 text-lg font-medium text-rose-400">Error loading profile</p>
                <p className="text-sm text-slate-400">{error}</p>
            </div>
        );
    }

    return (
        <div className="min-h-screen bg-gradient-to-b from-slate-950 via-slate-950 to-slate-900 text-slate-50">
            <div className="mx-auto w-full max-w-5xl px-4 py-8">
                {/* Header Section */}
                <header className="mb-8 flex flex-col items-start gap-4 sm:flex-row sm:items-end justify-between border-b border-slate-800 pb-6">
                    <div>
                        <h1 className="text-3xl font-bold text-slate-50">{user?.name}</h1>
                        <p className="mt-1 text-sm text-slate-400">
                            {user?.email} • Joined {user?.createdAt ? formatDate(user.createdAt) : "Recently"}
                        </p>
                    </div>
                    <div className="text-sm font-medium text-slate-500">
                        Total Time Typed: <span className="text-amber-400">{formatDurationRaw(stats.totalTypingTime)}</span>
                    </div>
                </header>

                {/* Ranked Stats Section */}
                {user && (
                    <section className="mb-10 rounded-xl border border-amber-500/20 bg-gradient-to-r from-amber-600/5 to-orange-500/5 p-6">
                        <h2 className="mb-4 flex items-center gap-2 text-lg font-semibold text-amber-400">
                            <svg className="h-5 w-5" viewBox="0 0 24 24" fill="currentColor">
                                <path fillRule="evenodd" d="M5.166 2.621v.858c-1.035.148-2.059.33-3.071.543a.75.75 0 00-.584.859 6.753 6.753 0 006.138 5.6 6.73 6.73 0 002.743 1.346A6.707 6.707 0 019.279 15H8.54c-1.036 0-1.875.84-1.875 1.875V19.5h-.75a.75.75 0 000 1.5h12.75a.75.75 0 000-1.5h-.75v-2.625c0-1.036-.84-1.875-1.875-1.875h-.739a6.707 6.707 0 01-1.112-3.173 6.73 6.73 0 002.743-1.347 6.753 6.753 0 006.139-5.6.75.75 0 00-.585-.858 47.077 47.077 0 00-3.07-.543V2.62a.75.75 0 00-.658-.744 49.22 49.22 0 00-6.093-.377c-2.063 0-4.096.128-6.093.377a.75.75 0 00-.657.744zm0 2.629c0 1.196.312 2.32.857 3.294A5.266 5.266 0 013.16 5.337a45.6 45.6 0 012.006-.343v.256zm13.5 0v-.256c.674.1 1.343.214 2.006.343a5.265 5.265 0 01-2.863 3.207 6.72 6.72 0 00.857-3.294z" clipRule="evenodd" />
                            </svg>
                            Ranked Stats
                        </h2>
                        <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
                            <div className="rounded-lg bg-slate-900/60 p-4 text-center">
                                <p className="text-3xl font-bold text-amber-400 font-mono">{user.rating}</p>
                                <p className="mt-1 text-xs text-slate-400 uppercase tracking-wider">ELO Rating</p>
                            </div>
                            <div className="rounded-lg bg-slate-900/60 p-4 text-center">
                                <p className="text-3xl font-bold text-slate-100 font-mono">{user.totalRaces}</p>
                                <p className="mt-1 text-xs text-slate-400 uppercase tracking-wider">Ranked Races</p>
                            </div>
                            <div className="rounded-lg bg-slate-900/60 p-4 text-center">
                                <p className="text-3xl font-bold font-mono">
                                    <span className="text-emerald-400">{user.wins}</span>
                                    <span className="text-slate-600 mx-1">/</span>
                                    <span className="text-rose-400">{user.losses}</span>
                                </p>
                                <p className="mt-1 text-xs text-slate-400 uppercase tracking-wider">W / L</p>
                            </div>
                            <div className="rounded-lg bg-slate-900/60 p-4 text-center">
                                <p className="text-3xl font-bold text-sky-400 font-mono">
                                    {user.totalRaces > 0 ? `${((user.wins / user.totalRaces) * 100).toFixed(0)}%` : "—"}
                                </p>
                                <p className="mt-1 text-xs text-slate-400 uppercase tracking-wider">Win Rate</p>
                            </div>
                        </div>
                    </section>
                )}


                {/* Stats Grid */}
                <section className="mb-10 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
                    <StatsCard
                        title="Total Tests"
                        value={stats.totalTests}
                        icon={
                            <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><polyline points="22 12 18 12 15 21 9 3 6 12 2 12" /></svg>
                        }
                    />
                    <StatsCard
                        title="Best WPM"
                        value={stats.bestWpm.toFixed(0)}
                        icon={
                            <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M22 11.08V12a10 10 0 1 1-5.93-9.14" /><polyline points="22 4 12 14.01 9 11.01" /></svg>
                        }
                    />
                    <StatsCard
                        title="Average WPM"
                        value={stats.averageWpm.toFixed(0)}
                        trend={
                            stats.improvementPercentage !== null
                                ? {
                                    value: Math.abs(stats.improvementPercentage),
                                    label: "vs first test",
                                    isPositive: stats.improvementPercentage >= 0,
                                }
                                : undefined
                        }
                        icon={
                            <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><polyline points="23 6 13.5 15.5 8.5 10.5 1 18" /><polyline points="17 6 23 6 23 12" /></svg>
                        }
                    />
                    <StatsCard
                        title="Average Accuracy"
                        value={`${stats.averageAccuracy.toFixed(1)}%`}
                        icon={
                            <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="12" r="10" /><circle cx="12" cy="12" r="6" /><circle cx="12" cy="12" r="2" /></svg>
                        }
                    />
                </section>

                {/* Chart Section */}
                <section className="mb-10">
                    <h2 className="mb-4 text-lg font-semibold text-slate-100">Performance Over Time</h2>
                    <PerformanceChart data={results} />
                </section>

                {/* History Table */}
                <section>
                    <div className="mb-4 flex items-center justify-between">
                        <h2 className="text-lg font-semibold text-slate-100">Recent History</h2>
                    </div>

                    {results.length === 0 ? (
                        <div className="rounded-xl border border-slate-800 bg-slate-900/40 p-10 text-center text-slate-400">
                            You haven't completed any tracked tests yet. Get typing!
                        </div>
                    ) : (
                        <div className="overflow-hidden rounded-xl border border-slate-800 bg-slate-950/60">
                            <div className="overflow-x-auto">
                                <table className="min-w-full text-left text-sm">
                                    <thead className="bg-slate-900/80 text-xs uppercase tracking-wide text-slate-400">
                                        <tr>
                                            <th className="px-5 py-4">Date</th>
                                            <th className="px-5 py-4">WPM</th>
                                            <th className="px-5 py-4">Accuracy</th>
                                            <th className="px-5 py-4 text-right">Duration</th>
                                        </tr>
                                    </thead>
                                    <tbody className="divide-y divide-slate-800/60">
                                        {results.map((result) => {
                                            const isPersonalBest = result.wpm === stats.bestWpm && stats.bestWpm > 0;
                                            return (
                                                <tr
                                                    key={result.id}
                                                    className="transition-colors hover:bg-slate-900/50"
                                                >
                                                    <td className="px-5 py-4 text-slate-300">
                                                        {formatDate(result.createdAt)}
                                                    </td>
                                                    <td className="px-5 py-4">
                                                        <span className="font-medium text-emerald-400">
                                                            {result.wpm.toFixed(0)}
                                                        </span>
                                                        {isPersonalBest && (
                                                            <span className="ml-2 inline-flex items-center rounded-full bg-amber-400/10 px-2 py-0.5 text-[10px] font-medium text-amber-400 border border-amber-400/20">
                                                                PB
                                                            </span>
                                                        )}
                                                    </td>
                                                    <td className="px-5 py-4 text-sky-400">
                                                        {result.accuracy.toFixed(1)}%
                                                    </td>
                                                    <td className="px-5 py-4 text-right text-slate-400">
                                                        {result.duration}s
                                                    </td>
                                                </tr>
                                            );
                                        })}
                                    </tbody>
                                </table>
                            </div>
                        </div>
                    )}
                </section>
            </div>
        </div>
    );
};

export default Profile;
