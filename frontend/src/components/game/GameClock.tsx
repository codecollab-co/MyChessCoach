import { useState, useEffect, useRef } from "react";

interface GameClockProps {
  whiteTimeMs: number;
  blackTimeMs: number;
  activeColor: "white" | "black";
  isRunning: boolean;
}

function formatTime(ms: number): string {
  if (ms <= 0) return "0:00";
  const totalSeconds = Math.ceil(ms / 1000);
  const minutes = Math.floor(totalSeconds / 60);
  const seconds = totalSeconds % 60;
  if (totalSeconds < 10) {
    const tenths = Math.floor((ms % 1000) / 100);
    return `0:0${Math.floor(ms / 1000)}.${tenths}`;
  }
  return `${minutes}:${seconds.toString().padStart(2, "0")}`;
}

export default function GameClock({
  whiteTimeMs,
  blackTimeMs,
  activeColor,
  isRunning,
}: GameClockProps) {
  const [displayWhite, setDisplayWhite] = useState(whiteTimeMs);
  const [displayBlack, setDisplayBlack] = useState(blackTimeMs);
  const lastTickRef = useRef(Date.now());

  // Sync with server time
  useEffect(() => {
    setDisplayWhite(whiteTimeMs);
    setDisplayBlack(blackTimeMs);
    lastTickRef.current = Date.now();
  }, [whiteTimeMs, blackTimeMs]);

  // Local ticking for smooth display
  useEffect(() => {
    if (!isRunning) return;

    const interval = setInterval(() => {
      const now = Date.now();
      const elapsed = now - lastTickRef.current;
      lastTickRef.current = now;

      if (activeColor === "white") {
        setDisplayWhite((prev) => Math.max(0, prev - elapsed));
      } else {
        setDisplayBlack((prev) => Math.max(0, prev - elapsed));
      }
    }, 100);

    return () => clearInterval(interval);
  }, [isRunning, activeColor]);

  return (
    <div className="space-y-2">
      <ClockDisplay
        label="Black"
        timeMs={displayBlack}
        isActive={activeColor === "black" && isRunning}
        color="black"
      />
      <ClockDisplay
        label="White"
        timeMs={displayWhite}
        isActive={activeColor === "white" && isRunning}
        color="white"
      />
    </div>
  );
}

function ClockDisplay({
  label,
  timeMs,
  isActive,
  color,
}: {
  label: string;
  timeMs: number;
  isActive: boolean;
  color: "white" | "black";
}) {
  const isLow = timeMs < 30000;

  return (
    <div
      className={`flex items-center justify-between p-3 rounded-lg ${
        isActive
          ? "bg-emerald-900/30 border border-emerald-700"
          : "bg-slate-800 border border-slate-700"
      }`}
    >
      <div className="flex items-center gap-2">
        <div
          className={`w-4 h-4 rounded-full ${color === "white" ? "bg-white" : "bg-slate-900 border border-slate-600"}`}
        />
        <span className="text-slate-300 text-sm">{label}</span>
      </div>
      <span
        className={`font-mono text-xl font-bold ${
          isActive && isLow
            ? "text-red-400 animate-pulse"
            : isActive
              ? "text-emerald-400"
              : "text-slate-300"
        }`}
      >
        {formatTime(timeMs)}
      </span>
    </div>
  );
}
