import React from "react";
import type { TypingStats } from "../hooks/useTypingEngine";

interface ResultModalProps {
  isOpen: boolean;
  stats: TypingStats;
  isSaving: boolean;
  saveError: string | null;
  saveSuccess: boolean;
  isAuthenticated: boolean;
  onRestart: () => void;
  onRetrySave: () => void;
}

const formatNumber = (value: number, digits = 1) => value.toFixed(digits);

const ResultModal: React.FC<ResultModalProps> = ({
  isOpen,
  stats,
  isSaving,
  saveError,
  saveSuccess,
  isAuthenticated,
  onRestart,
  onRetrySave,
}) => {
  if (!isOpen) return null;

  const { wpm, rawWpm, accuracy, correctChars, totalTypedChars } = stats;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 backdrop-blur-sm">
      <div className="w-full max-w-md rounded-2xl border border-slate-700 bg-slate-900/90 p-6 shadow-2xl">
        <h2 className="text-xl font-semibold text-slate-50">Test Results</h2>
        <p className="mt-1 text-sm text-slate-400">
          Solid work. Review your stats and try again to improve.
        </p>

        <div className="mt-5 grid grid-cols-2 gap-4">
          <div className="rounded-xl bg-slate-900 border border-slate-700 px-4 py-3">
            <p className="text-xs uppercase tracking-wide text-slate-400">WPM</p>
            <p className="mt-1 text-2xl font-semibold text-emerald-400">
              {formatNumber(wpm, 0)}
            </p>
          </div>
          <div className="rounded-xl bg-slate-900 border border-slate-700 px-4 py-3">
            <p className="text-xs uppercase tracking-wide text-slate-400">
              Raw WPM
            </p>
            <p className="mt-1 text-2xl font-semibold text-cyan-400">
              {formatNumber(rawWpm, 0)}
            </p>
          </div>
          <div className="rounded-xl bg-slate-900 border border-slate-700 px-4 py-3">
            <p className="text-xs uppercase tracking-wide text-slate-400">
              Accuracy
            </p>
            <p className="mt-1 text-2xl font-semibold text-sky-400">
              {formatNumber(accuracy, 0)}%
            </p>
          </div>
          <div className="rounded-xl bg-slate-900 border border-slate-700 px-4 py-3">
            <p className="text-xs uppercase tracking-wide text-slate-400">
              Characters
            </p>
            <p className="mt-1 text-base font-medium text-slate-100">
              <span className="text-emerald-400">{correctChars}</span>
              <span className="text-slate-500"> / </span>
              <span className="text-slate-300">{totalTypedChars}</span>
            </p>
          </div>
        </div>

        <div className="mt-4 rounded-xl px-4 py-3 bg-slate-950/50 border border-slate-800">
          {!isAuthenticated ? (
            <p className="text-sm text-amber-400 text-center">
              Login to save your score and appear on leaderboard.
            </p>
          ) : isSaving ? (
            <p className="text-sm text-slate-300 text-center flex items-center justify-center gap-2">
              <svg className="animate-spin h-4 w-4 text-emerald-400" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24"><circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle><path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path></svg>
              Saving your score...
            </p>
          ) : saveError ? (
            <div className="flex flex-col items-center gap-2">
              <p className="text-sm text-rose-400 text-center">{saveError}</p>
              <button
                onClick={onRetrySave}
                className="text-xs text-slate-300 hover:text-white underline decoration-slate-500 hover:decoration-white transition-colors"
              >
                Retry
              </button>
            </div>
          ) : saveSuccess ? (
            <p className="text-sm text-emerald-400 text-center">
              Score saved successfully!
            </p>
          ) : null}
        </div>

        <div className="mt-6 flex justify-end">
          <button
            type="button"
            onClick={onRestart}
            className="inline-flex items-center justify-center rounded-lg bg-brand-600 px-4 py-2.5 text-sm font-medium text-slate-950 shadow-sm transition hover:bg-brand-500 focus:outline-none focus-visible:ring-2 focus-visible:ring-brand-500 focus-visible:ring-offset-2 focus-visible:ring-offset-slate-950"
          >
            Restart Test
          </button>
        </div>
      </div>
    </div>
  );
};

export default ResultModal;
