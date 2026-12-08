# Chess Academy — Development Status

Source of truth: `Chess_Academy_Master_Development_Prompt.pdf`. Updated after every phase.

## Phase checklist
| Phase | Scope | Status |
|---|---|---|
| 1 Foundation | architecture, design system, navigation, dashboard, storage | DONE (Home, Learn shell, nav; Practice/Play/Profile pages arrive with their phases) |
| 2 Chess core | board, chess.js validation, special moves, tests | DONE (board, free play, PGN/FEN, 18 rules tests incl. perft) |
| 3 Curriculum | 12 modules | IN PROGRESS: module 1 of 12 written |
| 4 Training | puzzles, openings, endgames, prediction, calculation | TODO |
| 5 Advanced | Stockfish play, analysis, progress, assessments | TODO (quiz/assessment engine already built) |
| 6 Mobile | PWA + offline | TODO (plugin configured, icons generated) |
| 7 Release | QA, build, GitHub, deploy | TODO |

## Testing results
- `npm test`: rules + content verification (every FEN valid, every SAN line replays legally, mate answers complete).

## Known bugs / limitations
- none recorded yet

## Next tasks
- Modules 2–12, puzzle library, openings, endgames, prediction trainer, computer opponent, analysis.
