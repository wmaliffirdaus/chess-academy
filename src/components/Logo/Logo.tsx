import { defaultPieces } from 'react-chessboard';

export function LogoMark({ size = 36 }: { size?: number }) {
  return (
    <span aria-hidden="true" className="inline-flex shrink-0 items-center justify-center rounded-[10px] bg-graphite" style={{ width: size, height: size }}>
      <span style={{ width: size * 0.82, height: size * 0.82, display: 'block'}}>
        {defaultPieces.wN({ svgStyle: { width: '100%', height: '100%' } })}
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
          <span className="block text-[1.05rem] font-bold tracking-tight text-graphite">Chess Academy</span>
          <span className="block text-[.68rem] font-semibold uppercase tracking-[.12em] text-slate-ink">Learn · Practice · Play</span>
        </span>
      )}
    </span>
  );
}
