import { create } from "zustand";
import { Chess } from "chess.js";
import type { Game, GameType, TimeControl } from "../types";

interface GameState {
  game: Game | null;
  chess: Chess;
  orientation: "white" | "black";
  isMyTurn: boolean;
  gameType: GameType | null;
  timeControl: TimeControl | null;

  // Actions
  setGame: (game: Game) => void;
  makeMove: (from: string, to: string, promotion?: string) => boolean;
  setOrientation: (orientation: "white" | "black") => void;
  setMyTurn: (isMyTurn: boolean) => void;
  resetGame: () => void;
  loadPosition: (fen: string) => void;
}

export const useGameStore = create<GameState>((set, get) => ({
  game: null,
  chess: new Chess(),
  orientation: "white",
  isMyTurn: false,
  gameType: null,
  timeControl: null,

  setGame: (game) => {
    const chess = new Chess();
    if (game.pgn) {
      chess.loadPgn(game.pgn);
    }
    set({
      game,
      chess,
      gameType: game.gameType,
      timeControl: game.timeControl,
    });
  },

  makeMove: (from, to, promotion) => {
    const { chess } = get();
    try {
      const move = chess.move({ from, to, promotion: promotion || "q" });
      if (move) {
        set({ chess: new Chess(chess.fen()) });
        return true;
      }
      return false;
    } catch {
      return false;
    }
  },

  setOrientation: (orientation) => set({ orientation }),
  setMyTurn: (isMyTurn) => set({ isMyTurn }),

  resetGame: () =>
    set({
      game: null,
      chess: new Chess(),
      orientation: "white",
      isMyTurn: false,
      gameType: null,
      timeControl: null,
    }),

  loadPosition: (fen) => {
    const chess = new Chess(fen);
    set({ chess });
  },
}));
