import { useState, useCallback, useEffect, useRef } from "react";
import { Chess } from "chess.js";
import { Lightbulb, Undo2, Info, Flag } from "lucide-react";
import ChessBoard from "../components/board/ChessBoard";
import MoveHistory from "../components/game/MoveHistory";
import GameInfo from "../components/game/GameInfo";
import EvalBar from "../components/game/EvalBar";
import SignInPrompt from "../components/auth/SignInPrompt";
import { useStockfish } from "../hooks/useStockfish";
import { useUserStore } from "../stores/userStore";

type Difficulty = "beginner" | "intermediate" | "advanced";

const DIFFICULTY_DEPTH: Record<Difficulty, number> = {
  beginner: 3,
  intermediate: 8,
  advanced: 15,
};

const DIFFICULTY_SKILL: Record<Difficulty, number> = {
  beginner: 1,
  intermediate: 10,
  advanced: 20,
};

const DIFFICULTY_LABELS: Record<Difficulty, { label: string; rating: string }> =
  {
    beginner: { label: "Beginner", rating: "~400-800" },
    intermediate: { label: "Intermediate", rating: "~800-1400" },
    advanced: { label: "Advanced", rating: "~1400-2000" },
  };

// Track if guest has played a game this session
let guestGamePlayed = false;

export default function PlayComputer() {
  const [game, setGame] = useState(new Chess());
  const [moveHistory, setMoveHistory] = useState<string[]>([]);
  const [lastMove, setLastMove] = useState<{ from: string; to: string } | null>(
    null,
  );
  const [playerColor, setPlayerColor] = useState<"white" | "black">("white");
  const [difficulty, setDifficulty] = useState<Difficulty>("intermediate");
  const [gameStatus, setGameStatus] = useState<
    "setup" | "playing" | "checkmate" | "draw" | "stalemate" | "resigned"
  >("setup");
  const [isThinking, setIsThinking] = useState(false);
  const { isReady, bestMove, evaluation, analyze } = useStockfish({
    skillLevel: DIFFICULTY_SKILL[difficulty],
    depth: DIFFICULTY_DEPTH[difficulty],
  });
  const gameRef = useRef(game);

  // Hint state
  const [hintMove, setHintMove] = useState<string | null>(null);
  const [hintExplanation, setHintExplanation] = useState<string | null>(null);
  const [hintSquaresHighlight, setHintSquaresHighlight] = useState<{
    from: string;
    to: string;
  } | null>(null);
  const [showHintInfo, setShowHintInfo] = useState<number | null>(null);
  const [hintMoves, setHintMoves] = useState<Record<number, string>>({}); // moveIndex -> explanation

  // Undo state
  const [fenHistory, setFenHistory] = useState<string[]>([]);

  const { isAuthenticated } = useUserStore();
  const [showSignInPrompt, setShowSignInPrompt] = useState(false);

  // Use a separate stockfish for hints (deeper analysis)
  const hintStockfish = useStockfish({ skillLevel: 20, depth: 18 });

  useEffect(() => {
    gameRef.current = game;
  }, [game]);

  // Handle computer's response
  useEffect(() => {
    if (!bestMove || !isThinking) return;
    const currentGame = gameRef.current;
    const from = bestMove.substring(0, 2);
    const to = bestMove.substring(2, 4);
    const promotion = bestMove.length > 4 ? bestMove[4] : undefined;
    try {
      const gameCopy = new Chess(currentGame.fen());
      const move = gameCopy.move({ from, to, promotion });
      if (move) {
        setGame(gameCopy);
        setMoveHistory((prev) => [...prev, move.san]);
        setFenHistory((prev) => [...prev, currentGame.fen()]);
        setLastMove({ from, to });
        setIsThinking(false);
        checkGameOver(gameCopy);
      }
    } catch {
      setIsThinking(false);
    }
  }, [bestMove]);

  // Handle hint response
  useEffect(() => {
    if (!hintStockfish.bestMove || !hintMove) return;
    const move = hintStockfish.bestMove;
    const from = move.substring(0, 2);
    const to = move.substring(2, 4);

    // Highlight the hint on the board
    setHintSquaresHighlight({ from, to });

    // Generate explanation based on the position
    const chess = new Chess(game.fen());
    try {
      const promotion = move.length > 4 ? move[4] : undefined;
      const m = chess.move({ from, to, promotion });
      if (m) {
        let explanation = `Best move: ${m.san}. `;
        if (m.captured)
          explanation += `Captures the ${m.captured === "q" ? "queen" : m.captured === "r" ? "rook" : m.captured === "b" ? "bishop" : m.captured === "n" ? "knight" : "pawn"}. `;
        if (chess.inCheck()) explanation += "Puts the king in check. ";
        if (m.san.includes("+"))
          explanation += "This move gains tempo by giving check. ";
        else if (m.san === "O-O" || m.san === "O-O-O")
          explanation +=
            "Castling improves king safety and connects the rooks. ";
        else
          explanation +=
            "This move improves piece activity and board control. ";
        setHintExplanation(explanation);
      }
    } catch {
      setHintExplanation(`Best move: ${from}${to}. Improves your position.`);
    }
    setHintMove(null);
  }, [hintStockfish.bestMove]);

  // Show sign-in prompt after game ends for guests
  useEffect(() => {
    if (
      !isAuthenticated &&
      gameStatus !== "setup" &&
      gameStatus !== "playing"
    ) {
      guestGamePlayed = true;
      const timer = setTimeout(() => setShowSignInPrompt(true), 1500);
      return () => clearTimeout(timer);
    }
  }, [gameStatus, isAuthenticated]);

  const checkGameOver = (g: Chess) => {
    if (g.isCheckmate()) setGameStatus("checkmate");
    else if (g.isDraw()) setGameStatus("draw");
    else if (g.isStalemate()) setGameStatus("stalemate");
  };

  const makeComputerMove = useCallback(
    (fen: string) => {
      if (!isReady) return;
      setIsThinking(true);
      analyze(fen);
    },
    [isReady, analyze],
  );

  const handleMove = useCallback(
    (from: string, to: string, promotion?: string) => {
      const gameCopy = new Chess(game.fen());
      try {
        const move = gameCopy.move({ from, to, promotion: promotion || "q" });
        if (!move) return false;

        setFenHistory((prev) => [...prev, game.fen()]);
        setGame(gameCopy);
        setMoveHistory((prev) => [...prev, move.san]);
        setLastMove({ from, to });

        // If this move matches the hint, mark it
        if (hintExplanation && hintStockfish.bestMove) {
          const hintFrom = hintStockfish.bestMove.substring(0, 2);
          const hintTo = hintStockfish.bestMove.substring(2, 4);
          if (from === hintFrom && to === hintTo) {
            setHintMoves((prev) => ({
              ...prev,
              [moveHistory.length]: hintExplanation,
            }));
          }
        }
        setHintExplanation(null);
        setHintSquaresHighlight(null);

        checkGameOver(gameCopy);
        if (gameCopy.isGameOver()) return true;

        setTimeout(() => makeComputerMove(gameCopy.fen()), 300);
        return true;
      } catch {
        return false;
      }
    },
    [
      game,
      makeComputerMove,
      hintExplanation,
      hintStockfish.bestMove,
      moveHistory.length,
    ],
  );

  const handleHint = () => {
    if (!isReady || isThinking || gameStatus !== "playing") return;
    setHintMove("requesting");
    hintStockfish.analyze(game.fen());
  };

  const handleUndo = () => {
    if (fenHistory.length < 2 || isThinking || gameStatus !== "playing") return;
    // Undo both player's move and computer's response
    const newFenHistory = fenHistory.slice(0, -2);
    const newMoveHistory = moveHistory.slice(0, -2);
    const prevFen =
      newFenHistory.length > 0
        ? fenHistory[fenHistory.length - 2]
        : "rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1";

    setGame(new Chess(prevFen));
    setFenHistory(newFenHistory);
    setMoveHistory(newMoveHistory);
    setLastMove(null);
    setHintExplanation(null);
    setHintSquaresHighlight(null);
  };

  const startGame = () => {
    // Guest already played one game? Require login
    if (!isAuthenticated && guestGamePlayed) {
      setShowSignInPrompt(true);
      return;
    }

    const newGame = new Chess();
    setGame(newGame);
    setMoveHistory([]);
    setFenHistory([]);
    setLastMove(null);
    setGameStatus("playing");
    setIsThinking(false);
    setHintExplanation(null);
    setHintMoves({});

    if (playerColor === "black") {
      setTimeout(() => makeComputerMove(newGame.fen()), 500);
    }
  };

  const handleResign = () => {
    setGameStatus("resigned");
  };

  const handleNewGame = () => {
    if (!isAuthenticated && guestGamePlayed) {
      setShowSignInPrompt(true);
      return;
    }
    setGameStatus("setup");
    setGame(new Chess());
    setMoveHistory([]);
    setFenHistory([]);
    setLastMove(null);
    setIsThinking(false);
    setHintExplanation(null);
    setHintMoves({});
  };

  const isPlayerTurn =
    gameStatus === "playing" &&
    ((playerColor === "white" && game.turn() === "w") ||
      (playerColor === "black" && game.turn() === "b"));

  // Setup screen
  if (gameStatus === "setup") {
    return (
      <div className="min-h-screen bg-slate-950 py-12">
        <div className="max-w-lg mx-auto px-4">
          <h1 className="text-3xl font-bold text-white text-center mb-8">
            Play vs Computer
          </h1>

          <div className="bg-slate-900 border border-slate-700 rounded-xl p-6 space-y-6">
            <div>
              <label className="block text-sm font-medium text-slate-300 mb-3">
                Play as
              </label>
              <div className="flex gap-3">
                {(["white", "black"] as const).map((color) => (
                  <button
                    key={color}
                    onClick={() => setPlayerColor(color)}
                    className={`flex-1 py-3 px-4 rounded-lg font-medium transition ${
                      playerColor === color
                        ? "bg-emerald-600 text-white"
                        : "bg-slate-800 text-slate-300 hover:bg-slate-700"
                    }`}
                  >
                    <div
                      className={`w-6 h-6 rounded-full mx-auto mb-1 ${color === "white" ? "bg-white" : "bg-slate-900 border border-slate-500"}`}
                    />
                    {color.charAt(0).toUpperCase() + color.slice(1)}
                  </button>
                ))}
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-slate-300 mb-3">
                Difficulty
              </label>
              <div className="space-y-2">
                {(Object.keys(DIFFICULTY_DEPTH) as Difficulty[]).map((d) => (
                  <button
                    key={d}
                    onClick={() => setDifficulty(d)}
                    className={`w-full text-left py-3 px-4 rounded-lg transition flex justify-between items-center ${
                      difficulty === d
                        ? "bg-emerald-600 text-white"
                        : "bg-slate-800 text-slate-300 hover:bg-slate-700"
                    }`}
                  >
                    <span className="font-medium">
                      {DIFFICULTY_LABELS[d].label}
                    </span>
                    <span
                      className={`text-sm ${difficulty === d ? "text-emerald-200" : "text-slate-500"}`}
                    >
                      {DIFFICULTY_LABELS[d].rating}
                    </span>
                  </button>
                ))}
              </div>
            </div>

            <button
              onClick={startGame}
              disabled={!isReady}
              className={`w-full py-3 rounded-lg font-semibold text-lg transition ${
                isReady
                  ? "bg-emerald-600 hover:bg-emerald-500 text-white"
                  : "bg-slate-700 text-slate-400 cursor-not-allowed"
              }`}
            >
              {isReady ? "Start Game" : "Loading Engine..."}
            </button>
          </div>
        </div>

        <SignInPrompt
          isOpen={showSignInPrompt}
          onClose={() => setShowSignInPrompt(false)}
          title="Want to play more?"
          message="Sign in to play unlimited games, track your rating, and get detailed post-game analysis."
        />
      </div>
    );
  }

  // Game screen
  return (
    <div className="h-[calc(100vh-64px)] bg-slate-950 overflow-hidden">
      <div className="max-w-6xl mx-auto px-4 py-1 h-full">
        <div className="flex flex-col lg:flex-row gap-4 items-start justify-center h-full">
          {/* Eval bar + Board */}
          <div className="flex gap-2 items-stretch">
            <EvalBar evaluation={evaluation} />
            <div>
              <ChessBoard
                game={game}
                onMove={handleMove}
                boardOrientation={playerColor}
                disabled={!isPlayerTurn}
                lastMove={lastMove}
                hintSquares={hintSquaresHighlight}
              />
              {isThinking && (
                <div className="mt-2 text-center">
                  <span className="text-emerald-400 text-sm animate-pulse">
                    Computer is thinking...
                  </span>
                </div>
              )}
            </div>
          </div>

          {/* Side panel */}
          <div className="w-full lg:w-72 space-y-3">
            <GameInfo
              whitePlayer={
                playerColor === "white"
                  ? { name: "You" }
                  : { name: "Computer", isComputer: true }
              }
              blackPlayer={
                playerColor === "black"
                  ? { name: "You" }
                  : { name: "Computer", isComputer: true }
              }
              turn={game.turn()}
              status={gameStatus === "playing" ? "playing" : gameStatus}
            />

            {/* Hint display */}
            {hintExplanation && (
              <div className="bg-amber-900/20 border border-amber-700 rounded-lg p-3">
                <div className="flex items-center gap-2 mb-1">
                  <Lightbulb className="w-4 h-4 text-amber-400" />
                  <span className="text-amber-400 text-sm font-medium">
                    Hint
                  </span>
                </div>
                <p className="text-slate-300 text-sm">{hintExplanation}</p>
              </div>
            )}

            {/* Move history with hint indicators */}
            <MoveHistory
              moves={moveHistory.map((move, i) =>
                hintMoves[i] ? `${move} *` : move,
              )}
              currentMoveIndex={moveHistory.length - 1}
              onMoveClick={(i) => {
                if (hintMoves[i])
                  setShowHintInfo(showHintInfo === i ? null : i);
              }}
            />

            {/* Hint info tooltip for hinted moves */}
            {showHintInfo !== null && hintMoves[showHintInfo] && (
              <div className="bg-slate-800 border border-slate-700 rounded-lg p-3">
                <div className="flex items-center gap-2 mb-1">
                  <Info className="w-4 h-4 text-blue-400" />
                  <span className="text-blue-400 text-sm font-medium">
                    Move insight
                  </span>
                </div>
                <p className="text-slate-300 text-sm">
                  {hintMoves[showHintInfo]}
                </p>
              </div>
            )}

            {/* Game controls */}
            <div className="flex gap-2">
              {gameStatus === "playing" ? (
                <>
                  <button
                    onClick={handleHint}
                    disabled={!isPlayerTurn || isThinking}
                    className="flex items-center gap-1 py-2 px-3 bg-amber-900/30 text-amber-400 rounded-lg hover:bg-amber-900/50 transition text-sm font-medium disabled:opacity-40 disabled:cursor-not-allowed"
                    title="Get a hint"
                  >
                    <Lightbulb className="w-4 h-4" />
                    Hint
                  </button>
                  <button
                    onClick={handleUndo}
                    disabled={fenHistory.length < 2 || isThinking}
                    className="flex items-center gap-1 py-2 px-3 bg-slate-800 text-slate-300 rounded-lg hover:bg-slate-700 transition text-sm font-medium disabled:opacity-40 disabled:cursor-not-allowed"
                    title="Undo last move"
                  >
                    <Undo2 className="w-4 h-4" />
                    Undo
                  </button>
                  <button
                    onClick={handleResign}
                    className="flex items-center gap-1 py-2 px-3 bg-red-900/50 text-red-300 rounded-lg hover:bg-red-900/70 transition text-sm font-medium"
                  >
                    <Flag className="w-4 h-4" />
                    Resign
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

      <SignInPrompt
        isOpen={showSignInPrompt}
        onClose={() => setShowSignInPrompt(false)}
        title="Great game!"
        message="Sign in to get detailed analysis of your games, track your rating, and save your progress."
      />
    </div>
  );
}
