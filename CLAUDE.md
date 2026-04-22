# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project Overview

MyChessCoach is a web-based chess platform with three modes: Player vs Player (real-time matchmaking + friend invites), Player vs Computer (Stockfish WASM in browser), and Training Mode (learn 50+ chess techniques via interactive lessons + adaptive practice games from mid-game positions + post-game analysis with suggested puzzles).

Target audience: beginners and intermediate chess players.

## Architecture

**Monorepo with separate frontend and backend:**

- `frontend/` — React + Vite SPA (TypeScript)
- `backend/` — NestJS modular monolith (TypeScript)

**Backend modules** (each is self-contained and extractable to a microservice):

- `auth` — Firebase Auth (Google OAuth via firebase-admin SDK)
- `game` — Game creation, moves, PvP matchmaking (MatchmakingService), game clock (ClockService), WebSocket gateway with server-side move validation
- `engine` — Stockfish process management, UCI wrapper
- `analysis` — Post-game analysis via BullMQ jobs
- `training` — Techniques, lessons, practice games, adaptive difficulty
- `rating` — Glicko v1 calculations
- `social` — Friends, challenges
- `notification` — In-app notifications
- `puzzle` — Practice queue, puzzle generation

**Chess engine strategy:**

- Browser: Stockfish WASM (`stockfish` npm, nmrugg) in Web Worker for gameplay
- Server: Native Stockfish binary via `child_process` UCI protocol for deep analysis

**Key libraries:** chess.js (game logic), react-chessboard (board UI), Zustand (state), Socket.IO (real-time), Drizzle ORM (PostgreSQL), BullMQ + Redis (job queue + cache + Socket.IO adapter)

**Data sources:** Lichess opening database (TSV), Lichess puzzles database (4M+ CSV), Lichess Opening Explorer API

## Infrastructure

- Node.js 20+, PostgreSQL 16+, Redis 7+, Stockfish 18+ binary
- Database: PostgreSQL with JSONB for analysis data, array types for move lists
- Redis serves triple duty: caching, BullMQ job queue, Socket.IO adapter

## Development Commands

### Frontend (`frontend/`)

```bash
npm run dev          # Start dev server on port 3000
npm run build        # Production build
npm run preview      # Preview production build
```

### Backend (`backend/`)

```bash
npm run start:dev    # Start dev server with hot reload on port 4000
npm run build        # Compile TypeScript
npm run start:prod   # Start production server
npx drizzle-kit generate   # Generate DB migrations from schema changes
npx drizzle-kit push       # Push schema directly to DB (dev)
```

### Prerequisites

- PostgreSQL running on localhost:5432 with a `mychesscoach` database
- Redis running on localhost:6379
- Copy `backend/.env.example` to `backend/.env` and fill in Firebase credentials
- Copy `frontend/.env.example` to `frontend/.env` and fill in Firebase config
- Stockfish binary on PATH (or set STOCKFISH_PATH in .env)

## Key Documentation

- `docs/PROJECT_REQUIREMENTS.md` — Full product requirements and phased rollout plan
- `docs/TECH_STACK.md` — Detailed tech stack decisions, DB schema, folder structures, architecture diagram

---

## Self-Update Directive

**IMPORTANT: After completing any implementation task (code edits, new features, bug fixes, refactoring, file creation — anything that modifies the codebase), you MUST update this CLAUDE.md file before responding to the user.**

**IMPORTANT: Always read and follow the TESTING.md file in this project root for testing and AI evaluation instructions.**

**DO NOT update this file when the task is read-only (reading files, reviewing code, discussing plans, answering questions, writing plans).**

### When to trigger

- Only after ALL tasks in a to-do list are completed (not after each individual sub-task)
- Only when the work involved actual code/file modifications (Edit, Write, Bash commands that create/modify files)
- NOT when the task was purely reading, planning, or discussion

### What to update

Update or add entries under the following sections as relevant. Create the section if it doesn't exist. Only add entries that are genuinely new or changed — do not repeat existing information.

#### Changelog

Brief log entries of what was done, in reverse chronological order (newest first). Format: `- **YYYY-MM-DD**: <what was done>`

#### Patterns & Conventions

How things are done in this project — coding patterns, naming conventions, tool configurations, workflow norms discovered or established during the task.

#### Project Decisions

Why things were done a certain way — trade-offs, choices, constraints that influenced the implementation.

#### Architecture Notes

How things fit together — structural changes, new modules, integration points, data flow changes.

#### Known Issues / Caveats

What to watch out for — bugs, limitations, incomplete work, edge cases, tech debt introduced or discovered.
