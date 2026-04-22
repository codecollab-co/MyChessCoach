import { useState, useEffect, useCallback } from "react";
import { useParams, useNavigate } from "react-router";
import { Chess } from "chess.js";
import ChessBoard from "../components/board/ChessBoard";
import MoveHistory from "../components/game/MoveHistory";
import EvalBar from "../components/game/EvalBar";
import GameInfo from "../components/game/GameInfo";
import SignInPrompt from "../components/auth/SignInPrompt";
import { useStockfish } from "../hooks/useStockfish";
import { useTrainingStore } from "../stores/trainingStore";
import { useUserStore } from "../stores/userStore";
import api from "../services/api";
import {
  BookOpen,
  Crosshair,
  Crown,
  Swords,
  type LucideIcon,
} from "lucide-react";
import type { Technique, TechniqueCategory } from "../types";

const SAMPLE_POSITIONS: Record<string, string> = {
  "1": "rnbqkb1r/ppp1pppp/5n2/3P4/3P4/8/PP2PPPP/RNBQKBNR b KQkq - 0 3",
  "2": "rnbqkbnr/pp1ppppp/8/2p5/4P3/5N2/PPPP1PPP/RNBQKB1R b KQkq - 1 2",
  "3": "r1bqkbnr/pppp1ppp/2n5/4p3/2B1P3/5N2/PPPP1PPP/RNBQK2R b KQkq - 3 3",
  "7": "r1bqkb1r/pppp1ppp/2n2n2/4p2Q/2B1P3/8/PPPP1PPP/RNB1K1NR w KQkq - 4 4",
  "8": "r1bqkbnr/pppppppp/2n5/1B6/4P3/8/PPPP1PPP/RNBQK1NR b KQkq - 3 3",
};

const PLACEHOLDER_TECHNIQUES: Record<string, Technique> = {
  "1": {
    id: "1",
    name: "Queen's Gambit",
    category: "opening",
    difficulty: 2,
    description: "A chess opening that starts with 1.d4 d5 2.c4.",
    ecoCodes: ["D06"],
  },
  "2": {
    id: "2",
    name: "Sicilian Defense",
    category: "opening",
    difficulty: 3,
    description: "The most popular response to 1.e4.",
    ecoCodes: ["B20"],
  },
  "3": {
    id: "3",
    name: "Italian Game",
    category: "opening",
    difficulty: 1,
    description: "A classical opening with 1.e4 e5 2.Nf3 Nc6 3.Bc4.",
    ecoCodes: ["C50"],
  },
  "7": {
    id: "7",
    name: "Fork",
    category: "tactical",
    difficulty: 1,
    description:
      "A tactic where a single piece attacks two or more enemy pieces.",
    ecoCodes: [],
  },
  "8": {
    id: "8",
    name: "Pin",
    category: "tactical",
    difficulty: 2,
    description:
      "A piece is immobilized because moving it exposes a more valuable piece.",
    ecoCodes: [],
  },
};

const LESSON_CONTENT: Record<
  string,
  { steps: { fen: string; text: string }[] }
> = {
  "1": {
    steps: [
      {
        fen: "rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1",
        text: "The Queen's Gambit begins with 1.d4. White aims to control the center with pawns.",
      },
      {
        fen: "rnbqkbnr/pppppppp/8/8/3P4/8/PPP1PPPP/RNBQKBNR b KQkq - 0 1",
        text: "Black responds with 1...d5, also claiming the center.",
      },
      {
        fen: "rnbqkbnr/ppp1pppp/8/3p4/2PP4/8/PP2PPPP/RNBQKBNR b KQkq - 0 2",
        text: "White plays 2.c4 — the Queen's Gambit! White offers the c4 pawn to lure Black's d5 pawn away from the center.",
      },
      {
        fen: "rnbqkbnr/ppp1pppp/8/3p4/2PP4/8/PP2PPPP/RNBQKBNR b KQkq - 0 2",
        text: "Black can accept (2...dxc4) or decline (2...e6 or 2...c6). The Queen's Gambit Declined with 2...e6 is the most popular.",
      },
    ],
  },
  "7": {
    steps: [
      {
        fen: "8/8/8/8/3N4/8/8/8 w - - 0 1",
        text: "A fork is when one piece attacks two or more enemy pieces at the same time. Knights are the most common forking piece.",
      },
      {
        fen: "r1bqkb1r/pppp1ppp/2n2n2/4p2Q/2B1P3/8/PPPP1PPP/RNB1K1NR w KQkq - 4 4",
        text: "Here White's queen on h5 attacks both f7 and e5. This is a classic queen fork.",
      },
      {
        fen: "r1bqkb1r/pppp1ppp/2n2n2/4p2Q/2B1P3/8/PPPP1PPP/RNB1K1NR w KQkq - 4 4",
        text: "Black must deal with the f7 threat and can't save both targets. Look for fork opportunities when pieces are undefended!",
      },
    ],
  },
};

const CATEGORY_CONFIG: Record<
  TechniqueCategory,
  { label: string; Icon: LucideIcon }
> = {
  opening: { label: "Opening", Icon: BookOpen },
  midgame: { label: "Midgame", Icon: Crosshair },
  endgame: { label: "Endgame", Icon: Crown },
  tactical: { label: "Tactic", Icon: Swords },
};

export default function TechniqueDetail() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { currentTechnique, setCurrentTechnique } = useTrainingStore();
  const [tab, setTab] = useState<"lesson" | "practice">("lesson");
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    async function fetchTechnique() {
      if (!id) return;
      try {
        const { data } = await api.get(`/training/techniques/${id}`);
        setCurrentTechnique(data);
      } catch {
        if (PLACEHOLDER_TECHNIQUES[id])
          setCurrentTechnique(PLACEHOLDER_TECHNIQUES[id]);
      } finally {
        setIsLoading(false);
      }
    }
    fetchTechnique();
    return () => setCurrentTechnique(null);
  }, [id, setCurrentTechnique]);

  if (isLoading) {
    return (
      <div className="min-h-screen bg-slate-950 flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-emerald-400" />
      </div>
    );
  }

  if (!currentTechnique) {
    return (
      <div className="min-h-screen bg-slate-950 flex items-center justify-center">
        <div className="text-center">
          <p className="text-slate-400 text-lg mb-4">Technique not found</p>
          <button
            onClick={() => navigate("/training")}
            className="text-emerald-400 hover:underline"
          >
            Back to Training
          </button>
        </div>
      </div>
    );
  }

  const config = CATEGORY_CONFIG[currentTechnique.category];

  return (
    <div className="min-h-screen bg-slate-950 py-8">
      <div className="max-w-6xl mx-auto px-4">
        <button
          onClick={() => navigate("/training")}
          className="text-slate-400 hover:text-white text-sm mb-3 block"
        >
          ← Back to Training
        </button>
        <div className="flex items-center gap-3 mb-2">
          <config.Icon className="w-7 h-7 text-emerald-400" />
          <h1 className="text-3xl font-bold text-white">
            {currentTechnique.name}
          </h1>
          <span className="bg-slate-800 text-slate-400 text-xs px-2 py-1 rounded">
            {config.label}
          </span>
        </div>
        <p className="text-slate-400 mb-6">{currentTechnique.description}</p>

        <div className="flex gap-1 bg-slate-800 rounded-lg p-1 mb-6 w-fit">
          <button
            onClick={() => setTab("lesson")}
            className={`px-6 py-2 rounded-md text-sm font-medium transition ${tab === "lesson" ? "bg-emerald-600 text-white" : "text-slate-400 hover:text-white"}`}
          >
            Lesson
          </button>
          <button
            onClick={() => setTab("practice")}
            className={`px-6 py-2 rounded-md text-sm font-medium transition ${tab === "practice" ? "bg-emerald-600 text-white" : "text-slate-400 hover:text-white"}`}
          >
            Practice
          </button>
        </div>

        {tab === "lesson" ? (
          <LessonView
            technique={currentTechnique}
            onStartPractice={() => setTab("practice")}
          />
        ) : (
          <PracticeView technique={currentTechnique} />
        )}
      </div>
    </div>
  );
}

function LessonView({
  technique,
  onStartPractice,
}: {
  technique: Technique;
  onStartPractice: () => void;
}) {
  const [stepIndex, setStepIndex] = useState(0);

  // Use lesson content from DB, fallback to hardcoded, fallback to null
  const dbLesson = technique.lessonContent;
  const hardcodedLesson = LESSON_CONTENT[technique.id];
  const sections: any[] | undefined =
    dbLesson?.sections || hardcodedLesson?.steps;

  if (!sections || sections.length === 0) {
    return (
      <div className="text-center py-12">
        <p className="text-slate-400 mb-4">Lesson content coming soon!</p>
        <button
          onClick={onStartPractice}
          className="bg-emerald-600 hover:bg-emerald-500 text-white px-6 py-2 rounded-lg transition"
        >
          Skip to Practice
        </button>
      </div>
    );
  }

  const step = sections[stepIndex];
  const tempGame = new Chess(
    step.fen || "rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1",
  );

  return (
    <div className="flex flex-col lg:flex-row gap-6 items-start justify-center">
      <ChessBoard game={tempGame} onMove={() => false} disabled={true} />
      <div className="w-full lg:w-80 space-y-4">
        <div className="bg-slate-800 rounded-lg border border-slate-700 p-4">
          <div className="flex items-center justify-between mb-3">
            <span className="text-slate-400 text-sm">
              Step {stepIndex + 1} of {sections.length}
            </span>
            <div className="flex gap-1">
              {sections.map((_: any, i: number) => (
                <div
                  key={i}
                  className={`w-2 h-2 rounded-full ${i <= stepIndex ? "bg-emerald-400" : "bg-slate-600"}`}
                />
              ))}
            </div>
          </div>
          {step.title && (
            <h4 className="text-emerald-400 font-medium text-sm">
              {step.title}
            </h4>
          )}
          <p className="text-white text-sm leading-relaxed">{step.text}</p>
        </div>
        <div className="flex gap-2">
          <button
            onClick={() => setStepIndex(Math.max(0, stepIndex - 1))}
            disabled={stepIndex === 0}
            className="flex-1 py-2 px-4 bg-slate-800 text-slate-300 rounded-lg hover:bg-slate-700 transition text-sm font-medium disabled:opacity-50 disabled:cursor-not-allowed"
          >
            Previous
          </button>
          {stepIndex < sections.length - 1 ? (
            <button
              onClick={() => setStepIndex(stepIndex + 1)}
              className="flex-1 py-2 px-4 bg-emerald-600 text-white rounded-lg hover:bg-emerald-500 transition text-sm font-medium"
            >
              Next
            </button>
          ) : (
            <button
              onClick={onStartPractice}
              className="flex-1 py-2 px-4 bg-emerald-600 text-white rounded-lg hover:bg-emerald-500 transition text-sm font-medium"
            >
              Start Practice
            </button>
          )}
        </div>
      </div>
    </div>
  );
}

function PracticeView({ technique }: { technique: Technique }) {
  const { isAuthenticated } = useUserStore();
  const [showSignInPrompt, setShowSignInPrompt] = useState(false);
  // Use positions from DB first, then fallback to hardcoded, then default
  const dbPositions = technique.positions;
  const startingFen =
    dbPositions?.[0]?.fen ||
    SAMPLE_POSITIONS[technique.id] ||
    "rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1";
  const [game, setGame] = useState(new Chess(startingFen));
  const [moveHistory, setMoveHistory] = useState<string[]>([]);
  const [lastMove, setLastMove] = useState<{ from: string; to: string } | null>(
    null,
  );
  const [gameStatus, setGameStatus] = useState<
    "playing" | "checkmate" | "draw" | "stalemate" | "resigned"
  >("playing");
  const [isThinking, setIsThinking] = useState(false);
  const { bestMove, evaluation, analyze } = useStockfish({
    skillLevel: 5,
    depth: 8,
  });

  // Prompt sign-in after practice game ends for guests
  useEffect(() => {
    if (!isAuthenticated && gameStatus !== "playing") {
      const timer = setTimeout(() => setShowSignInPrompt(true), 1500);
      return () => clearTimeout(timer);
    }
  }, [gameStatus, isAuthenticated]);
  const playerColor: "white" | "black" =
    new Chess(startingFen).turn() === "w" ? "white" : "black";

  useEffect(() => {
    if (!bestMove || !isThinking) return;
    const from = bestMove.substring(0, 2);
    const to = bestMove.substring(2, 4);
    const promotion = bestMove.length > 4 ? bestMove[4] : undefined;
    try {
      const gameCopy = new Chess(game.fen());
      const move = gameCopy.move({ from, to, promotion });
      if (move) {
        setGame(gameCopy);
        setMoveHistory((prev) => [...prev, move.san]);
        setLastMove({ from, to });
        setIsThinking(false);
        if (gameCopy.isCheckmate()) setGameStatus("checkmate");
        else if (gameCopy.isDraw()) setGameStatus("draw");
        else if (gameCopy.isStalemate()) setGameStatus("stalemate");
      }
    } catch {
      setIsThinking(false);
    }
  }, [bestMove]);

  const handleMove = useCallback(
    (from: string, to: string, promotion?: string) => {
      const gameCopy = new Chess(game.fen());
      try {
        const move = gameCopy.move({ from, to, promotion: promotion || "q" });
        if (!move) return false;
        setGame(gameCopy);
        setMoveHistory((prev) => [...prev, move.san]);
        setLastMove({ from, to });
        if (gameCopy.isGameOver()) {
          if (gameCopy.isCheckmate()) setGameStatus("checkmate");
          else if (gameCopy.isDraw()) setGameStatus("draw");
          else if (gameCopy.isStalemate()) setGameStatus("stalemate");
          return true;
        }
        setIsThinking(true);
        setTimeout(() => analyze(gameCopy.fen()), 300);
        return true;
      } catch {
        return false;
      }
    },
    [game, analyze],
  );

  const handleNewPractice = () => {
    setGame(new Chess(startingFen));
    setMoveHistory([]);
    setLastMove(null);
    setGameStatus("playing");
    setIsThinking(false);
  };

  const isPlayerTurn =
    gameStatus === "playing" &&
    ((playerColor === "white" && game.turn() === "w") ||
      (playerColor === "black" && game.turn() === "b"));

  return (
    <div className="flex flex-col lg:flex-row gap-6 items-start justify-center">
      <div className="flex gap-2">
        <EvalBar evaluation={evaluation} />
        <div>
          <ChessBoard
            game={game}
            onMove={handleMove}
            boardOrientation={playerColor}
            disabled={!isPlayerTurn}
            lastMove={lastMove}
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
      <div className="w-full lg:w-72 space-y-4">
        <div className="bg-slate-800 rounded-lg border border-slate-700 p-4">
          <h3 className="text-white font-medium mb-1">
            Practice: {technique.name}
          </h3>
          <p className="text-slate-400 text-sm">
            Apply the technique in this position.
          </p>
        </div>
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
          status={gameStatus}
        />
        <MoveHistory moves={moveHistory} />
        <div className="flex gap-2">
          {gameStatus === "playing" ? (
            <button
              onClick={() => setGameStatus("resigned")}
              className="flex-1 py-2 px-4 bg-red-900/50 text-red-300 rounded-lg hover:bg-red-900/70 transition text-sm font-medium"
            >
              Resign
            </button>
          ) : (
            <button
              onClick={handleNewPractice}
              className="flex-1 py-2 px-4 bg-emerald-600 text-white rounded-lg hover:bg-emerald-500 transition text-sm font-medium"
            >
              Practice Again
            </button>
          )}
        </div>
      </div>

      <SignInPrompt
        isOpen={showSignInPrompt}
        onClose={() => setShowSignInPrompt(false)}
        title="Want to master this technique?"
        message="Sign in to unlock all difficulty levels, track your progress, and get personalized training recommendations."
      />
    </div>
  );
}
