# MyChessCoach — Project Requirements Document

## 1. Product Vision

MyChessCoach is a web-based chess platform that combines competitive play with structured chess education. The platform targets **beginners and intermediate players** who want to learn and improve through practice. It offers player-vs-player games, games against a computer opponent, and a unique **Training Mode** that teaches famous chess techniques through interactive lessons followed by adaptive practice games.

---

## 2. Core Modes

### 2.1 Player vs Player (PvP)

- Real-time online chess between two human players.
- **Matchmaking**: Players are matched with opponents of similar Glicko rating.
- **Friend Invites**: Players can share a link/code to play with friends.
- **Time Controls**: Bullet (1-2 min), Blitz (3-5 min), Rapid (10-15 min).
- **Social (Phase 1)**: Friends list, ability to challenge friends.
- **Social (Phase 2 — Later)**: In-game chat during PvP matches.
- **Social (Phase 3 — Later)**: Community features (forums, clubs, leaderboards).

### 2.2 Player vs Computer (PvC)

- Play against Stockfish chess engine running via WASM in the browser.
- Adjustable difficulty levels to cater to beginners through intermediates.
- No server load for gameplay — engine runs client-side.

### 2.3 Training Mode

The flagship feature. A structured learning experience for chess techniques.

#### 2.3.1 Technique Library

- **50+ techniques** available at launch, covering openings, mid-game tactics, and endgame strategies.
- Examples: Queen's Gambit, Sicilian Defense, Italian Game, forks, pins, skewers, discovered attacks, pawn structures, etc.

#### 2.3.2 Lesson Format

- **Text-based lessons** with annotated board diagrams for quick reference.
- **Interactive step-by-step walkthroughs** where the player follows along on a board (guided puzzle style).
- No video content at launch.

#### 2.3.3 Practice Games

- After completing a lesson, the player enters practice games.
- Games **do not start from the initial position**. Instead, a **random mid-game position** is generated where the learned technique is applicable.
- The player plays against the computer (Stockfish WASM) from this position.
- **Position sourcing**: Curated positions from famous games as a base, supplemented by engine-generated positions for variety.

#### 2.3.4 Adaptive Difficulty

- Difficulty increases based on player performance (adaptive).
- If the player performed well, difficulty increases more. If they struggled, difficulty stays the same or decreases slightly.
- Goal: Keep the player in their optimal learning zone and build muscle memory.

#### 2.3.5 Post-Game Analysis

After every training game (win or loss), the player receives:

1. **Full move-by-move accuracy graph** — visual representation of move quality throughout the game.
2. **Key moment highlights** — the 3-5 best and worst moves with explanations.
3. **Technique-specific feedback** — how well the player applied the technique being trained (e.g., "You had a chance to execute the Queen's Gambit pawn push on move 12 but played defensively instead").
4. **Suggested mini-puzzles** — based on mistakes made, with three options:
   - **Practice Now** — immediately attempt the puzzle.
   - **Save for Later** — adds to the player's personal practice queue.
   - **Dismiss** — skip the suggestion.

- **Post-game analysis is powered by server-side Stockfish** for deeper computation.

#### 2.3.6 Practice Queue

- Dedicated **"My Practice Queue"** section in the player's dashboard.
- All saved puzzles accumulate here and can be tackled anytime.
- **Smart reminders**: Badge/notification on the dashboard (e.g., "You have 5 pending practice puzzles").

---

## 3. Rating System

- **Algorithm**: Glicko v1 (simple, proven, used by Chess.com with modifications).
- Each player has a **rating (R)** and a **rating deviation (RD)**.
- New players start with a provisional rating (larger rating swings for first ~10-15 games).
- Separate rating pools per time control (Bullet, Blitz, Rapid).

---

## 4. Chess Engine Strategy

| Context                 | Engine           | Runs On               |
| ----------------------- | ---------------- | --------------------- |
| PvC gameplay            | Stockfish (WASM) | Browser (client-side) |
| Training practice games | Stockfish (WASM) | Browser (client-side) |
| Post-game analysis      | Stockfish        | Server-side           |
| Position generation     | Stockfish        | Server-side           |

---

## 5. Authentication

- **Google OAuth** — single sign-on via Google accounts.
- Simple and frictionless onboarding.

---

## 6. Game Features

### 6.1 Spectating & Replay

- **Phase 1**: Completed games can be replayed/viewed from the player's profile.
- **Phase 2 (Later)**: Live spectating of ongoing games.

### 6.2 Notifications

- **Phase 1**: In-app notifications only (practice reminders, friend challenges, queue badges).
- **Phase 2 (Later)**: Email notifications (game invites, weekly progress reports).
- **Phase 3 (Later)**: Browser push notifications.

---

## 7. Monetization

- **Phase 1**: Completely free to build the user base.
- **Phase 2**: Freemium model once user base reaches critical mass.
  - **Free tier**: Full gameplay (PvP, PvC), basic training content.
  - **Premium tier**: Detailed analytics, advanced training techniques, deeper post-game analysis.

---

## 8. Device Support

- **Responsive web application** — works well on desktop and mobile browsers from day one.
- No native mobile app planned at launch.

---

## 9. Architecture Principles

- **Separate frontend and backend** in distinct folders.
- **Modular monolith backend** — organized by domain/feature modules so that any module can be extracted into a microservice later with minimal refactoring.
- **Google OAuth** for auth.
- **Prefer open-source chess algorithms** over AI/ML approaches.

---

## 10. Phased Rollout Summary

| Phase             | Features                                                                                                                                                                                                   |
| ----------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **Phase 1 (MVP)** | PvP (matchmaking + invites), PvC, Training Mode (50+ techniques, lessons, practice games, post-game analysis, practice queue), Glicko rating, Google Auth, friends list, game replay, in-app notifications |
| **Phase 2**       | Freemium monetization, in-game chat, email notifications, live spectating                                                                                                                                  |
| **Phase 3**       | Community features (forums, clubs, leaderboards), push notifications                                                                                                                                       |
