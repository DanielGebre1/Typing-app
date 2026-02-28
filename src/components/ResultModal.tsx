import React from "react";
import type { TypingStats } from "../hooks/useTypingEngine";

interface ResultModalProps {
  isOpen: boolean;
  stats: TypingStats;
  onRestart: () => void;
}

const formatNumber = (value: number, digits = 1) => value.toFixed(digits);

const ResultModal: React.FC<ResultModalProps> = ({
  isOpen,
  stats,
  onRestart,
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
