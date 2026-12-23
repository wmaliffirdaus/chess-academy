import { useEffect, useMemo, useState } from 'react';
import { CheckCircle2, Circle, ChevronLeft, ChevronRight } from 'lucide-react';
import { LineSolver } from '../Puzzle/LineSolver';
import { LevelMark } from '../Level/LevelMark';
import type { Level } from '../../data/types';

export interface TrainerItem {
  id: string; title: string; level: Level; group?: string; fen: string; line: string[];
  instruction: string; explanation: string; hints?: string[]; wrong?: Record<string, string>;
  alternatives?: string[]; mateIn?: number; badge?: string;
}

interface Props {
  items: TrainerItem[];
  solved: (id: string) => boolean;
  onResult: (id: string, r: { solved: boolean; firstTry: boolean; revealed: boolean }) => void;
  groups?: { id: string; label: string }[];
  initialId?: string | null;
  emptyText?: string;
  onCurrent?: (id: string | null) => void;
}

/** List + solver shared by the puzzle, endgame and calculation trainers. */
export function SolverTrainer({ items, solved, onResult, groups, initialId, emptyText = 'Nothing matches these filters.', onCurrent }: Props) {
  const [group, setGroup] = useState<string>('all');
  const [level, setLevel] = useState<Level | 'all'>('all');
  const [current, setCurrent] = useState<string | null>(initialId ?? null);
  const [showList, setShowList] = useState(false);

  const filtered = useMemo(() => items.filter((i) => (group === 'all' || i.group === group) && (level === 'all' || i.level === level)), [items, group, level]);
  const selected = filtered.find((i) => i.id === current) ?? items.find((i) => i.id === current && current === initialId) ?? filtered.find((i) => !solved(i.id)) ?? filtered[0];
  const idx = selected ? filtered.findIndex((i) => i.id === selected.id) : -1;
  const solvedCount = filtered.filter((i) => solved(i.id)).length;

  useEffect(() => { if (initialId) setCurrent(initialId); }, [initialId]);
  const selectedId = selected?.id ?? null;
  useEffect(() => { onCurrent?.(selectedId); }, [selectedId, onCurrent]);

  const go = (d: number) => {
    if (!filtered.length) return;
    const n = filtered[(Math.max(idx, 0) + d + filtered.length) % filtered.length];
    setCurrent(n.id);
  };
  const next = () => {
    if (!filtered.length) return;
    const after = [...filtered.slice(idx + 1), ...filtered.slice(0, idx)].find((i) => !solved(i.id));
    setCurrent((after ?? filtered[(idx + 1) % filtered.length]).id);
  };

  return (
    <div>
      {groups && <div className="chip-row mb-2" role="group" aria-label="Filters">
            <button className={`chip ${group === 'all' ? 'chip-active' : ''}`} onClick={() => setGroup('all')} aria-pressed={group === 'all'}>All</button>
            {groups.map((g) => <button key={g.id} className={`chip ${group === g.id ? 'chip-active' : ''}`} onClick={() => setGroup(g.id)} aria-pressed={group === g.id}>{g.label}</button>)}
      </div>}
      <div className="chip-row" role="group" aria-label="Difficulty">
        {(['all', 'beginner', 'intermediate', 'advanced'] as const).map((l) => (
          <button key={l} className={`chip ${level === l ? 'chip-active' : ''}`} onClick={() => setLevel(l)} aria-pressed={level === l}>{l === 'all' ? 'Any level' : l[0].toUpperCase() + l.slice(1)}</button>
        ))}
      </div>

      {!selected ? <p className="card muted p-4">{emptyText}</p> : (
        <>
          <div className="mb-4 mt-4 flex items-center gap-2">
            <button className="btn btn-ghost btn-sm !px-2" onClick={() => go(-1)} aria-label="Previous"><ChevronLeft size={18} /></button>
            <div className="min-w-0 flex-1 text-center">
              <p className="display truncate text-lg" data-testid="trainer-title">{selected.title}</p>
              <p className="muted flex items-center justify-center gap-2 text-xs"><span className="tabular-nums">{idx + 1} of {filtered.length}</span><LevelMark level={selected.level} />{selected.badge && <span className="chip ml-1">{selected.badge}</span>}</p>
            </div>
            <button className="btn btn-ghost btn-sm !px-2" onClick={() => go(1)} aria-label="Next"><ChevronRight size={18} /></button>
          </div>
          <LineSolver
            key={selected.id} fen={selected.fen} line={selected.line} mateIn={selected.mateIn} instruction={selected.instruction}
            hints={selected.hints} explanation={selected.explanation} wrong={selected.wrong} alternatives={selected.alternatives}
            onResult={(r) => onResult(selected.id, r)} onNext={next} nextLabel="Next exercise"
          />
        </>
      )}

      <div className="mt-6 flex flex-wrap items-center gap-3">
      <button className="btn btn-ghost btn-sm" onClick={() => setShowList((s) => !s)} aria-expanded={showList}>{showList ? 'Hide' : 'Show'} all exercises</button>
      <span className="muted text-sm tabular-nums" data-testid="trainer-count">{solvedCount}/{filtered.length} solved</span>
      </div>
      {showList && (
        <ul className="mt-2 grid gap-1.5 sm:grid-cols-2">
          {filtered.map((i) => (
            <li key={i.id}>
              <button className={`card flex w-full items-center gap-2 p-2.5 text-left text-sm ${i.id === selected?.id ? 'border-slate' : ''}`} onClick={() => { setCurrent(i.id); window.scrollTo({ top: 0, behavior: 'smooth' }); }}>
                {solved(i.id) ? <CheckCircle2 size={16} className="text-success" aria-label="Solved" /> : <Circle size={16} className="text-slate" aria-label="Not solved" />}
                <span className="flex-1 truncate">{i.title}</span><LevelMark level={i.level} />
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
