import { useMemo } from 'react';
import { PageHeader } from '../../components/PageHeader';
import { SolverTrainer, type TrainerItem } from '../../components/Practice/SolverTrainer';
import { endgames } from '../../data/endgames';
import { actions, useProgress } from '../../services/storage';

export default function Endgames() {
  const p = useProgress();
  const items: TrainerItem[] = useMemo(() => endgames.map((e) => ({
    id: e.id, title: e.title, level: e.level, fen: e.fen, line: e.line, hints: e.hints, wrong: e.wrong, alternatives: e.alternatives,
    badge: e.goal === 'win' ? 'Goal: win' : 'Goal: draw', group: e.goal,
    instruction: `**${e.theme}.** ${e.idea} ${e.goal === 'win' ? 'Find the winning move.' : 'Find the move that holds the draw.'}`,
    explanation: e.explanation,
  })), []);
  const done = endgames.filter((e) => p.endgames[e.id]?.solved).length;
  return (
    <div>
      <PageHeader title="Endgame challenges" eyebrow="Practice" back={{ to: '/practice', label: 'Practice' }}>
        Classic endings, each verified against a chess engine: the first move is the best one and the result (win or draw) is what the goal says.
      </PageHeader>
      <p className="muted mb-4 text-sm tabular-nums"><strong>{done}</strong>/{endgames.length} endgames solved</p>
      <SolverTrainer
        items={items} solved={(id) => !!p.endgames[id]?.solved}
        groups={[{ id: 'win', label: 'Win it' }, { id: 'draw', label: 'Hold the draw' }]}
        onResult={(id, r) => { if (r.solved || r.revealed) actions.recordEndgame(id, r.solved); }}
      />
    </div>
  );
}
