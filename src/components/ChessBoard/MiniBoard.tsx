import { memo, useMemo } from 'react';
import { pieces } from './pieces';

/** Reads the piece-placement field of a FEN into 64 squares, a8 first. */
function squaresOf(fen: string): (string | null)[] {
  return fen.split(' ')[0].split('/').flatMap((rank) =>
    [...rank].flatMap((ch) => (/\d/.test(ch) ? Array<null>(Number(ch)).fill(null) : [`${ch === ch.toUpperCase() ? 'w' : 'b'}${ch.toUpperCase()}`])),
  );
}

/** A small, static picture of a position for lists and previews. Decorative: the text beside it carries the meaning. */
export const MiniBoard = memo(function MiniBoard({ fen, flip = false, className = '' }: { fen: string; flip?: boolean; className?: string }) {
  const squares = useMemo(() => { const s = squaresOf(fen); return flip ? s.reverse() : s; }, [fen, flip]);
  return (
    <span className={`mini-board ${className}`} aria-hidden="true">
      {squares.map((p, i) => (
        <span key={i} className={(Math.floor(i / 8) + i) % 2 ? 'dk' : ''}>{p && pieces[p]({ svgStyle: { display: 'block', width: '100%', height: '100%' } })}</span>
      ))}
    </span>
  );
});
