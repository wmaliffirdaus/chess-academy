import { useEffect, useRef } from 'react';
import { toRows } from '../../chess/notation';

interface Props {
  sans: string[];
  ply: number;
  onSelect?: (ply: number) => void;
  blackFirst?: boolean;
  startFullmove?: number;
  /** Optional per-ply decoration (e.g. analysis marks). */
  marks?: Record<number, { label: string; tone: 'bad' | 'warn' | 'good' }>;
}

export function MoveHistory({ sans, ply, onSelect, blackFirst = false, startFullmove = 1, marks }: Props) {
  const rows = toRows(sans.map((san) => ({ san })), blackFirst, startFullmove);
  const activeRef = useRef<HTMLButtonElement | null>(null);
  const boxRef = useRef<HTMLDivElement | null>(null);
  // Keep the active move visible by scrolling the list itself. scrollIntoView would also scroll the whole page,
  // which moves the board out of sight while stepping through a game.
  useEffect(() => {
    const box = boxRef.current, el = activeRef.current;
    if (!box || !el) return;
    const top = el.offsetTop - box.offsetTop;
    if (top < box.scrollTop) box.scrollTop = top - 4;
    else if (top + el.offsetHeight > box.scrollTop + box.clientHeight) box.scrollTop = top + el.offsetHeight - box.clientHeight + 4;
  }, [ply]);

  const cell = (m: { san: string; ply: number } | undefined) => {
    if (!m) return <span />;
    const active = m.ply === ply;
    const mark = marks?.[m.ply];
    return (
      <button
        type="button" ref={active ? activeRef : undefined}
        onClick={() => onSelect?.(m.ply)} disabled={!onSelect}
        aria-current={active ? 'true' : undefined}
        className={`san min-h-9 rounded-md px-2 py-1.5 text-left text-sm ${active ? 'bg-graphite text-white' : 'hover:bg-mist'}`}
      >
        {m.san}
        {mark && (
          <span className={`ml-1 text-xs font-bold ${mark.tone === 'bad' ? 'text-danger' : mark.tone === 'warn' ? 'text-gold' : 'text-success'} ${active ? '!text-white' : ''}`}>
            {mark.label}
          </span>
        )}
      </button>
    );
  };

  return (
    <div ref={boxRef} className="card relative max-h-60 overflow-y-auto p-2" data-testid="move-history" aria-label="Move history">
      {rows.length === 0 ? (
        <p className="muted p-2 text-sm">No moves yet.</p>
      ) : (
        <div className="grid grid-cols-[2rem_1fr_1fr] items-center gap-y-0.5">
          {rows.map((r) => (
            <div key={r.num} className="contents">
              <span className="muted pl-1 text-xs">{r.num}.</span>
              {cell(r.white)}
              {cell(r.black)}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
