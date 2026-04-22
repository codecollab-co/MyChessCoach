import { useState, useEffect, useCallback } from "react";
import { Chess } from "chess.js";
import { Target } from "lucide-react";
import ChessBoard from "../components/board/ChessBoard";
import SignInPrompt from "../components/auth/SignInPrompt";
import { useUserStore } from "../stores/userStore";
import { useTrainingStore } from "../stores/trainingStore";
import api from "../services/api";
import type { PracticeItem } from "../types";

const SAMPLE_PUZZLES: PracticeItem[] = [
  {
    id: "p1",
    puzzleData: {
      fen: "r2qkb1r/ppp2ppp/2n1bn2/3pp3/2B1P3/3P1N2/PPP2PPP/RNBQK2R w KQkq - 0 5",
      solution: ["Bxf7+"],
      theme: "sacrifice",
    },
    status: "pending",
    createdAt: new Date().toISOString(),
  },
  {
    id: "p2",
    puzzleData: {
      fen: "6k1/5ppp/8/8/8/8/5PPP/4R1K1 w - - 0 1",
      solution: ["Re8#"],
      theme: "back-rank mate",
    },
    status: "pending",
    createdAt: new Date().toISOString(),
  },
  {
    id: "p3",
    puzzleData: {
      fen: "r1b1kb1r/pppp1ppp/2n2n2/4p2q/2B1P3/5N2/PPPP1PPP/RNBQK2R w KQkq - 0 4",
      solution: ["Nxe5"],
      theme: "fork",
    },
    status: "pending",
    createdAt: new Date().toISOString(),
  },
];

export default function PracticeQueue() {
  const { practiceQueue, setPracticeQueue, removeFromPracticeQueue } =
    useTrainingStore();
  const [selectedPuzzle, setSelectedPuzzle] = useState<PracticeItem | null>(
    null,
  );
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    async function fetchQueue() {
      try {
        const { data } = await api.get("/puzzles/queue");
        setPracticeQueue(data);
      } catch {
        setPracticeQueue(SAMPLE_PUZZLES);
      } finally {
        setIsLoading(false);
      }
    }
    fetchQueue();
  }, [setPracticeQueue]);

  const handleDismiss = async (id: string) => {
    try {
      await api.post(`/puzzles/${id}/status`, { status: "dismissed" });
    } catch {
      /* continue */
    }
    removeFromPracticeQueue(id);
    if (selectedPuzzle?.id === id) setSelectedPuzzle(null);
  };

  const handleComplete = async (id: string) => {
    try {
      await api.post(`/puzzles/${id}/status`, { status: "completed" });
    } catch {
      /* continue */
    }
    removeFromPracticeQueue(id);
    if (selectedPuzzle?.id === id) setSelectedPuzzle(null);
  };

  const pending = practiceQueue.filter((p) => p.status === "pending");

  if (isLoading) {
    return (
      <div className="min-h-screen bg-slate-950 flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-emerald-400" />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-950 py-8">
      <div className="max-w-6xl mx-auto px-4">
        <div className="flex items-center justify-between mb-8">
          <div>
            <h1 className="text-3xl font-bold text-white mb-1">
              Practice Queue
            </h1>
            <p className="text-slate-400">
              {pending.length > 0
                ? `${pending.length} puzzle${pending.length > 1 ? "s" : ""} waiting for you`
                : "Your queue is empty. Play some training games to get puzzle suggestions!"}
            </p>
          </div>
          {pending.length > 0 && (
            <div className="bg-emerald-900/30 border border-emerald-700 px-4 py-2 rounded-lg">
              <span className="text-emerald-400 font-bold text-lg">
                {pending.length}
              </span>
              <span className="text-emerald-400/70 text-sm ml-1">pending</span>
            </div>
          )}
        </div>

        <div className="flex flex-col lg:flex-row gap-6">
          <div className="w-full lg:w-80 space-y-3">
            {pending.length === 0 ? (
              <div className="bg-slate-900 border border-slate-700 rounded-xl p-8 text-center">
                <Target className="w-10 h-10 text-slate-600 mx-auto mb-4" />
                <p className="text-slate-400">No puzzles in queue</p>
              </div>
            ) : (
              pending.map((puzzle) => (
                <button
                  key={puzzle.id}
                  onClick={() => setSelectedPuzzle(puzzle)}
                  className={`w-full text-left bg-slate-900 border rounded-xl p-4 transition ${
                    selectedPuzzle?.id === puzzle.id
                      ? "border-emerald-500 bg-emerald-900/10"
                      : "border-slate-700 hover:border-slate-600"
                  }`}
                >
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-white font-medium capitalize">
                      {puzzle.puzzleData.theme}
                    </span>
                    <span className="text-xs text-slate-500">
                      {new Date(puzzle.createdAt).toLocaleDateString()}
                    </span>
                  </div>
                  <p className="text-slate-400 text-sm">Tap to practice</p>
                </button>
              ))
            )}
          </div>

          {selectedPuzzle && (
            <PuzzleSolver
              puzzle={selectedPuzzle}
              onComplete={() => handleComplete(selectedPuzzle.id)}
              onDismiss={() => handleDismiss(selectedPuzzle.id)}
            />
          )}
        </div>
      </div>
    </div>
  );
}

function PuzzleSolver({
  puzzle,
  onComplete,
  onDismiss,
}: {
  puzzle: PracticeItem;
  onComplete: () => void;
  onDismiss: () => void;
}) {
  const [game, setGame] = useState(new Chess(puzzle.puzzleData.fen));
  const [moveIndex, setMoveIndex] = useState(0);
  const [status, setStatus] = useState<"solving" | "correct" | "incorrect">(
    "solving",
  );
  const [lastMove, setLastMove] = useState<{ from: string; to: string } | null>(
    null,
  );

  useEffect(() => {
    setGame(new Chess(puzzle.puzzleData.fen));
    setMoveIndex(0);
    setStatus("solving");
    setLastMove(null);
  }, [puzzle]);

  const handleMove = useCallback(
    (from: string, to: string) => {
      const gameCopy = new Chess(game.fen());
      try {
        const move = gameCopy.move({ from, to, promotion: "q" });
        if (!move) return false;
        const expectedMove = puzzle.puzzleData.solution[moveIndex];
        if (move.san === expectedMove) {
          setGame(gameCopy);
          setLastMove({ from, to });
          if (moveIndex + 1 >= puzzle.puzzleData.solution.length) {
            setStatus("correct");
          } else {
            setMoveIndex(moveIndex + 1);
          }
          return true;
        } else {
          setStatus("incorrect");
          return false;
        }
      } catch {
        return false;
      }
    },
    [game, moveIndex, puzzle],
  );

  const { isAuthenticated } = useUserStore();
  const [showSignInPrompt, setShowSignInPrompt] = useState(false);

  useEffect(() => {
    if (!isAuthenticated && status === "correct") {
      const timer = setTimeout(() => setShowSignInPrompt(true), 1000);
      return () => clearTimeout(timer);
    }
  }, [status, isAuthenticated]);

  const handleRetry = () => {
    setGame(new Chess(puzzle.puzzleData.fen));
    setMoveIndex(0);
    setStatus("solving");
    setLastMove(null);
  };

  return (
    <div className="flex flex-col lg:flex-row gap-6 items-start">
      <ChessBoard
        game={game}
        onMove={handleMove}
        disabled={status !== "solving"}
        lastMove={lastMove}
      />
      <div className="w-full lg:w-64 space-y-4">
        <div className="bg-slate-800 rounded-lg border border-slate-700 p-4">
          <h3 className="text-white font-medium mb-1 capitalize">
            {puzzle.puzzleData.theme}
          </h3>
          <p className="text-slate-400 text-sm">
            Find the best move{puzzle.puzzleData.solution.length > 1 ? "s" : ""}
            !
          </p>
        </div>
        {status === "correct" && (
          <div className="bg-emerald-900/30 border border-emerald-700 rounded-lg p-4 text-center">
            <p className="text-emerald-400 font-medium mb-3">Correct!</p>
            <button
              onClick={onComplete}
              className="w-full py-2 bg-emerald-600 text-white rounded-lg hover:bg-emerald-500 transition text-sm font-medium"
            >
              Complete & Next
            </button>
          </div>
        )}
        {status === "incorrect" && (
          <div className="bg-red-900/30 border border-red-700 rounded-lg p-4 text-center">
            <p className="text-red-400 font-medium mb-1">Not quite!</p>
            <p className="text-slate-400 text-sm mb-3">
              The correct move was: {puzzle.puzzleData.solution[moveIndex]}
            </p>
            <button
              onClick={handleRetry}
              className="w-full py-2 bg-slate-700 text-white rounded-lg hover:bg-slate-600 transition text-sm font-medium"
            >
              Try Again
            </button>
          </div>
        )}
        <button
          onClick={onDismiss}
          className="w-full py-2 text-slate-500 hover:text-slate-300 text-sm transition"
        >
          Dismiss puzzle
        </button>
      </div>

      <SignInPrompt
        isOpen={showSignInPrompt}
        onClose={() => setShowSignInPrompt(false)}
        title="Nice solve!"
        message="Sign in to save your progress, build a practice queue from your games, and track your improvement."
      />
    </div>
  );
}
