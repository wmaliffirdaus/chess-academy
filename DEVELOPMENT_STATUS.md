# Chess Academy — Development Status

Source of truth: `Chess_Academy_Master_Development_Prompt.pdf`. Updated after every phase.

## Phase checklist
| Phase | Scope | Status |
|---|---|---|
| 1 Foundation | architecture, design system, navigation, dashboard, storage | DONE |
| 2 Chess core | board with tap-to-move, chess.js validation, special moves, PGN/FEN, rules + perft tests | DONE |
| 3 Curriculum | 12 modules, 70 lessons, 104 exercises, 278 quiz questions | DONE |
| 4 Training | 59 puzzles, 10 openings (5 White / 5 Black), 9 endgames, 10 calculation, 10 prediction exercises | DONE |
| 5 Advanced | Stockfish 19 play (5 levels), labelled fallback engine, analysis, history, PGN import/export, profile, achievements | DONE |
| 6 Mobile | PWA manifest, service worker, offline, Android 360/412 px checks | DONE (verified in Chromium; not tested on a physical device) |
| 7 Release | QA, README, CI/CD workflow, repo | DONE except live deployment (see below) |

## Test results (last run)
- `npm test`: 181 passed (rules, perft, all curriculum/puzzle/opening/endgame data, position legality).
- `npm run verify:engine`: 162 passed. Covers puzzles, endgames, calculation, prediction and engine-checkable lesson exercises at depth 13. Module 1 (rules/notation) and exercises flagged `noEngine` are excluded.
- `npm run test:e2e`: 24 passed (navigation at 360/412 px with no horizontal scroll, persistence, lessons and quizzes, all trainers, computer game with take-back, basic-engine fallback, PGN import and analysis, manifest, offline reload).
- `npm run build`: passes (typecheck + PWA build, 59 precache entries ~2.7 MB).

## Defects found and fixed in the final verification
- Four authored positions were illegal (the side not to move was already in check): puzzles `p-m1-002`, `p-m1-003` and two queen-and-bishop mate exercises in modules 5 and 7. Replaced, and a `position legality` test now guards all content.
- Module 10 Lucena exercise: Stockfish preferred `Rd1+` (also winning), so it is now the first accepted answer. Module 9 square-rule exercise: both `a5` and `Ka2` win and the engine prefers the king move at depth 13, so that exercise is excluded from the engine check (`noEngine`) rather than changed.

## Deployment status
- Branch `ccr-4d24bb1d-gq8prf` is pushed and is currently the repository's only branch (and default). There is no `main` yet, so the workflow (which triggers on `main` and manually) has never run. The repository is private, so Pages needs a paid plan or a public repo. Nothing has been merged, no pull request opened, and GitHub Pages has NOT been enabled, so there is no verified live URL yet. The workflow runs once the work is on `main` and Pages source is set to GitHub Actions.

## Known limitations
- No perpetual-check/stalemate-trick endgame exercise; triangulation is text-only.
- Progress is browser-local; Supabase sync is optional and not implemented.
- Not tested on physical Android hardware or iOS Safari.
- Stockfish is GPL-3.0: a repository licence has not been chosen (see `THIRD_PARTY_NOTICES.md`).
