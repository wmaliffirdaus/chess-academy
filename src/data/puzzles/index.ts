import type { Puzzle } from '../types';

export const puzzles: Puzzle[] = [
  { id: 'p-m1-001', category: 'mate-in-1', level: 'beginner', title: 'Back-rank finish', fen: '6k1/5ppp/8/8/8/8/8/R3K3 w - - 0 1', mateIn: 1, solution: ['Ra8#'], instruction: 'White to move. Deliver checkmate in one move.', explanation: 'The black king is boxed in by its own pawns, so a rook check on the back rank is mate.' },
];

export function dailyPuzzle(date = new Date()): Puzzle {
  const day = Math.floor(Date.UTC(date.getFullYear(), date.getMonth(), date.getDate()) / 86400000);
  return puzzles[day % puzzles.length];
}
