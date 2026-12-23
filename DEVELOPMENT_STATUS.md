# Chess Academy — Development Status

Source of truth: `Chess_Academy_Master_Development_Prompt.pdf`. Updated after every phase.

## Phase checklist
| Phase | Scope | Status |
|---|---|---|
| 1 Foundation | architecture, design system, navigation, dashboard, storage | DONE |
| 2 Chess core | board with tap-to-move, chess.js validation, special moves, PGN/FEN, rules + perft tests | DONE |
| 3 Curriculum | 12 modules, 70 lessons, 104 exercises, 278 quiz questions | DONE |
| 4 Training | 65 puzzles, 10 openings (5 White / 5 Black), 9 endgames, 10 calculation, 10 prediction exercises | DONE |
| 5 Advanced | Stockfish 19 play (5 levels), labelled fallback engine, analysis, history, PGN import/export, profile, achievements | DONE |
| 6 Mobile | PWA manifest, service worker, offline, Android 360/412 px checks | DONE (verified in Chromium; not tested on a physical device) |
| 7 Release | QA, README, CI/CD workflow, repo | DONE (see deployment status) |

## Test results (last run)
- `npm test`: 181 passed (rules, perft, all curriculum/puzzle/opening/endgame data, position legality).
- `npm run verify:engine`: 162 passed. Covers puzzles, endgames, calculation, prediction and engine-checkable lesson exercises at depth 13. Module 1 (rules/notation) and exercises flagged `noEngine` are excluded.
- `npm run test:e2e`: 63 passed (navigation at 360/412 px with no horizontal scroll, persistence, lessons and quizzes, all trainers, computer game with take-back, basic-engine fallback, PGN import and analysis, manifest, offline reload).
- `npm run build`: passes (typecheck + PWA build, 56 precache entries ~2.7 MB).

## Premium redesign
- Palette from the spec is unchanged (graphite, slate, mist, white, muted gold). Deeper graphite now frames the app: header, side rail, tab bar, opening panels and the board frame. Gold marks the main action, progress and the active item; red and green are kept for wrong and right.
- Real positions on the main screens: `MiniBoard` draws the lesson, module, puzzle, opening and exercise previews from the app's own data (`src/chess/preview.ts`).
- Board: ivory and ink pieces, slate squares, dark frame drawn outside the squares, clearer coordinates.
- Lists replace the repeated card grids; difficulty is a three-bar mark; filters are one swipeable row on phones so the board sits higher.
- Headings use a serif already on the device (no font files or new packages), so the exact typeface differs between phones.
- Fixed on the way: objectives lists had lost their bullet points.

## Post-release fixes (Show solution and game analysis)
- **Show solution (root causes):** (1) a pending 450 ms opponent-reply timer was never cancelled, so it moved the board after the solution was shown or after "Try again"; (2) reveal played only the first move of a mate-in-2/3, and nothing at all mid-line; (3) the reset effect depended on the `line` array's identity, so lessons and opening exercises (which pass a fresh array every render) wiped the revealed solution immediately; (4) the solver re-searched the mating tree on the main thread (13-54 s freeze on mate-in-3). Now: stale timers are cancelled, the full solution plays as a step-through player (back / play / next) from the current position, the reset keys on the line's content, and the stored verified line is used while the player is on it.
- **Opening trainer (same bug class):** "Show the move" during the opponent's 600 ms pause let a stale timer play the student's own move. The pause now cancels itself on any position change and the button is disabled while the opponent is thinking.
- **Game analysis:** the board is pinned (sticky) with navigation and a one-line verdict, so it stays fully visible while the explanation, graph and move list scroll; explanation lives in a separate panel below (or beside) the board; played move and engine-preferred move are highlighted on the board; new evaluation graph (smooth scale, move axis, mistake/blunder/swing markers, tap/drag/keyboard scrubbing) synced with board and move list; move list marks and keyboard shortcuts.
- **App shell (found during testing):** between 768 and 1023 px every page overflowed sideways by the 224 px side-rail width. Fixed; a regression test covers all routes at 768, 800x360, 1023, 1024 and 1280 px.
- Tests added: `e2e/solution.spec.ts` (all 59 puzzles reveal correctly, races, mid-line, retry, lessons, endgames, alternatives) and `e2e/analysis.spec.ts` (four full games stepped ply by ply, list/graph/critical/keyboard selection, no-overlap checks, six screen sizes).

## Defects found and fixed in the final verification
- Four authored positions were illegal (the side not to move was already in check): puzzles `p-m1-002`, `p-m1-003` and two queen-and-bishop mate exercises in modules 5 and 7. Replaced, and a `position legality` test now guards all content.
- Module 10 Lucena exercise: Stockfish preferred `Rd1+` (also winning), so it is now the first accepted answer. Module 9 square-rule exercise: both `a5` and `Ka2` win and the engine prefers the king move at depth 13, so that exercise is excluded from the engine check (`noEngine`) rather than changed.

## Deployment status
- `main` deploys to GitHub Pages through `.github/workflows/deploy.yml`. The latest `main` run (`aea93c3`) succeeded.
- The redesign is on branch `ccr-4d24bb1d-gq8prf` and goes live once it is merged into `main`.
- The live page itself has not been opened from the development environment (its network blocks `github.io`).

## Known limitations
- No perpetual-check/stalemate-trick endgame exercise; triangulation is text-only.
- Progress is browser-local; Supabase sync is optional and not implemented.
- Not tested on physical Android hardware or iOS Safari. Landscape phones (800x360) get a smaller board (about 28 px squares) because the pinned board must fit the screen height.
- Solving a mate puzzle with an alternative (non-stored) mating move still uses an on-device search, which can take a few seconds on mate-in-3.
- Stockfish is GPL-3.0: a repository licence has not been chosen (see `THIRD_PARTY_NOTICES.md`).
