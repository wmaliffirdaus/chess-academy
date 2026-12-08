import { Link } from 'react-router-dom';
import { useState } from 'react';
import { ChevronRight } from 'lucide-react';
import { PageHeader } from '../../components/PageHeader';
import { openings } from '../../data/openings';
import { useProgress } from '../../services/storage';

const LEVEL_CHIP = { beginner: 'chip-success', intermediate: 'chip-gold', advanced: 'chip-danger' } as const;

export default function Openings() {
  const p = useProgress();
  const [side, setSide] = useState<'white' | 'black'>('white');
  const list = openings.filter((o) => o.side === side);
  return (
    <div>
      <PageHeader title="Opening training" eyebrow="Practice" back={{ to: '/practice', label: 'Practice' }}>
        Two repertoires of five openings each. Explore the moves and ideas, then train: play your side from memory and learn why each move is chosen.
      </PageHeader>
      <div className="mb-4 flex gap-2" role="tablist" aria-label="Repertoire side">
        {(['white', 'black'] as const).map((s) => (
          <button key={s} role="tab" aria-selected={side === s} className={`btn btn-sm ${side === s ? 'btn-primary' : 'btn-ghost'}`} onClick={() => setSide(s)}>{s === 'white' ? 'White repertoire' : 'Black repertoire'}</button>
        ))}
      </div>
      <ul className="grid gap-3 md:grid-cols-2" data-testid="opening-list">
        {list.map((o) => {
          const r = p.openings[o.id];
          return (
            <li key={o.id}>
              <Link to={`/practice/openings/${o.id}`} className="card block h-full p-4 hover:border-slate">
                <div className="mb-1 flex items-center justify-between"><span className="eyebrow">{o.eco}</span><span className={`chip ${LEVEL_CHIP[o.level]}`}>{o.level}</span></div>
                <h2 className="mb-1 text-[1.05rem] font-bold">{o.name}</h2>
                <p className="san mb-2 text-sm">{o.startMoves.join(' ')}</p>
                <p className="muted mb-2 text-[.9rem]">{o.summary}</p>
                <p className="muted flex items-center justify-between text-xs">
                  <span>{r ? `${r.completed} clean ${r.completed === 1 ? 'run' : 'runs'} · ${r.runs} attempts` : 'Not trained yet'}</span><ChevronRight size={16} aria-hidden="true" />
                </p>
              </Link>
            </li>
          );
        })}
      </ul>
    </div>
  );
}
