import type { KeyMoment } from "../../types";

interface KeyMomentCardProps {
  moment: KeyMoment;
  onClick?: () => void;
}

const TYPE_CONFIG: Record<
  string,
  { label: string; color: string; bg: string }
> = {
  brilliant: {
    label: "Brilliant",
    color: "text-cyan-400",
    bg: "bg-cyan-900/30 border-cyan-700",
  },
  great: {
    label: "Great",
    color: "text-emerald-400",
    bg: "bg-emerald-900/30 border-emerald-700",
  },
  best: {
    label: "Best",
    color: "text-green-400",
    bg: "bg-green-900/30 border-green-700",
  },
  good: {
    label: "Good",
    color: "text-lime-400",
    bg: "bg-lime-900/30 border-lime-700",
  },
  inaccuracy: {
    label: "Inaccuracy",
    color: "text-yellow-400",
    bg: "bg-yellow-900/30 border-yellow-700",
  },
  mistake: {
    label: "Mistake",
    color: "text-orange-400",
    bg: "bg-orange-900/30 border-orange-700",
  },
  blunder: {
    label: "Blunder",
    color: "text-red-400",
    bg: "bg-red-900/30 border-red-700",
  },
};

export default function KeyMomentCard({ moment, onClick }: KeyMomentCardProps) {
  const config = TYPE_CONFIG[moment.type] || TYPE_CONFIG.inaccuracy;
  const evalDiff = moment.evalAfter - moment.evalBefore;

  return (
    <button
      onClick={onClick}
      className={`w-full text-left p-3 rounded-lg border transition hover:opacity-90 ${config.bg}`}
    >
      <div className="flex items-center justify-between mb-1">
        <div className="flex items-center gap-2">
          <span
            className={`text-xs font-bold px-2 py-0.5 rounded ${config.color}`}
          >
            {config.label}
          </span>
          <span className="text-slate-400 text-xs">
            Move {moment.moveNumber}
          </span>
        </div>
        <span
          className={`text-xs font-mono ${evalDiff > 0 ? "text-emerald-400" : evalDiff < 0 ? "text-red-400" : "text-slate-400"}`}
        >
          {evalDiff > 0 ? "+" : ""}
          {evalDiff.toFixed(1)}
        </span>
      </div>
      <p className="text-slate-300 text-sm">{moment.explanation}</p>
      <div className="flex items-center gap-4 mt-2 text-xs">
        <span className="text-slate-500">
          Played: <span className="text-slate-300">{moment.playedMove}</span>
        </span>
        {moment.bestMove && (
          <span className="text-slate-500">
            Best: <span className="text-emerald-400">{moment.bestMove}</span>
          </span>
        )}
      </div>
    </button>
  );
}
