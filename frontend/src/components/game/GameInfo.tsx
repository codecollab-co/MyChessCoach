import { Monitor } from "lucide-react";

interface PlayerInfo {
  name: string;
  rating?: number;
  avatarUrl?: string;
  isComputer?: boolean;
}

interface GameInfoProps {
  whitePlayer: PlayerInfo;
  blackPlayer: PlayerInfo;
  turn: "w" | "b";
  status: string;
  whiteTime?: number;
  blackTime?: number;
}

function formatTime(seconds: number): string {
  const mins = Math.floor(seconds / 60);
  const secs = seconds % 60;
  return `${mins}:${secs.toString().padStart(2, "0")}`;
}

function PlayerCard({
  player,
  time,
  isActive,
  color,
}: {
  player: PlayerInfo;
  time?: number;
  isActive: boolean;
  color: "white" | "black";
}) {
  return (
    <div
      className={`flex items-center justify-between p-3 rounded-lg ${
        isActive
          ? "bg-emerald-900/30 border border-emerald-700"
          : "bg-slate-800 border border-slate-700"
      }`}
    >
      <div className="flex items-center gap-3">
        <div
          className={`w-8 h-8 rounded-full flex items-center justify-center text-sm font-bold ${
            color === "white"
              ? "bg-white text-black"
              : "bg-slate-900 text-white border border-slate-600"
          }`}
        >
          {player.isComputer ? (
            <Monitor className="w-4 h-4" />
          ) : (
            player.name[0]?.toUpperCase()
          )}
        </div>
        <div>
          <p className="text-white text-sm font-medium">{player.name}</p>
          {player.rating && (
            <p className="text-slate-400 text-xs">Rating: {player.rating}</p>
          )}
        </div>
      </div>
      {time !== undefined && (
        <div
          className={`font-mono text-lg px-3 py-1 rounded ${
            isActive
              ? "bg-emerald-600 text-white"
              : "bg-slate-700 text-slate-300"
          }`}
        >
          {formatTime(time)}
        </div>
      )}
    </div>
  );
}

export default function GameInfo({
  whitePlayer,
  blackPlayer,
  turn,
  status,
  whiteTime,
  blackTime,
}: GameInfoProps) {
  return (
    <div className="space-y-3">
      <PlayerCard
        player={blackPlayer}
        time={blackTime}
        isActive={turn === "b" && status === "playing"}
        color="black"
      />

      {status !== "playing" && (
        <div className="text-center py-2">
          <span
            className={`px-3 py-1 rounded-full text-sm font-medium ${
              status === "checkmate"
                ? "bg-red-900/50 text-red-300"
                : status === "draw"
                  ? "bg-yellow-900/50 text-yellow-300"
                  : "bg-slate-700 text-slate-300"
            }`}
          >
            {status === "checkmate"
              ? `Checkmate! ${turn === "w" ? "Black" : "White"} wins`
              : status === "draw"
                ? "Draw"
                : status === "stalemate"
                  ? "Stalemate"
                  : status}
          </span>
        </div>
      )}

      <PlayerCard
        player={whitePlayer}
        time={whiteTime}
        isActive={turn === "w" && status === "playing"}
        color="white"
      />
    </div>
  );
}
