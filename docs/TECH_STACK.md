# MyChessCoach — Tech Stack Document

## Architecture Overview

```
┌─────────────────────────────────────────────────────────┐
│                     FRONTEND (SPA)                      │
│  React + Vite + TypeScript                              │
│  ┌──────────┐ ┌──────────┐ ┌───────────────────────┐   │
│  │ Chess UI │ │ Dashbrd  │ │  Stockfish WASM       │   │
│  │ react-   │ │ shadcn/  │ │  (Web Worker)         │   │
│  │ chess-   │ │ ui       │ │  - PvC games          │   │
│  │ board    │ │          │ │  - Training games     │   │
│  └──────────┘ └──────────┘ └───────────────────────┘   │
│        ↕ Socket.IO          ↕ REST API (JWT)            │
└─────────────────────────────────────────────────────────┘
                          │
                          ▼
┌─────────────────────────────────────────────────────────┐
│                BACKEND (Modular Monolith)                │
│  NestJS + TypeScript                                    │
│  ┌──────────┐ ┌──────────┐ ┌──────────┐ ┌──────────┐  │
│  │   Auth   │ │   Game   │ │ Training │ │ Analysis │  │
│  │  Module  │ │  Module  │ │  Module  │ │  Module  │  │
│  └──────────┘ └──────────┘ └──────────┘ └──────────┘  │
│  ┌──────────┐ ┌──────────┐ ┌──────────┐               │
│  │  Rating  │ │  Social  │ │  Notif.  │               │
│  │  Module  │ │  Module  │ │  Module  │               │
│  └──────────┘ └──────────┘ └──────────┘               │
│        ↕              ↕              ↕                   │
└─────────────────────────────────────────────────────────┘
         │              │              │
         ▼              ▼              ▼
   ┌──────────┐  ┌──────────┐  ┌──────────────────┐
   │PostgreSQL│  │  Redis   │  │Stockfish Binary  │
   │          │  │(cache +  │  │(UCI child process│
   │          │  │ queues + │  │ for analysis)    │
   │          │  │ Socket.IO│  │                  │
   │          │  │ adapter) │  │                  │
   └──────────┘  └──────────┘  └──────────────────┘
```

---

## Frontend Stack

| Category                   | Choice           | Package(s)                  | Rationale                                                                                                                             |
| -------------------------- | ---------------- | --------------------------- | ------------------------------------------------------------------------------------------------------------------------------------- |
| **Framework**              | React + Vite     | `react`, `vite`             | SPA is ideal — core features (chess board, WASM engine, WebSocket) are all client-side. No SSR needed. Clean separation from backend. |
| **Language**               | TypeScript       | `typescript`                | Type safety across chess logic, game state, and API contracts.                                                                        |
| **Styling**                | Tailwind CSS     | `tailwindcss`               | Responsive-first utilities (`sm:`, `md:`, `lg:`), zero runtime cost, pairs natively with shadcn/ui.                                   |
| **State Management**       | Zustand          | `zustand`                   | Lightweight (~1.2KB), single-store model fits chess state naturally. Slices: `gameSlice`, `clockSlice`, `userSlice`, `trainingSlice`. |
| **UI Components**          | shadcn/ui        | `shadcn/ui` (source-copied) | Zero bundle overhead — only ship what you use. Built on Radix UI primitives (accessible). Full design control for custom chess UI.    |
| **Chess Board**            | react-chessboard | `react-chessboard` v5.x     | Native React component, drag-and-drop, arrows/highlights, responsive. MIT license. Actively maintained.                               |
| **Chess Logic**            | chess.js         | `chess.js` v1.4.0           | Move validation, FEN/PGN parsing, game state. De-facto standard. BSD-2 license.                                                       |
| **Chess Engine (Browser)** | Stockfish WASM   | `stockfish` v18.x (nmrugg)  | Stockfish 18 with NNUE, runs in Web Worker. For PvC games and training practice games.                                                |
| **Charts**                 | Recharts         | `recharts`                  | React-native API, `<ReferenceDot>` for marking best/worst moves on accuracy graphs. SVG-based, responsive.                            |
| **Real-time**              | Socket.IO Client | `socket.io-client`          | Auto-reconnection (critical for mobile), named events (`move`, `resign`, `offerDraw`), room support.                                  |
| **HTTP Client**            | Axios or fetch   | `axios` (optional)          | REST API calls for non-realtime operations (auth, profile, training content).                                                         |
| **Routing**                | React Router     | `react-router` v7           | Client-side routing for SPA pages (dashboard, game, training, profile).                                                               |

---

## Backend Stack

| Category                  | Choice            | Package(s)                                                    | Rationale                                                                                                                                                                             |
| ------------------------- | ----------------- | ------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **Framework**             | NestJS            | `@nestjs/core`                                                | Module system maps directly to microservices. Built-in DI, guards, interceptors. Can swap Express → Fastify with one line. First-class WebSocket and microservices transport support. |
| **Language**              | TypeScript        | `typescript`                                                  | Shared types with frontend. NestJS is TypeScript-first.                                                                                                                               |
| **WebSocket**             | Socket.IO         | `@nestjs/platform-socket.io`                                  | Rooms for game sessions, auto-reconnect, `@socket.io/redis-adapter` for multi-server scaling.                                                                                         |
| **Database**              | PostgreSQL 16+    | `pg`                                                          | Chess data is relational (players → games → ratings). ACID transactions for rating updates. JSONB for flexible analysis data. Array types for move lists.                             |
| **ORM**                   | Drizzle ORM       | `drizzle-orm`, `drizzle-kit`                                  | SQL-like API with full type safety. No code generation step. Lightweight. First-class JSONB support. Clean migration system.                                                          |
| **Auth**                  | Passport.js + JWT | `@nestjs/passport`, `passport-google-oauth20`, `passport-jwt` | Google OAuth → server issues JWT. JWT used for all subsequent HTTP + WebSocket auth. Future-proof for adding more OAuth providers.                                                    |
| **Job Queue**             | BullMQ + Redis    | `@nestjs/bullmq`, `bullmq`, `ioredis`                         | Async Stockfish analysis jobs. Priority queues, concurrency control, retries. Redis also serves as cache and Socket.IO adapter — one infrastructure component for three purposes.     |
| **Caching**               | Redis 7+          | `ioredis`                                                     | Active game state, session data, leaderboard caching. Shared instance with BullMQ and Socket.IO adapter.                                                                              |
| **Chess Engine (Server)** | Stockfish binary  | `child_process` (Node built-in)                               | Native binary via UCI protocol. Dramatically faster than WASM (full SIMD/AVX2). Worker pool pattern for concurrent analysis.                                                          |
| **Validation**            | class-validator   | `class-validator`, `class-transformer`                        | NestJS-native DTO validation with decorators.                                                                                                                                         |

---

## Chess-Specific Libraries & Data Sources

| Resource                         | Purpose                                    | Source                                                                |
| -------------------------------- | ------------------------------------------ | --------------------------------------------------------------------- |
| **chess.js**                     | Move validation, game state, FEN/PGN       | npm: `chess.js`                                                       |
| **react-chessboard**             | Interactive board UI                       | npm: `react-chessboard`                                               |
| **Stockfish** (WASM)             | Browser engine for gameplay                | npm: `stockfish` (nmrugg)                                             |
| **Stockfish** (binary)           | Server engine for deep analysis            | stockfishchess.org                                                    |
| **Lichess Opening Database**     | Opening names, ECO codes, FEN positions    | GitHub: `lichess-org/chess-openings` (TSV)                            |
| **Lichess Puzzles Database**     | 4M+ tactical puzzles with themes & ratings | database.lichess.org/#puzzles (CSV)                                   |
| **Lichess Opening Explorer API** | Opening statistics from millions of games  | explorer.lichess.ovh (REST API)                                       |
| **Glicko Rating**                | Glicko v1 rating calculations              | npm: `glicko-ts` (or custom implementation — the algorithm is simple) |

---

## Database Schema (High-Level)

```sql
-- Core tables
users (id, google_id, email, display_name, avatar_url, created_at, updated_at)
ratings (id, user_id, time_control, rating, rd, games_played, updated_at)

-- Game tables
games (id, white_id, black_id, pgn, moves[], result, time_control, opening_eco,
       game_type, started_at, ended_at)
game_analysis (id, game_id, engine_depth, accuracy_white, accuracy_black,
              key_moments jsonb, full_analysis jsonb, created_at)

-- Training tables
techniques (id, name, category, difficulty, description, lesson_content jsonb,
           positions jsonb, eco_codes[])
training_progress (id, user_id, technique_id, current_difficulty, games_played,
                  score, last_played_at)
training_games (id, user_id, technique_id, starting_fen, pgn, moves[], result,
               analysis jsonb, created_at)

-- Practice queue
practice_queue (id, user_id, puzzle_data jsonb, source_game_id, technique_id,
               status, created_at)

-- Social
friendships (id, user_id, friend_id, status, created_at)
notifications (id, user_id, type, data jsonb, read, created_at)
```

---

## Backend Module Structure (Microservices-Ready)

```
backend/
├── src/
│   ├── modules/
│   │   ├── auth/          # Google OAuth, JWT, guards
│   │   ├── user/          # Profile, settings
│   │   ├── game/          # Game creation, moves, state, PvP matchmaking
│   │   ├── engine/        # Stockfish process management, UCI wrapper
│   │   ├── analysis/      # Post-game analysis, BullMQ jobs
│   │   ├── training/      # Techniques, lessons, practice games, adaptive difficulty
│   │   ├── rating/        # Glicko calculations, rating pools
│   │   ├── social/        # Friends, challenges
│   │   ├── notification/  # In-app notifications, badges
│   │   └── puzzle/        # Practice queue, puzzle generation
│   ├── common/            # Shared DTOs, decorators, filters, interceptors
│   ├── config/            # Environment config, database config
│   └── main.ts
├── drizzle/               # Migrations
└── stockfish/             # Stockfish binary
```

Each module is self-contained with its own controllers, services, gateways (WebSocket), and repository layer. To extract any module into a microservice later:

1. Move the module folder to its own NestJS project
2. Replace direct service imports with message-based communication (BullMQ or Redis pub/sub)
3. Point the module to its own database if needed

---

## Frontend Structure

```
frontend/
├── src/
│   ├── components/
│   │   ├── board/         # ChessBoard wrapper, piece themes
│   │   ├── game/          # Game controls, clock, move list
│   │   ├── analysis/      # Accuracy graph, move annotations
│   │   ├── training/      # Lesson viewer, technique cards
│   │   ├── dashboard/     # Stats, practice queue, notifications
│   │   ├── social/        # Friends list, challenges
│   │   └── ui/            # shadcn/ui components
│   ├── stores/            # Zustand stores (game, user, training)
│   ├── hooks/             # Custom hooks (useSocket, useStockfish, useGame)
│   ├── services/          # API client, socket service
│   ├── pages/             # Route pages
│   ├── lib/               # Utilities, chess helpers
│   └── types/             # Shared TypeScript types
├── public/
│   ├── pieces/            # Chess piece SVGs/PNGs
│   └── sounds/            # Move sounds, notifications
└── index.html
```

---

## Infrastructure Requirements

| Component  | Minimum Version | Purpose                                |
| ---------- | --------------- | -------------------------------------- |
| Node.js    | 20+ (LTS)       | Runtime for backend and frontend build |
| PostgreSQL | 16+             | Primary database                       |
| Redis      | 7+              | Cache, job queue, WebSocket adapter    |
| Stockfish  | 18+             | Server-side chess engine binary        |

---

## Key Architectural Decisions

| Decision            | Choice                           | Why                                                                                          |
| ------------------- | -------------------------------- | -------------------------------------------------------------------------------------------- |
| SPA over SSR        | React + Vite                     | All core features are client-side (chess board, WASM, WebSocket). No SEO needed behind auth. |
| Modular monolith    | NestJS modules                   | Each module is a future microservice. Shared DB now, splittable later.                       |
| Hybrid engine       | WASM (browser) + binary (server) | Zero server cost for gameplay. Deep analysis needs native performance.                       |
| Redis triple-duty   | Cache + Queue + Socket adapter   | One infrastructure component instead of three.                                               |
| Drizzle over Prisma | SQL-like API, no codegen         | Complex chess queries (rating calculations, game searches) need SQL flexibility.             |
| Glicko v1 over v2   | Simpler, proven                  | Sufficient for beginners/intermediates. Can upgrade to v2 later.                             |
| Open-source data    | Lichess databases                | 4M+ puzzles, comprehensive opening data — free and well-maintained.                          |
