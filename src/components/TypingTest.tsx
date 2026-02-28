import React from "react";
import TextDisplay from "./TextDisplay";
import ResultModal from "./ResultModal";
import KeyboardIcon from "./KeyboardIcon";
import { useTypingEngine } from "../hooks/useTypingEngine";

const formatTime = (seconds: number): string => {
  const s = Math.max(0, Math.floor(seconds));
  const mm = String(Math.floor(s / 60)).padStart(2, "0");
  const ss = String(s % 60).padStart(2, "0");
  return `${mm}:${ss}`;
};

const TypingTest: React.FC = () => {
  const {
    text,
    charStates,
    currentIndex,
    timeLeft,
    duration,
    hasStarted,
    hasFinished,
    progress,
    stats,
    isSaving,
    saveError,
    saveSuccess,
    isAuthenticated,
    inputRef,
    handleKeyDown,
    restart,
    retrySave,
  } = useTypingEngine();

  return (
    <>
      <div
        className="relative w-full max-w-4xl rounded-2xl border border-slate-800 bg-gradient-to-br from-slate-950 via-slate-900 to-slate-950 p-5 sm:p-7 shadow-2xl"
        onClick={() => inputRef.current?.focus()}
      >
        <input
          ref={inputRef}
          type="text"
          className="absolute -left-[9999px] h-0 w-0 opacity-0"
          onKeyDown={handleKeyDown}
          onPaste={(e) => e.preventDefault()}
          onContextMenu={(e) => e.preventDefault()}
          autoCapitalize="off"
          autoCorrect="off"
          autoComplete="off"
          spellCheck={false}
          aria-label="Typing input"
          value=""
          readOnly
        />

        <header className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-center gap-2">
            <KeyboardIcon className="h-7 w-7 sm:h-8 sm:w-8 text-amber-400" />
            <h1 className="text-xl sm:text-2xl font-semibold text-amber-400">
              TypeRush
            </h1>
          </div>

          <div className="flex items-center gap-4">
            <div className="flex items-center gap-2 text-right">
              <span className="text-amber-400" aria-hidden>
                <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="12" r="10" /><polyline points="12 6 12 12 16 14" /></svg>
              </span>
              <div>
                <p className="text-2xl font-semibold text-slate-50 tabular-nums">
                  {formatTime(timeLeft)}
                </p>
                <p className="text-[10px] uppercase tracking-wide text-slate-400">
                  left
                </p>
              </div>
            </div>
            <div className="hidden sm:flex flex-col text-right">
              <p className="text-xs uppercase tracking-wide text-slate-400">
                Live WPM
              </p>
              <p className="text-xl font-semibold text-emerald-400 tabular-nums">
                {stats.wpm.toFixed(0)}
              </p>
            </div>
          </div>
        </header>

        <div className="mt-4">
          <div className="h-2 w-full overflow-hidden rounded-full bg-slate-800">
            <div
              className="h-full bg-amber-500 transition-all duration-200"
              style={{
                width: `${(1 - timeLeft / duration) * 100}%`,
              }}
            />
          </div>
        </div>

        <div className="mt-6">
          <TextDisplay
            text={text}
            currentIndex={currentIndex}
            charStates={charStates}
          />
        </div>

        <footer className="mt-5 flex justify-end sm:mt-6">
          <button
            type="button"
            onClick={restart}
            className="inline-flex items-center justify-center rounded-lg border border-slate-700 bg-slate-900 px-3.5 py-2 text-sm font-medium text-slate-100 shadow-sm transition hover:bg-slate-800 hover:border-slate-500 focus:outline-none focus-visible:ring-2 focus-visible:ring-amber-500 focus-visible:ring-offset-2 focus-visible:ring-offset-slate-950"
          >
            Restart
          </button>
        </footer>
      </div>

      <ResultModal
        isOpen={hasFinished}
        stats={stats}
        isSaving={isSaving}
        saveError={saveError}
        saveSuccess={saveSuccess}
        isAuthenticated={isAuthenticated}
        onRestart={restart}
        onRetrySave={retrySave}
      />
    </>
  );
};

export default TypingTest;
