# Chess Academy

A mobile-first, installable chess learning app: a 12-module curriculum, tactics / opening / endgame / calculation training, a "Think Like Your Opponent" prediction trainer, play against Stockfish at five levels, and a plain-language game analysis. It works offline and stores all progress on your device.

## Features

| Area | What you get |
|---|---|
| **Learn** | 12 modules, 70 lessons, 104 interactive exercises and 278 quiz questions (module quizzes and a final assessment per module). Lessons use real, legal positions on an interactive board. |
| **Practice** | 59 tactics puzzles in 10 categories (mate in 1/2/3, fork, pin, skewer, discovered attack, double attack, win material, defence), a daily puzzle, 10 openings (5 White + 5 Black) with explore/train modes, 9 endgame exercises, 10 calculation exercises with a CCT sweep, and 10 prediction exercises at 3 levels with a visual variation tree. |
| **Play** | Computer opponent at 5 levels (Stockfish 19 in a Web Worker), take-back, resign, free play, PGN import/export, game history, and a post-game analysis (accuracy, critical moments, eval graph, per-move explanations). |
| **Profile** | Stats, streak, six achievements, settings (engine on/off), backup/restore, reset. |
| **PWA** | Installable, offline after the first visit (the engine is precached). |

All puzzle, exercise, opening and endgame content is checked by tests: every FEN is legal, every move line replays and mate puzzles are verified for mate depth. `npm run verify:engine` additionally asks Stockfish (depth 13) to confirm the intended first move of every puzzle, endgame, calculation and prediction item and of every engine-checkable lesson exercise. Pure rules and notation exercises (module 1) and a few exercises where several moves win are excluded from that engine check.

## Quick start

Requires Node.js 22+.

```bash
git clone https://github.com/wmaliffirdaus/chess-academy.git
cd chess-academy
npm ci
npm run dev          # http://localhost:5173/chess-academy/
```

## Scripts

| Command | Purpose |
|---|---|
| `npm run dev` | Dev server |
| `npm run build` | Typecheck + production build into `dist/` |
| `npm run preview` | Serve the build on port 4173 |
| `npm test` | Unit and content tests (rules, perft, all curriculum and puzzle data) |
| `npm run verify:engine` | Slower: checks authored solutions against Stockfish |
| `npm run test:e2e` | Playwright end-to-end tests (needs a Chromium; set `PW_CHROMIUM=/path/to/chromium` to use an existing one, otherwise run `npx playwright install chromium` once) |

## Installing on a phone

1. Open the deployed site in Chrome (Android) or Safari (iOS).
2. Android: menu → **Install app** / **Add to Home screen**. iOS: Share → **Add to Home Screen**.
3. Open it once while online; after that lessons, practice and play work offline.

## Tech stack

React 19, TypeScript (strict), Vite, Tailwind CSS v4, lucide-react, react-router (hash routing, so it works on GitHub Pages), chess.js (all rules and notation), react-chessboard, Stockfish 19 lite (single-threaded WASM, bundled), vite-plugin-pwa, Vitest, Playwright. No backend is needed.

## Project structure

```
src/
  chess/        rules helpers, notation, PGN, engine layer (Stockfish + basic fallback), analysis
  components/   board, quiz, lesson blocks, practice trainers, navigation, progress
  curriculum/   module-01 … module-12 (lessons, exercises, quizzes, assessments)
  data/         puzzles, openings, endgames, calculation, prediction exercises
  pages/        Home, Learn, Practice, Play, Profile
  services/     versioned localStorage store
public/engine/  Stockfish WASM build and its GPL-3.0 licence
scripts/        authoring tools that generate and engine-check content
tests/, e2e/    Vitest and Playwright suites
```

## Engine and fallback

Play vs computer and the analysis use Stockfish 19 in a Web Worker. If WebAssembly or the worker is unavailable (or you turn Stockfish off in Profile), the app switches to a simple built-in engine and says so on screen ("Basic built-in engine"). The basic engine is much weaker and its analysis is less reliable.

## Deployment (GitHub Pages)

`.github/workflows/deploy.yml` installs, tests, builds, runs the e2e suite and publishes `dist/` to GitHub Pages on every push to `main` (or manually via **Run workflow**). One-time setup: repository **Settings → Pages → Source: GitHub Actions**. The site will be at `https://<user>.github.io/chess-academy/`. For a different path, build with `VITE_BASE=/other-path/ npm run build`.

## Optional: cloud sync

Progress is stored in `localStorage` (key `chess-academy:progress`, versioned) with backup/restore from the Profile page. Supabase sync is **not implemented**; `.env.example` documents where a public URL and anon key would go if you add it. Never put a service-role key in frontend code.

## Known limitations

- Progress lives in one browser; clearing site data deletes it (use Profile → Backup).
- 9 endgame exercises: no perpetual-check / stalemate-trick exercise, and triangulation is explained in text only.
- Engine analysis runs on the device, so deep analysis is slower on older phones. The basic fallback engine is far weaker than Stockfish.
- Only English; no accounts or multiplayer.

## Licence

Stockfish is GPL-3.0, which affects how the combined app can be distributed. No licence has been chosen for this repository's own code yet; see `THIRD_PARTY_NOTICES.md`.
