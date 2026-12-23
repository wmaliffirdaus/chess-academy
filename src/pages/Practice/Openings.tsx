import { Link } from 'react-router-dom';
import { useState } from 'react';
import { ChevronRight } from 'lucide-react';
import { LevelMark } from '../../components/Level/LevelMark';
import { MiniBoard } from '../../components/ChessBoard/MiniBoard';
import { PageHeader } from '../../components/PageHeader';
import { openings } from '../../data/openings';
import { replay } from '../../chess/rules';
import { useProgress } from '../../services/storage';

export default function Openings() {
  const p = useProgress();
  const [side, setSide] = useState<'white' | 'black'>('white');
  const list = openings.filter((o) => o.side === side);
  return (
    <div>
      <PageHeader title="Opening training" eyebrow="Practice" back={{ to: '/practice', label: 'Practice' }}>
        Two repertoires of five openings each. Explore the moves and ideas, then train: play your side from memory and learn why each move is chosen.
      </PageHeader>
      <div className="tabs" role="tablist" aria-label="Repertoire side">
        {(['white', 'black'] as const).map((s) => (
          <button key={s} role="tab" aria-selected={side === s} className="tab" onClick={() => setSide(s)}>{s === 'white' ? 'White repertoire' : 'Black repertoire'}</button>
        ))}
      </div>
      <ul className="ledger" data-testid="opening-list">
        {list.map((o) => {
          const r = p.openings[o.id];
          return (
            <li key={o.id}>
              <Link to={`/practice/openings/${o.id}`} className="ledger-row">
                <MiniBoard fen={replay(o.startMoves).fens.at(-1)!} flip={side === 'black'} className="w-24 sm:w-28" />
                <div className="min-w-0 flex-1">
                <div className="mb-1 flex items-center justify-between gap-2"><span className="text-xs font-semibold text-slate-ink">{o.eco}</span><LevelMark level={o.level} /></div>
                <h2 className="text-[1.05rem]">{o.name}</h2>
                <p className="san mb-1.5 text-sm">{o.startMoves.join(' ')}</p>
                <p className="muted mb-1.5 text-[.9rem]">{o.summary}</p>
                <p className="muted flex items-center justify-between text-xs">
                  <span>{r ? `${r.completed} clean ${r.completed === 1 ? 'run' : 'runs'} · ${r.runs} attempts` : 'Not trained yet'}</span><ChevronRight size={16} aria-hidden="true" />
                </p>
                </div>
              </Link>
            </li>
          );
        })}
      </ul>
    </div>
  );
}
