import { defaultPieces } from 'react-chessboard';

const GOLD = '#c9ac76';

export function LogoMark({ size = 36 }: { size?: number }) {
  return (
    <span aria-hidden="true" className="inline-flex shrink-0 items-center justify-center rounded-lg bg-graphite" style={{ width: size, height: size }}>
      <span style={{ width: size * 0.82, height: size * 0.82, display: 'block'}}>
        {defaultPieces.wN({ fill: GOLD, svgStyle: { width: '100%', height: '100%' } })}
      </span>
    </span>
  );
}

export function Logo({ compact = false }: { compact?: boolean }) {
  return (
    <span className="inline-flex items-center gap-2.5">
      <LogoMark />
      {!compact && (
        <span className="leading-tight">
          <span className="block display text-[1.1rem] text-white">Chess Academy</span>
        </span>
      )}
    </span>
  );
}
