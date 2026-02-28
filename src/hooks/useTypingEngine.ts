import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { saveResult } from "../api/results.api";
import { useAuthStore } from "../store/auth.store";

const TEST_DURATION_SECONDS = 60;

const SAMPLE_LINES: string[] = [
  "Typing quickly and accurately takes time and practice.",
  "Focus on rhythm and consistency rather than pure speed.",
  "Developers who type comfortably can stay in flow longer.",
  "Clear thinking and clean code often come from slowing down.",
  "The keyboard is the primary tool for most programmers.",
  "Mastering it can dramatically improve productivity.",
  "Short deliberate practice sessions can build typing stamina.",
  "Programming is the art of telling a computer what to do.",
  "Instructions must be precise and logical to produce the desired outcome.",
  "Test your typing speed and refine your technique over time.",
];

export type CharState = "pending" | "correct" | "incorrect";

export interface TypingStats {
  correctChars: number;
  totalTypedChars: number;
  rawWpm: number;
  wpm: number;
  accuracy: number;
}

export interface UseTypingEngineResult {
  text: string;
  charStates: CharState[];
  currentIndex: number;
  timeLeft: number;
  duration: number;
  hasStarted: boolean;
  hasFinished: boolean;
  progress: number;
  stats: TypingStats;
  isSaving: boolean;
  saveError: string | null;
  saveSuccess: boolean;
  isAuthenticated: boolean;
  inputRef: React.RefObject<HTMLInputElement>;
  handleKeyDown: (e: React.KeyboardEvent<HTMLInputElement>) => void;
  restart: () => void;
  retrySave: () => void;
}

function getRandomLine(): string {
  const idx = Math.floor(Math.random() * SAMPLE_LINES.length);
  return SAMPLE_LINES[idx];
}

function getInitialTwoLines(): string {
  return getRandomLine() + "\n" + getRandomLine();
}

export function useTypingEngine(): UseTypingEngineResult {
  const initialText = useMemo(() => getInitialTwoLines(), []);
  const [text, setText] = useState<string>(initialText);
  const [charStates, setCharStates] = useState<CharState[]>(() =>
    new Array(initialText.length).fill("pending")
  );
  const [currentIndex, setCurrentIndex] = useState(0);
  const [hasStarted, setHasStarted] = useState(false);
  const [hasFinished, setHasFinished] = useState(false);
  const [isRunning, setIsRunning] = useState(false);
  const [timeLeft, setTimeLeft] = useState(TEST_DURATION_SECONDS);
  const [elapsedSeconds, setElapsedSeconds] = useState(0);
  const [correctChars, setCorrectChars] = useState(0);
  const [totalTypedChars, setTotalTypedChars] = useState(0);

  const [isSaving, setIsSaving] = useState(false);
  const [saveError, setSaveError] = useState<string | null>(null);
  const [saveSuccess, setSaveSuccess] = useState(false);
  const savedRef = useRef(false);

  const { isAuthenticated } = useAuthStore();

  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    inputRef.current?.focus();
  }, []);

  useEffect(() => {
    if (hasStarted) {
      inputRef.current?.focus();
    }
  }, [hasStarted]);

  // When user finishes first line (types the newline), replace with new second line
  useEffect(() => {
    const newlineIdx = text.indexOf("\n");
    if (newlineIdx === -1 || currentIndex !== newlineIdx + 1) return;

    const line2 = text.slice(newlineIdx + 1);
    const newLine = getRandomLine();
    const nextText = line2 + "\n" + newLine;

    setText(nextText);
    setCharStates([
      ...charStates.slice(newlineIdx + 1),
      ...new Array(newLine.length + 1).fill("pending"),
    ]);
    setCurrentIndex(0);
  }, [currentIndex, text, charStates]);

  useEffect(() => {
    if (!isRunning || hasFinished) return;

    const intervalId = window.setInterval(() => {
      setTimeLeft((prev) => {
        if (prev <= 1) {
          setIsRunning(false);
          setHasFinished(true);
          return 0;
        }
        return prev - 1;
      });
      setElapsedSeconds((prev) => prev + 1);
    }, 1000);

    return () => window.clearInterval(intervalId);
  }, [isRunning, hasFinished]);

  const handleKeyDown = useCallback(
    (e: React.KeyboardEvent<HTMLInputElement>) => {
      const { key, ctrlKey, altKey, metaKey } = e;

      if (hasFinished || timeLeft <= 0) {
        e.preventDefault();
        return;
      }

      if (ctrlKey || altKey || metaKey) {
        e.preventDefault();
        return;
      }

      if (e.repeat) {
        e.preventDefault();
        return;
      }

      if (!hasStarted) {
        setHasStarted(true);
        setIsRunning(true);
      }

      if (key === "Backspace") {
        e.preventDefault();
        if (currentIndex === 0) return;

        const targetIndex = currentIndex - 1;

        setCharStates((prev) => {
          const next = [...prev];
          const previousState = next[targetIndex];
          if (previousState === "correct") {
            setCorrectChars((c) => Math.max(0, c - 1));
          }
          next[targetIndex] = "pending";
          return next;
        });

        setCurrentIndex(targetIndex);
        return;
      }

      // Accept Enter when expected character is newline
      const expectedChar = text[currentIndex];
      const isNewline = key === "Enter" && expectedChar === "\n";
      if (isNewline) {
        e.preventDefault();
        setTotalTypedChars((prev) => prev + 1);
        setCharStates((prev) => {
          const next = [...prev];
          next[currentIndex] = "correct";
          return next;
        });
        setCorrectChars((prev) => prev + 1);
        setCurrentIndex((prev) => prev + 1);
        return;
      }

      if (key.length !== 1) {
        e.preventDefault();
        return;
      }

      e.preventDefault();

      if (currentIndex >= text.length) return;

      const isCorrect = key === expectedChar;

      setTotalTypedChars((prev) => prev + 1);

      setCharStates((prev) => {
        const next = [...prev];
        next[currentIndex] = isCorrect ? "correct" : "incorrect";
        return next;
      });

      if (isCorrect) {
        setCorrectChars((prev) => prev + 1);
      }

      setCurrentIndex((prev) => prev + 1);
    },
    [currentIndex, hasFinished, hasStarted, text, timeLeft]
  );

  const restart = useCallback(() => {
    const nextText = getInitialTwoLines();

    setText(nextText);
    setCharStates(new Array(nextText.length).fill("pending"));
    setCurrentIndex(0);
    setHasStarted(false);
    setHasFinished(false);
    setIsRunning(false);
    setTimeLeft(TEST_DURATION_SECONDS);
    setElapsedSeconds(0);
    setCorrectChars(0);
    setTotalTypedChars(0);

    setIsSaving(false);
    setSaveError(null);
    setSaveSuccess(false);
    savedRef.current = false;

    window.setTimeout(() => {
      inputRef.current?.focus();
    }, 0);
  }, []);

  const stats: TypingStats = useMemo(() => {
    const wpm =
      elapsedSeconds === 0
        ? 0
        : (correctChars / 5) * (60 / elapsedSeconds);

    const rawWpm =
      elapsedSeconds === 0
        ? 0
        : (totalTypedChars / 5) * (60 / elapsedSeconds);

    const accuracy =
      totalTypedChars === 0
        ? 0
        : (correctChars / totalTypedChars) * 100;

    return {
      correctChars,
      totalTypedChars,
      wpm,
      rawWpm,
      accuracy,
    };
  }, [correctChars, totalTypedChars, elapsedSeconds]);

  const attemptSaveResult = useCallback(async () => {
    if (!isAuthenticated) return;
    if (savedRef.current) return;

    setIsSaving(true);
    setSaveError(null);
    setSaveSuccess(false);

    try {
      await saveResult({
        wpm: stats.wpm,
        rawWpm: stats.rawWpm,
        accuracy: stats.accuracy,
        duration: TEST_DURATION_SECONDS, // sending the configured standard test duration
      });
      setSaveSuccess(true);
      savedRef.current = true;
      // Dispatch custom event to let leaderboard update
      window.dispatchEvent(new CustomEvent("leaderboard_refresh"));
    } catch (err: any) {
      const msg = err.response?.data?.message || err.message || "Failed to save result";
      setSaveError(msg);
    } finally {
      setIsSaving(false);
    }
  }, [isAuthenticated, stats]);

  useEffect(() => {
    if (hasFinished) {
      attemptSaveResult();
    }
  }, [hasFinished, attemptSaveResult]);

  const progress = 1 - timeLeft / TEST_DURATION_SECONDS;

  return {
    text,
    charStates,
    currentIndex,
    timeLeft,
    duration: TEST_DURATION_SECONDS,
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
    retrySave: attemptSaveResult,
  };
}
