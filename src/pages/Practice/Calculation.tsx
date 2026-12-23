import { useCallback, useMemo, useState } from 'react';
import { Chess } from 'chess.js';
import { PageHeader } from '../../components/PageHeader';
import { SolverTrainer, type TrainerItem } from '../../components/Practice/SolverTrainer';
import { calculation } from '../../data/calculation';
import { resolveFen } from '../../chess/positions';
import { actions, useProgress } from '../../services/storage';

/** Lists the side to move's forcing moves: checks first, then captures. This is the "CCT sweep" the lessons teach. */
function cctSweep(fen: string) {
  const c = new Chess(fen);
  const mv = c.moves({ verbose: true });
  return {
    checks: mv.filter((m) => m.san.includes('+') || m.san.includes('#')).map((m) => m.san),
    captures: mv.filter((m) => m.captured && !m.san.includes('+') && !m.san.includes('#')).map((m) => m.san),
  };
}

export default function Calculation() {
  const p = useProgress();
  const [sweepOn, setSweepOn] = useState(false);
  const [currentId, setCurrentId] = useState<string | null>(null);
  const items: TrainerItem[] = useMemo(() => calculation.map((e) => ({
    id: e.id, title: e.title, level: e.level, fen: resolveFen(e), line: e.line,
    instruction: e.question, explanation: e.explanation,
    hints: ['Start with checks: how many replies does each check leave the opponent?', 'A check with only one legal reply is a forced move. Calculate what follows it.'],
  })), []);
  const done = calculation.filter((e) => p.calculation[e.id]?.solved).length;
  const onCurrent = useCallback((id: string | null) => { setCurrentId(id); setSweepOn(false); }, []);
  const cur = items.find((i) => i.id === currentId);
  const sweep = sweepOn && cur ? cctSweep(cur.fen) : null;

  return (
    <div>
      <PageHeader title="Calculation training" eyebrow="Practice" back={{ to: '/practice', label: 'Practice' }}>
        Strong players calculate forcing moves first: <strong>C</strong>hecks, <strong>C</strong>aptures, <strong>T</strong>hreats. Use the CCT sweep, pick your candidate, then play the line.
      </PageHeader>
      <p className="muted mb-4 text-sm tabular-nums"><strong>{done}</strong>/{calculation.length} exercises solved</p>
      <details className="card mb-4 p-3 text-sm">
        <summary className="cursor-pointer font-semibold">CCT checklist: what to do before every move</summary>
        <ol className="muted mt-2 list-decimal space-y-1 pl-5">
          <li><strong>Checks:</strong> list every check you have. Which ones leave only one reply?</li>
          <li><strong>Captures:</strong> list every capture. What is defended and what is not?</li>
          <li><strong>Threats:</strong> which quiet moves threaten mate or material? What does your opponent threaten in return?</li>
          <li>Calculate each forcing line to the end and check the final position before you move.</li>
        </ol>
      </details>
      <SolverTrainer
        items={items} solved={(id) => !!p.calculation[id]?.solved}
        onCurrent={onCurrent}
        onResult={(id, r) => { if (r.solved || r.revealed) actions.recordCalculation(id, r.solved); }}
      />
      <div className="mt-4">
        <button className="btn btn-ghost btn-sm" onClick={() => setSweepOn((v) => !v)} aria-pressed={sweepOn}>
          {sweepOn ? 'Hide' : 'Show'} CCT sweep for this position
        </button>
        {sweep && (
          <div className="callout mt-2 text-sm" role="status" data-testid="cct-sweep">
            <p><strong>Checks:</strong> {sweep.checks.length ? sweep.checks.join(', ') : 'none'}</p>
            <p><strong>Captures:</strong> {sweep.captures.length ? sweep.captures.join(', ') : 'none'}</p>
            <p className="muted mt-1">The solution is one of the forcing moves above. Calculate each before choosing.</p>
          </div>
        )}
      </div>
    </div>
  );
}
