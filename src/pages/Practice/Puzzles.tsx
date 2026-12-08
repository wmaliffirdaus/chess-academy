import { useMemo } from 'react';
import { useSearchParams } from 'react-router-dom';
import { PageHeader } from '../../components/PageHeader';
import { SolverTrainer, type TrainerItem } from '../../components/Practice/SolverTrainer';
import { puzzles } from '../../data/puzzles';
import type { PuzzleCategory } from '../../data/types';
import { actions, useProgress } from '../../services/storage';

const GROUPS: { id: PuzzleCategory; label: string; hint: string }[] = [
  { id: 'fork', label: 'Forks', hint: 'Which move attacks two things at once?' },
  { id: 'pin', label: 'Pins', hint: 'Is a piece stuck in front of something more valuable?' },
  { id: 'skewer', label: 'Skewers', hint: 'Attack the valuable piece so it must move and exposes the one behind.' },
  { id: 'discovered', label: 'Discovered', hint: 'Which piece can move to uncover an attack from another?' },
  { id: 'double-attack', label: 'Double attack', hint: 'Look for one move that creates two threats.' },
  { id: 'mate-in-1', label: 'Mate in 1', hint: 'Check every check. One of them is mate.' },
  { id: 'mate-in-2', label: 'Mate in 2', hint: 'Start with a forcing check; ask where the king can run.' },
  { id: 'mate-in-3', label: 'Mate in 3', hint: 'Use checks to drive the king toward your pieces.' },
  { id: 'defence', label: 'Defence', hint: 'What does your opponent threaten? Deal with that first.' },
  { id: 'win-material', label: 'Win material', hint: 'Which enemy pieces are loose, pinned or overloaded?' },
];

export default function Puzzles() {
  const p = useProgress();
  const [params] = useSearchParams();
  const items: TrainerItem[] = useMemo(() => puzzles.map((z) => ({
    id: z.id, title: z.title, level: z.level, group: z.category, fen: z.fen ?? '', line: z.solution, instruction: z.instruction,
    explanation: z.explanation, mateIn: z.mateIn, alternatives: z.alternatives,
    hints: ['Look for checks, captures and threats first.', GROUPS.find((g) => g.id === z.category)?.hint ?? 'Think about what each side threatens.'],
  })), []);
  const solved = (id: string) => !!p.puzzles[id]?.solved;
  const total = puzzles.length; const done = puzzles.filter((z) => solved(z.id)).length;
  const firstTry = puzzles.filter((z) => p.puzzles[z.id]?.firstTry && solved(z.id)).length;

  return (
    <div>
      <PageHeader title="Tactics trainer" eyebrow="Practice" back={{ to: '/practice', label: 'Practice' }}>
        Every puzzle has a machine-verified solution. Try the move on the board; wrong moves are explained, and you can ask for a hint at any time.
      </PageHeader>
      <div className="card mb-4 flex flex-wrap gap-x-6 gap-y-1 p-3 text-sm" data-testid="puzzle-stats">
        <span><strong>{done}</strong>/{total} solved</span>
        <span><strong>{firstTry}</strong> solved first try</span>
        <span>Accuracy <strong>{done ? Math.round((firstTry / done) * 100) : 0}%</strong></span>
      </div>
      <SolverTrainer
        items={items} solved={solved} initialId={params.get('id')}
        groups={GROUPS.map((g) => ({ id: g.id, label: g.label }))}
        onResult={(id, r) => { if (r.solved || r.revealed) actions.recordPuzzle(id, r.solved, r.firstTry); }}
      />
    </div>
  );
}
