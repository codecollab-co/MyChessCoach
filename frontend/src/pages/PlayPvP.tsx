import { useState, useCallback, useEffect, useRef } from "react";
import { useSearchParams, Navigate } from "react-router";
import { Chess } from "chess.js";
import ChessBoard from "../components/board/ChessBoard";
import MoveHistory from "../components/game/MoveHistory";
import GameClock from "../components/game/GameClock";
import EvalBar from "../components/game/EvalBar";
import { getSocket, connectSocket } from "../services/socket";
import { useUserStore } from "../stores/userStore";
import type { TimeControl } from "../types";

const TIME_CONTROL_CONFIG: Record<
  TimeControl,
  { label: string; timeMs: number; increment: number }
> = {
  bullet: { label: "Bullet", timeMs: 60_000, increment: 0 },
  blitz: { label: "Blitz", timeMs: 300_000, increment: 3 },
  rapid: { label: "Rapid", timeMs: 900_000, increment: 10 },
};

type GamePhase = "setup" | "searching" | "playing" | "ended";

interface GameData {
  gameId: string;
  color: "white" | "black";
  whiteId: string;
  blackId: string;
  timeControl: TimeControl;
  whiteTimeMs: number;
  blackTimeMs: number;
}

export default function PlayPvP() {
  const { isAuthenticated, isLoading } = useUserStore();
  const [searchParams] = useSearchParams();
  const inviteId = searchParams.get("invite");

  // PvP requires authentication
  if (!isLoading && !isAuthenticated) {
    return <Navigate to="/login" replace />;
  }

  const [phase, setPhase] = useState<GamePhase>(
    inviteId ? "searching" : "setup",
  );
  const [timeControl, setTimeControl] = useState<TimeControl>("blitz");
  const [game, setGame] = useState(new Chess());
  const [gameData, setGameData] = useState<GameData | null>(null);
  const [moveHistory, setMoveHistory] = useState<string[]>([]);
  const [lastMove, setLastMove] = useState<{ from: string; to: string } | null>(
    null,
  );
  const [whiteTimeMs, setWhiteTimeMs] = useState(300_000);
  const [blackTimeMs, setBlackTimeMs] = useState(300_000);
  const [result, setResult] = useState<{
    result: string;
    reason: string;
  } | null>(null);
  const [inviteLink, setInviteLink] = useState<string | null>(null);
  const gameRef = useRef(game);

  useEffect(() => {
    gameRef.current = game;
  }, [game]);

  // Connect socket on mount
  useEffect(() => {
    connectSocket();
    const socket = getSocket();

    socket.on("matchmaking:found", (data: any) => {
      setGameData(data);
      setPhase("playing");
      setWhiteTimeMs(data.whiteTimeMs);
      setBlackTimeMs(data.blackTimeMs);
      setGame(new Chess(data.fen || undefined));
    });

    socket.on("matchmaking:waiting", () => {
      setPhase("searching");
    });

    socket.on("game:started", (data: any) => {
      setGameData((prev) => (prev ? { ...prev, ...data } : null));
      setPhase("playing");
      setWhiteTimeMs(data.whiteTimeMs);
      setBlackTimeMs(data.blackTimeMs);
    });

    socket.on("game:move", (data: any) => {
      const currentGame = gameRef.current;
      // Only apply if it's the opponent's move (server already validated)
      if (currentGame.fen() !== data.fen) {
        const gameCopy = new Chess(data.fen);
        setGame(gameCopy);
        setMoveHistory((prev) => [...prev, data.move]);
        setLastMove({ from: data.from, to: data.to });
      }
      setWhiteTimeMs(data.whiteTimeMs);
      setBlackTimeMs(data.blackTimeMs);
    });

    socket.on("game:over", (data: any) => {
      setResult(data);
      setPhase("ended");
    });

    socket.on("game:drawOffered", () => {
      // Simple: auto-show in UI via state
      if (confirm("Your opponent offers a draw. Accept?")) {
        socket.emit("game:drawAccept", { gameId: gameData?.gameId });
      }
    });

    socket.on("game:inviteCreated", (data: any) => {
      const link = `${window.location.origin}/play/pvp?invite=${data.gameId}`;
      setInviteLink(link);
    });

    socket.on("game:error", (data: any) => {
      console.error("Game error:", data.message);
    });

    // Handle invite acceptance on mount
    if (inviteId) {
      socket.emit("game:acceptInvite", { gameId: inviteId });
    }

    return () => {
      socket.off("matchmaking:found");
      socket.off("matchmaking:waiting");
      socket.off("game:started");
      socket.off("game:move");
      socket.off("game:over");
      socket.off("game:drawOffered");
      socket.off("game:inviteCreated");
      socket.off("game:error");
    };
  }, []);

  const handleFindGame = () => {
    const socket = getSocket();
    socket.emit("matchmaking:join", { timeControl });
    setPhase("searching");
  };

  const handleCancelSearch = () => {
    const socket = getSocket();
    socket.emit("matchmaking:leave");
    setPhase("setup");
  };

  const handleCreateInvite = () => {
    const socket = getSocket();
    socket.emit("game:invite", { timeControl });
  };

  const handleMove = useCallback(
    (from: string, to: string, promotion?: string) => {
      if (!gameData) return false;
      const gameCopy = new Chess(game.fen());
      try {
        const move = gameCopy.move({ from, to, promotion: promotion || "q" });
        if (!move) return false;

        setGame(gameCopy);
        setMoveHistory((prev) => [...prev, move.san]);
        setLastMove({ from, to });

        // Send to server
        const socket = getSocket();
        socket.emit("game:move", {
          gameId: gameData.gameId,
          from,
          to,
          promotion: promotion || "q",
        });

        return true;
      } catch {
        return false;
      }
    },
    [game, gameData],
  );

  const handleResign = () => {
    if (!gameData) return;
    const socket = getSocket();
    socket.emit("game:resign", { gameId: gameData.gameId });
  };

  const handleDrawOffer = () => {
    if (!gameData) return;
    const socket = getSocket();
    socket.emit("game:drawOffer", { gameId: gameData.gameId });
  };

  const handleNewGame = () => {
    setPhase("setup");
    setGame(new Chess());
    setGameData(null);
    setMoveHistory([]);
    setLastMove(null);
    setResult(null);
    setInviteLink(null);
  };

  const isPlayerTurn =
    gameData &&
    phase === "playing" &&
    ((gameData.color === "white" && game.turn() === "w") ||
      (gameData.color === "black" && game.turn() === "b"));

  // Setup screen
  if (phase === "setup") {
    return (
      <div className="min-h-screen bg-slate-950 py-12">
        <div className="max-w-lg mx-auto px-4">
          <h1 className="text-3xl font-bold text-white text-center mb-8">
            Play vs Player
          </h1>

          <div className="bg-slate-900 border border-slate-700 rounded-xl p-6 space-y-6">
            <div>
              <label className="block text-sm font-medium text-slate-300 mb-3">
                Time Control
              </label>
              <div className="space-y-2">
                {(
                  Object.entries(TIME_CONTROL_CONFIG) as [
                    TimeControl,
                    (typeof TIME_CONTROL_CONFIG)[TimeControl],
                  ][]
                ).map(([tc, config]) => (
                  <button
                    key={tc}
                    onClick={() => setTimeControl(tc)}
                    className={`w-full text-left py-3 px-4 rounded-lg transition flex justify-between items-center ${
                      timeControl === tc
                        ? "bg-emerald-600 text-white"
                        : "bg-slate-800 text-slate-300 hover:bg-slate-700"
                    }`}
                  >
                    <span className="font-medium">{config.label}</span>
                    <span
                      className={`text-sm ${timeControl === tc ? "text-emerald-200" : "text-slate-500"}`}
                    >
                      {Math.floor(config.timeMs / 60000)}+{config.increment}
                    </span>
                  </button>
                ))}
              </div>
            </div>

            <button
              onClick={handleFindGame}
              className="w-full py-3 bg-emerald-600 hover:bg-emerald-500 text-white rounded-lg font-semibold text-lg transition"
            >
              Find Game
            </button>

            <div className="relative">
              <div className="absolute inset-0 flex items-center">
                <div className="w-full border-t border-slate-700" />
              </div>
              <div className="relative flex justify-center">
                <span className="px-4 bg-slate-900 text-slate-500 text-sm">
                  or
                </span>
              </div>
            </div>

            <button
              onClick={handleCreateInvite}
              className="w-full py-3 bg-slate-800 hover:bg-slate-700 text-slate-300 rounded-lg font-medium transition"
            >
              Create Invite Link
            </button>

            {inviteLink && (
              <div className="bg-slate-800 rounded-lg p-4">
                <p className="text-slate-400 text-sm mb-2">
                  Share this link with a friend:
                </p>
                <div className="flex gap-2">
                  <input
                    type="text"
                    readOnly
                    value={inviteLink}
                    className="flex-1 bg-slate-700 text-white text-sm px-3 py-2 rounded-lg"
                  />
                  <button
                    onClick={() => navigator.clipboard.writeText(inviteLink)}
                    className="px-4 py-2 bg-emerald-600 text-white rounded-lg text-sm hover:bg-emerald-500 transition"
                  >
                    Copy
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    );
  }

  // Searching screen
  if (phase === "searching") {
    return (
      <div className="min-h-screen bg-slate-950 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-16 w-16 border-b-2 border-emerald-400 mx-auto mb-6" />
          <h2 className="text-2xl font-bold text-white mb-2">
            Finding opponent...
          </h2>
          <p className="text-slate-400 mb-6">
            {TIME_CONTROL_CONFIG[timeControl]?.label || "Blitz"}
          </p>
          <button
            onClick={handleCancelSearch}
            className="px-6 py-2 bg-slate-800 text-slate-300 rounded-lg hover:bg-slate-700 transition"
          >
            Cancel
          </button>
        </div>
      </div>
    );
  }

  // Game screen (playing or ended)
  return (
    <div className="min-h-screen bg-slate-950 py-6">
      <div className="max-w-6xl mx-auto px-4">
        <div className="flex flex-col lg:flex-row gap-6 items-start justify-center">
          <div className="flex gap-2">
            <EvalBar evaluation={null} />
            <ChessBoard
              game={game}
              onMove={handleMove}
              boardOrientation={gameData?.color || "white"}
              disabled={!isPlayerTurn}
              lastMove={lastMove}
            />
          </div>

          <div className="w-full lg:w-72 space-y-4">
            <GameClock
              whiteTimeMs={whiteTimeMs}
              blackTimeMs={blackTimeMs}
              activeColor={game.turn() === "w" ? "white" : "black"}
              isRunning={phase === "playing"}
            />

            {result && (
              <div
                className={`text-center p-4 rounded-lg border ${
                  result.result === "1/2-1/2"
                    ? "bg-yellow-900/30 border-yellow-700"
                    : "bg-slate-800 border-slate-700"
                }`}
              >
                <p className="text-white font-bold text-lg">
                  {result.result === "1/2-1/2"
                    ? "Draw"
                    : (result.result === "1-0" &&
                          gameData?.color === "white") ||
                        (result.result === "0-1" && gameData?.color === "black")
                      ? "You Win!"
                      : "You Lose"}
                </p>
                <p className="text-slate-400 text-sm capitalize">
                  {result.reason}
                </p>
              </div>
            )}

            <MoveHistory moves={moveHistory} />

            <div className="flex gap-2">
              {phase === "playing" ? (
                <>
                  <button
                    onClick={handleResign}
                    className="flex-1 py-2 px-3 bg-red-900/50 text-red-300 rounded-lg hover:bg-red-900/70 transition text-sm font-medium"
                  >
                    Resign
                  </button>
                  <button
                    onClick={handleDrawOffer}
                    className="flex-1 py-2 px-3 bg-slate-800 text-slate-300 rounded-lg hover:bg-slate-700 transition text-sm font-medium"
                  >
                    Offer Draw
                  </button>
                </>
              ) : (
                <button
                  onClick={handleNewGame}
                  className="flex-1 py-2 px-4 bg-emerald-600 text-white rounded-lg hover:bg-emerald-500 transition text-sm font-medium"
                >
                  New Game
                </button>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
