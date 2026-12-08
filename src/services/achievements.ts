import type { Progress } from './storage';

export interface Achievement { id: string; title: string; description: string; earned: boolean; progress: string }

const count = (r: Record<string, { solved: boolean }>) => Object.values(r).filter((x) => x.solved).length;

export function achievements(p: Progress): Achievement[] {
  const lessons = Object.values(p.lessons).filter((l) => l.done).length;
  const puzzles = count(p.puzzles);
  const openingsLearned = Object.values(p.openings).filter((o) => o.completed > 0).length;
  const endgames = count(p.endgames);
  const predictionsDone = Object.values(p.predictions).filter((x) => x.score >= Math.ceil(x.max * 0.7)).length;
  const mk = (id: string, title: string, description: string, have: number, need: number): Achievement => ({
    id, title, description, earned: have >= need, progress: `${Math.min(have, need)}/${need}`,
  });
  return [
    mk('first-lesson', 'First Lesson Completed', 'Complete any lesson in the curriculum.', lessons, 1),
    mk('tactical-beginner', 'Tactical Beginner', 'Solve 5 tactical puzzles.', puzzles, 5),
    mk('opening-explorer', 'Opening Explorer', 'Complete the guided trainer for 3 different openings.', openingsLearned, 3),
    mk('endgame-student', 'Endgame Student', 'Solve 3 endgame challenges.', endgames, 3),
    mk('prediction-expert', 'Prediction Expert', 'Score 70% or better on 5 Think Like Your Opponent exercises.', predictionsDone, 5),
    mk('chess-analyst', 'Chess Analyst', 'Analyse a complete game and review its critical moments.', p.analysedGames, 1),
  ];
}
