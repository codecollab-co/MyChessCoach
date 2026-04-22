interface EvalBarProps {
  evaluation: number | null;
  height?: number;
}

export default function EvalBar({ evaluation }: EvalBarProps) {
  const clampedEval = Math.max(-10, Math.min(10, evaluation ?? 0));
  const whitePercent = 50 + (clampedEval / 10) * 50;

  return (
    <div className="w-6 rounded-sm overflow-hidden flex flex-col relative border border-slate-600 h-full">
      {/* Black side */}
      <div
        className="bg-slate-800 transition-all duration-300"
        style={{ height: `${100 - whitePercent}%` }}
      />
      {/* White side */}
      <div
        className="bg-slate-100 transition-all duration-300"
        style={{ height: `${whitePercent}%` }}
      />
      {/* Eval number */}
      {evaluation !== null && (
        <div
          className="absolute left-0 right-0 text-center text-[10px] font-mono font-bold"
          style={{
            top: evaluation >= 0 ? `${100 - whitePercent}%` : undefined,
            bottom: evaluation < 0 ? `${whitePercent}%` : undefined,
            color: evaluation >= 0 ? "#1e293b" : "#e2e8f0",
            transform: "translateY(-50%)",
          }}
        >
          {evaluation > 0 ? "+" : ""}
          {evaluation.toFixed(1)}
        </div>
      )}
    </div>
  );
}
