import { useState, useCallback, useMemo } from "react";
import { Chessboard } from "react-chessboard";
import { Chess, type Square } from "chess.js";

interface ChessBoardProps {
  game: Chess;
  onMove: (from: string, to: string, promotion?: string) => boolean;
  boardOrientation?: "white" | "black";
  disabled?: boolean;
  showLastMove?: boolean;
  lastMove?: { from: string; to: string } | null;
  hintSquares?: { from: string; to: string } | null;
}

export default function ChessBoard({
  game,
  onMove,
  boardOrientation = "white",
  disabled = false,
  showLastMove = true,
  lastMove = null,
  hintSquares = null,
}: ChessBoardProps) {
  const [moveFrom, setMoveFrom] = useState<Square | null>(null);
  const [optionSquares, setOptionSquares] = useState<
    Record<string, React.CSSProperties>
  >({});

  const customSquareStyles = useMemo(() => {
    const styles: Record<string, React.CSSProperties> = {};

    // Highlight last move
    if (showLastMove && lastMove) {
      styles[lastMove.from] = { backgroundColor: "rgba(255, 255, 0, 0.4)" };
      styles[lastMove.to] = { backgroundColor: "rgba(255, 255, 0, 0.4)" };
    }

    // Highlight hint squares
    if (hintSquares) {
      styles[hintSquares.from] = {
        backgroundColor: "rgba(59, 130, 246, 0.5)",
        boxShadow: "inset 0 0 0 3px rgba(59, 130, 246, 0.8)",
      };
      styles[hintSquares.to] = {
        backgroundColor: "rgba(59, 130, 246, 0.5)",
        boxShadow: "inset 0 0 0 3px rgba(59, 130, 246, 0.8)",
      };
    }

    // Highlight king in check
    if (game.inCheck()) {
      const turn = game.turn();
      const board = game.board();
      for (let r = 0; r < 8; r++) {
        for (let c = 0; c < 8; c++) {
          const piece = board[r][c];
          if (piece && piece.type === "k" && piece.color === turn) {
            const file = String.fromCharCode(97 + c);
            const rank = String(8 - r);
            styles[`${file}${rank}`] = {
              backgroundColor: "rgba(255, 0, 0, 0.4)",
            };
          }
        }
      }
    }

    return { ...styles, ...optionSquares };
  }, [game, lastMove, showLastMove, optionSquares, hintSquares]);

  const getMoveOptions = useCallback(
    (square: Square) => {
      const moves = game.moves({ square, verbose: true });
      if (moves.length === 0) {
        setOptionSquares({});
        return false;
      }

      const newSquares: Record<string, React.CSSProperties> = {};
      newSquares[square] = { backgroundColor: "rgba(255, 255, 0, 0.4)" };

      moves.forEach((move) => {
        newSquares[move.to] = {
          background:
            game.get(move.to as Square) &&
            game.get(move.to as Square)!.color !== game.get(square)?.color
              ? "radial-gradient(circle, rgba(0,0,0,.1) 85%, transparent 85%)"
              : "radial-gradient(circle, rgba(0,0,0,.1) 25%, transparent 25%)",
          borderRadius: "50%",
        };
      });

      setOptionSquares(newSquares);
      return true;
    },
    [game],
  );

  const onSquareClick = useCallback(
    ({ square }: { piece: { pieceType: string } | null; square: string }) => {
      if (disabled) return;
      const sq = square as Square;

      if (moveFrom) {
        const success = onMove(moveFrom, sq);
        setMoveFrom(null);
        setOptionSquares({});
        if (!success) {
          const piece = game.get(sq);
          if (piece && piece.color === game.turn()) {
            setMoveFrom(sq);
            getMoveOptions(sq);
          }
        }
        return;
      }

      const piece = game.get(sq);
      if (piece && piece.color === game.turn()) {
        setMoveFrom(sq);
        getMoveOptions(sq);
      }
    },
    [disabled, moveFrom, onMove, game, getMoveOptions],
  );

  const onPieceDrop = useCallback(
    ({
      sourceSquare,
      targetSquare,
      piece,
    }: {
      piece: { isSparePiece: boolean; position: string; pieceType: string };
      sourceSquare: string;
      targetSquare: string | null;
    }) => {
      if (disabled || !targetSquare) return false;
      const promotion =
        piece.pieceType[1]?.toLowerCase() === "p" ? "q" : undefined;
      return onMove(sourceSquare, targetSquare, promotion);
    },
    [disabled, onMove],
  );

  return (
    <div className="chess-board-container w-[min(800px,calc(100vh-68px),calc(100vw-300px))] aspect-square max-w-full">
      <Chessboard
        options={{
          position: game.fen(),
          onPieceDrop,
          onSquareClick,
          boardOrientation,
          squareStyles: customSquareStyles,
          boardStyle: {
            borderRadius: "4px",
            boxShadow: "0 4px 6px -1px rgba(0, 0, 0, 0.3)",
          },
          darkSquareStyle: { backgroundColor: "#779952" },
          lightSquareStyle: { backgroundColor: "#edeed1" },
          animationDurationInMs: 200,
          allowDragging: !disabled,
        }}
      />
    </div>
  );
}
