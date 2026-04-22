import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ReferenceLine,
  ResponsiveContainer,
  ReferenceDot,
} from "recharts";
import type { MoveAnalysis } from "../../types";

interface AccuracyGraphProps {
  moveAnalysis: MoveAnalysis[];
  currentMoveIndex?: number;
  onMoveClick?: (index: number) => void;
}

export default function AccuracyGraph({
  moveAnalysis,
  currentMoveIndex,
  onMoveClick,
}: AccuracyGraphProps) {
  const data = moveAnalysis.map((m, i) => ({
    index: i,
    moveNumber: m.moveNumber,
    move: m.move,
    evaluation: Math.max(-5, Math.min(5, m.evaluation)),
    accuracy: m.accuracy,
    color: m.color,
  }));

  const getClassificationColor = (accuracy: number) => {
    if (accuracy >= 95) return "#22c55e"; // green - best/great
    if (accuracy >= 80) return "#84cc16"; // lime - good
    if (accuracy >= 60) return "#eab308"; // yellow - inaccuracy
    if (accuracy >= 40) return "#f97316"; // orange - mistake
    return "#ef4444"; // red - blunder
  };

  return (
    <div className="bg-slate-800 rounded-lg border border-slate-700 p-4">
      <h3 className="text-sm font-medium text-slate-300 mb-3">Evaluation</h3>
      <ResponsiveContainer width="100%" height={200}>
        <LineChart
          data={data}
          onClick={(e: any) => {
            if (e?.activePayload?.[0]?.payload && onMoveClick) {
              onMoveClick(e.activePayload[0].payload.index);
            }
          }}
        >
          <CartesianGrid strokeDasharray="3 3" stroke="#334155" />
          <XAxis
            dataKey="moveNumber"
            tick={{ fill: "#94a3b8", fontSize: 11 }}
            stroke="#475569"
          />
          <YAxis
            domain={[-5, 5]}
            tick={{ fill: "#94a3b8", fontSize: 11 }}
            stroke="#475569"
            tickFormatter={(v) => (v > 0 ? `+${v}` : `${v}`)}
          />
          <Tooltip
            contentStyle={{
              backgroundColor: "#1e293b",
              border: "1px solid #475569",
              borderRadius: "8px",
              color: "#e2e8f0",
            }}
            formatter={(value: any, name: any) => {
              if (name === "evaluation")
                return [
                  `${Number(value) > 0 ? "+" : ""}${Number(value).toFixed(2)}`,
                  "Eval",
                ];
              return [value, name];
            }}
            labelFormatter={(_, payload) => {
              if (payload?.[0]?.payload) {
                const d = payload[0].payload;
                return `${d.moveNumber}. ${d.move}`;
              }
              return "";
            }}
          />
          <ReferenceLine y={0} stroke="#64748b" strokeDasharray="3 3" />
          <Line
            type="monotone"
            dataKey="evaluation"
            stroke="#10b981"
            strokeWidth={2}
            dot={false}
            activeDot={{ r: 4, fill: "#10b981" }}
          />
          {currentMoveIndex !== undefined &&
            currentMoveIndex >= 0 &&
            currentMoveIndex < data.length && (
              <ReferenceDot
                x={data[currentMoveIndex].moveNumber}
                y={data[currentMoveIndex].evaluation}
                r={6}
                fill="#10b981"
                stroke="#fff"
                strokeWidth={2}
              />
            )}
          {/* Mark blunders and mistakes */}
          {data
            .filter((d) => d.accuracy < 40)
            .map((d, i) => (
              <ReferenceDot
                key={`blunder-${i}`}
                x={d.moveNumber}
                y={d.evaluation}
                r={5}
                fill={getClassificationColor(d.accuracy)}
                stroke="#1e293b"
                strokeWidth={1}
              />
            ))}
        </LineChart>
      </ResponsiveContainer>
    </div>
  );
}
