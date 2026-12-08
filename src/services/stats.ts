import type { Progress } from './storage';

export function accuracyStats(p: Progress) {
  const puzzles = Object.values(p.puzzles);
  const solved = puzzles.filter((x) => x.solved);
  const attemptsTotal = puzzles.reduce((a, x) => a + x.attempts, 0);
  const puzzleAccuracy = puzzles.length ? Math.round((solved.length / Math.max(1, attemptsTotal)) * 100) : null;
  const quizzes = Object.values(p.quizzes);
  const quizAverage = quizzes.length ? Math.round((quizzes.reduce((a, q) => a + q.best, 0) / quizzes.length) * 100) : null;
  return { puzzlesSolved: solved.length, puzzleAccuracy, quizAverage };
}
