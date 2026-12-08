import type { PredictionCandidate } from '../../data/types';

const VERDICT = {
  best: { label: 'Best', cls: 'chip-success' },
  playable: { label: 'Playable', cls: 'chip-gold' },
  weak: { label: 'Weak', cls: 'chip-danger' },
} as const;

/** Visual tree: the position at the root, one branch per candidate move, each followed by the best continuation. */
export function VariationTree({ candidates, startFullmove, blackToMove }: { candidates: PredictionCandidate[]; startFullmove: number; blackToMove: boolean }) {
  const numbered = (line: string[]) => line.map((san, i) => {
    const ply = i + (blackToMove ? 1 : 0);
    const n = startFullmove + Math.floor(ply / 2);
    const prefix = ply % 2 === 0 ? `${n}.` : (i === 0 ? `${n}…` : '');
    return { san, prefix };
  });
  return (
    <div className="card p-3" data-testid="variation-tree" aria-label="Variation tree">
      <p className="mb-2 flex items-center gap-2 text-sm font-bold"><span className="inline-block h-3 w-3 rounded-full bg-graphite" aria-hidden="true" /> Current position</p>
      <ul className="ml-1.5 border-l-2 border-line pl-4">
        {candidates.map((c) => {
          const v = VERDICT[c.verdict];
          return (
            <li key={c.san} className="relative mb-3 last:mb-0">
              <span className="absolute -left-4 top-3 h-0.5 w-3 bg-line" aria-hidden="true" />
              <div className={`chip mb-1 !rounded-lg !px-2 !py-1 text-sm font-bold ${v.cls}`}>
                <span className="san">{c.san}</span><span className="text-xs font-semibold">{v.label}</span>
              </div>
              <ol className="ml-3 flex flex-wrap items-center gap-x-1 gap-y-1 border-l-2 border-line pl-3 text-sm">
                {numbered(c.line).slice(1).map((m, i) => (
                  <li key={i} className="flex items-center gap-1"><span className="muted text-xs">{m.prefix}</span><span className="san rounded bg-mist px-1.5 py-0.5">{m.san}</span>{i < c.line.length - 2 && <span className="text-slate" aria-hidden="true">→</span>}</li>
                ))}
              </ol>
              <p className="muted ml-3 mt-1 text-[.85rem]">{c.why}</p>
            </li>
          );
        })}
      </ul>
    </div>
  );
}
