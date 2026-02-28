import React from "react";
import type { CharState } from "../hooks/useTypingEngine";

interface TextDisplayProps {
  text: string;
  currentIndex: number;
  charStates: CharState[];
}

const TextDisplay: React.FC<TextDisplayProps> = ({
  text,
  currentIndex,
  charStates,
}) => {
  const characters = Array.from(text);

  return (
    <div className="relative overflow-hidden">
      <p className="font-mono text-lg sm:text-2xl leading-relaxed text-slate-400 whitespace-pre-wrap">
        {characters.map((char, index) => {
          const state: CharState = charStates[index] ?? "pending";
          const isCurrent = index === currentIndex;

          let colorClass = "text-slate-500";
          if (state === "correct") colorClass = "text-emerald-400";
          if (state === "incorrect") colorClass = "text-rose-400";

          const currentClasses = isCurrent
            ? "border-b-2 border-amber-500 bg-slate-800/80 text-amber-400"
            : "";

          return (
            <span
              key={index}
              className={`${colorClass} ${currentClasses} transition-colors duration-150`}
            >
              {char === " " ? "\u00A0" : char}
            </span>
          );
        })}
      </p>
    </div>
  );
};

export default TextDisplay;
