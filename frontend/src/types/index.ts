// User types
export interface User {
  id: string;
  googleId: string;
  email: string;
  displayName: string;
  avatarUrl: string;
  createdAt: string;
  updatedAt: string;
}

// Rating types
export interface Rating {
  id?: string;
  userId?: string;
  timeControl: TimeControl;
  rating: number;
  rd: number;
  gamesPlayed: number;
  updatedAt?: string;
}

export type TimeControl = "bullet" | "blitz" | "rapid";

// Game types
export type GameType = "pvp" | "pvc" | "training";
export type GameResult = "white" | "black" | "draw";
export type GameStatus = "waiting" | "active" | "completed" | "abandoned";

export interface Game {
  id: string;
  whiteId: string;
  blackId: string;
  pgn: string;
  moves: string[];
  result: GameResult | null;
  status: GameStatus;
  timeControl: TimeControl;
  gameType: GameType;
  openingEco: string | null;
  startedAt: string;
  endedAt: string | null;
}

// Training types
export interface Technique {
  id: string;
  name: string;
  category: TechniqueCategory;
  difficulty: number;
  description: string;
  lessonContent?: LessonContent;
  positions?: TrainingPosition[];
  ecoCodes: string[];
}

export type TechniqueCategory = "opening" | "midgame" | "endgame" | "tactical";

export interface LessonContent {
  sections: LessonSection[];
}

export interface LessonSection {
  title: string;
  text: string;
  fen?: string;
  arrows?: Arrow[];
  highlights?: string[];
}

export interface Arrow {
  from: string;
  to: string;
  color?: string;
}

export interface TrainingPosition {
  fen: string;
  description: string;
  sourceGame?: string;
  difficulty: number;
}

export interface TrainingProgress {
  id: string;
  userId: string;
  techniqueId: string;
  currentDifficulty: number;
  gamesPlayed: number;
  score: number;
  lastPlayedAt: string;
}

// Analysis types
export interface GameAnalysis {
  id: string;
  gameId: string;
  engineDepth: number;
  accuracyWhite: number;
  accuracyBlack: number;
  keyMoments: KeyMoment[];
  moveAnalysis: MoveAnalysis[];
}

export interface KeyMoment {
  moveNumber: number;
  type:
    | "brilliant"
    | "great"
    | "best"
    | "good"
    | "inaccuracy"
    | "mistake"
    | "blunder";
  explanation: string;
  bestMove?: string;
  playedMove: string;
  evalBefore: number;
  evalAfter: number;
}

export interface MoveAnalysis {
  moveNumber: number;
  color: "white" | "black";
  move: string;
  evaluation: number;
  bestMove: string;
  accuracy: number;
}

// Practice Queue types
export interface PracticeItem {
  id: string;
  userId?: string;
  puzzleData: PuzzleData;
  sourceGameId?: string;
  techniqueId?: string;
  status: "pending" | "completed" | "dismissed";
  createdAt: string;
}

export interface PuzzleData {
  fen: string;
  solution: string[];
  theme: string;
  rating?: number;
}

// Notification types
export interface Notification {
  id: string;
  userId: string;
  type: NotificationType;
  data: Record<string, unknown>;
  read: boolean;
  createdAt: string;
}

export type NotificationType =
  | "friend_request"
  | "game_challenge"
  | "practice_reminder"
  | "game_analyzed";

// Socket event types
export interface ServerToClientEvents {
  "game:state": (game: Game) => void;
  "game:move": (data: { move: string; fen: string }) => void;
  "game:over": (data: { result: GameResult; reason: string }) => void;
  "matchmaking:found": (data: { gameId: string }) => void;
  "notification:new": (notification: Notification) => void;
}

export interface ClientToServerEvents {
  "game:move": (data: { gameId: string; move: string }) => void;
  "game:resign": (data: { gameId: string }) => void;
  "game:draw:offer": (data: { gameId: string }) => void;
  "game:draw:accept": (data: { gameId: string }) => void;
  "matchmaking:join": (data: { timeControl: TimeControl }) => void;
  "matchmaking:leave": () => void;
}
