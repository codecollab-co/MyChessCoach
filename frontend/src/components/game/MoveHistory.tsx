interface MoveHistoryProps {
  moves: string[];
  currentMoveIndex?: number;
  onMoveClick?: (index: number) => void;
}

export default function MoveHistory({
  moves,
  currentMoveIndex,
  onMoveClick,
}: MoveHistoryProps) {
  const movePairs: { number: number; white: string; black?: string }[] = [];

  for (let i = 0; i < moves.length; i += 2) {
    movePairs.push({
      number: Math.floor(i / 2) + 1,
      white: moves[i],
      black: moves[i + 1],
    });
  }

  return (
    <div className="bg-slate-800 rounded-lg border border-slate-700 overflow-hidden">
      <div className="px-4 py-2 bg-slate-700/50 border-b border-slate-700">
        <h3 className="text-sm font-medium text-slate-300">Moves</h3>
      </div>
      <div className="max-h-80 overflow-y-auto p-2">
        {movePairs.length === 0 ? (
          <p className="text-slate-500 text-sm text-center py-4">
            No moves yet
          </p>
        ) : (
          <table className="w-full text-sm">
            <tbody>
              {movePairs.map((pair) => (
                <tr key={pair.number} className="hover:bg-slate-700/30">
                  <td className="text-slate-500 w-8 text-right pr-2 py-0.5">
                    {pair.number}.
                  </td>
                  <td
                    className={`px-2 py-0.5 cursor-pointer rounded ${
                      currentMoveIndex === (pair.number - 1) * 2
                        ? "bg-emerald-600/30 text-emerald-400"
                        : "text-white hover:bg-slate-700"
                    }`}
                    onClick={() => onMoveClick?.((pair.number - 1) * 2)}
                  >
                    {pair.white}
                  </td>
                  <td
                    className={`px-2 py-0.5 cursor-pointer rounded ${
                      currentMoveIndex === (pair.number - 1) * 2 + 1
                        ? "bg-emerald-600/30 text-emerald-400"
                        : "text-white hover:bg-slate-700"
                    }`}
                    onClick={() =>
                      pair.black && onMoveClick?.((pair.number - 1) * 2 + 1)
                    }
                  >
                    {pair.black || ""}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
}
