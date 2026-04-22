import { useState, useEffect, useMemo } from "react";
import { useParams, useNavigate } from "react-router";
import { Chess } from "chess.js";
import ChessBoard from "../components/board/ChessBoard";
import MoveHistory from "../components/game/MoveHistory";
import EvalBar from "../components/game/EvalBar";
import AccuracyGraph from "../components/analysis/AccuracyGraph";
import KeyMomentCard from "../components/analysis/KeyMomentCard";
import api from "../services/api";
import type { GameAnalysis } from "../types";

export default function GameReplay() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const [pgn, setPgn] = useState<string | null>(null);
  const [currentMoveIndex, setCurrentMoveIndex] = useState(-1);
  const [analysis, setAnalysis] = useState<GameAnalysis | null>(null);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [isLoading, setIsLoading] = useState(true);

  const samplePgn =
    "1. e4 e5 2. Nf3 Nc6 3. Bb5 a6 4. Ba4 Nf6 5. O-O Be7 6. Re1 b5 7. Bb3 d6 8. c3 O-O";

  useEffect(() => {
    async function fetchData() {
      try {
        const { data } = await api.get(`/games/${id}`);
        setPgn(data.pgn || samplePgn);
      } catch {
        setPgn(samplePgn);
      }

      // Try to fetch existing analysis
      try {
        const { data } = await api.get(`/analysis/${id}`);
        if (data) setAnalysis(data);
      } catch {
        // No analysis yet
      }

      setIsLoading(false);
    }
    fetchData();
  }, [id]);

  const moves = useMemo(() => {
    if (!pgn) return [] as string[];
    const fullGame = new Chess();
    fullGame.loadPgn(pgn);
    return fullGame.history();
  }, [pgn]);

  const verboseMoves = useMemo(() => {
    if (!pgn) return [];
    const fullGame = new Chess();
    fullGame.loadPgn(pgn);
    return fullGame.history({ verbose: true });
  }, [pgn]);

  const currentGame = useMemo(() => {
    const g = new Chess();
    for (let i = 0; i <= currentMoveIndex && i < verboseMoves.length; i++) {
      g.move(verboseMoves[i].san);
    }
    return g;
  }, [verboseMoves, currentMoveIndex]);

  const lastMove = useMemo(() => {
    if (currentMoveIndex < 0 || currentMoveIndex >= verboseMoves.length)
      return null;
    return {
      from: verboseMoves[currentMoveIndex].from,
      to: verboseMoves[currentMoveIndex].to,
    };
  }, [verboseMoves, currentMoveIndex]);

  const currentEval = useMemo(() => {
    if (!analysis?.moveAnalysis || currentMoveIndex < 0) return null;
    return analysis.moveAnalysis[currentMoveIndex]?.evaluation ?? null;
  }, [analysis, currentMoveIndex]);

  const handleAnalyze = async () => {
    if (!id) return;
    setIsAnalyzing(true);
    try {
      await api.post(`/analysis/${id}`);
      // Poll for result
      const poll = setInterval(async () => {
        try {
          const { data } = await api.get(`/analysis/${id}`);
          if (data) {
            setAnalysis(data);
            setIsAnalyzing(false);
            clearInterval(poll);
          }
        } catch {
          /* keep polling */
        }
      }, 3000);
      // Stop polling after 2 minutes
      setTimeout(() => {
        clearInterval(poll);
        setIsAnalyzing(false);
      }, 120000);
    } catch {
      setIsAnalyzing(false);
    }
  };

  if (isLoading) {
    return (
      <div className="min-h-screen bg-slate-950 flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-emerald-400" />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-950 py-8">
      <div className="max-w-7xl mx-auto px-4">
        <button
          onClick={() => navigate(-1)}
          className="text-slate-400 hover:text-white text-sm mb-6 block"
        >
          ← Back
        </button>
        <h1 className="text-2xl font-bold text-white mb-6">Game Replay</h1>

        {/* Accuracy summary */}
        {analysis && (
          <div className="flex gap-4 mb-6">
            <div className="bg-slate-800 border border-slate-700 rounded-lg px-4 py-2 flex items-center gap-2">
              <div className="w-3 h-3 rounded-full bg-white" />
              <span className="text-slate-400 text-sm">White:</span>
              <span className="text-white font-bold">
                {analysis.accuracyWhite?.toFixed(1)}%
              </span>
            </div>
            <div className="bg-slate-800 border border-slate-700 rounded-lg px-4 py-2 flex items-center gap-2">
              <div className="w-3 h-3 rounded-full bg-slate-900 border border-slate-600" />
              <span className="text-slate-400 text-sm">Black:</span>
              <span className="text-white font-bold">
                {analysis.accuracyBlack?.toFixed(1)}%
              </span>
            </div>
          </div>
        )}

        <div className="flex flex-col lg:flex-row gap-6 items-start">
          {/* Board + graph */}
          <div className="space-y-4">
            <div className="flex gap-2">
              <EvalBar evaluation={currentEval} />
              <ChessBoard
                game={currentGame}
                onMove={() => false}
                disabled={true}
                lastMove={lastMove}
              />
            </div>

            {/* Accuracy graph */}
            {analysis?.moveAnalysis && (
              <AccuracyGraph
                moveAnalysis={analysis.moveAnalysis}
                currentMoveIndex={currentMoveIndex}
                onMoveClick={setCurrentMoveIndex}
              />
            )}

            {/* Replay controls */}
            <div className="flex items-center justify-center gap-2">
              <button
                onClick={() => setCurrentMoveIndex(-1)}
                className="p-2 bg-slate-800 text-slate-300 rounded-lg hover:bg-slate-700 transition"
              >
                ⏮
              </button>
              <button
                onClick={() =>
                  setCurrentMoveIndex(Math.max(-1, currentMoveIndex - 1))
                }
                disabled={currentMoveIndex <= -1}
                className="p-2 bg-slate-800 text-slate-300 rounded-lg hover:bg-slate-700 transition disabled:opacity-50"
              >
                ◀
              </button>
              <button
                onClick={() =>
                  setCurrentMoveIndex(
                    Math.min(moves.length - 1, currentMoveIndex + 1),
                  )
                }
                disabled={currentMoveIndex >= moves.length - 1}
                className="p-2 bg-slate-800 text-slate-300 rounded-lg hover:bg-slate-700 transition disabled:opacity-50"
              >
                ▶
              </button>
              <button
                onClick={() => setCurrentMoveIndex(moves.length - 1)}
                className="p-2 bg-slate-800 text-slate-300 rounded-lg hover:bg-slate-700 transition"
              >
                ⏭
              </button>
              <span className="text-slate-500 text-sm ml-2">
                Move {currentMoveIndex + 1} of {moves.length}
              </span>
            </div>
          </div>

          {/* Sidebar */}
          <div className="w-full lg:w-80 space-y-4">
            <MoveHistory
              moves={moves}
              currentMoveIndex={currentMoveIndex}
              onMoveClick={setCurrentMoveIndex}
            />

            {/* Analysis section */}
            {!analysis && !isAnalyzing && (
              <button
                onClick={handleAnalyze}
                className="w-full py-3 bg-emerald-600 hover:bg-emerald-500 text-white rounded-lg font-medium transition"
              >
                Analyze Game
              </button>
            )}

            {isAnalyzing && (
              <div className="bg-slate-800 border border-slate-700 rounded-lg p-4 text-center">
                <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-emerald-400 mx-auto mb-2" />
                <p className="text-slate-400 text-sm">
                  Analyzing with Stockfish...
                </p>
              </div>
            )}

            {/* Key moments */}
            {analysis?.keyMoments && analysis.keyMoments.length > 0 && (
              <div>
                <h3 className="text-sm font-medium text-slate-300 mb-3">
                  Key Moments
                </h3>
                <div className="space-y-2">
                  {analysis.keyMoments.map((moment, i) => (
                    <KeyMomentCard
                      key={i}
                      moment={moment}
                      onClick={() => {
                        // Find the move index for this moment
                        const idx = analysis.moveAnalysis?.findIndex(
                          (m) =>
                            m.moveNumber === moment.moveNumber &&
                            m.move === moment.playedMove,
                        );
                        if (idx !== undefined && idx >= 0)
                          setCurrentMoveIndex(idx);
                      }}
                    />
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
