import { useRef } from 'react';
import { formatEval, type MoveReview } from '../../chess/analysis';

interface Props {
  /** White-POV evaluation of every position; index 0 is the start position. */
  evals: number[];
  /** Currently selected position (0 = start). */
  ply: number;
  onSelect: (ply: number) => void;
  moves?: MoveReview[];
  critical?: number[];
  startFullmove?: number;
  blackFirst?: boolean;
}

const W = 320, H = 132, X0 = 30, X1 = 314, Y0 = 8, Y1 = 112;
const MID = (Y0 + Y1) / 2;
/** Smooth squash so that both small edges and decisive advantages stay visible (cp -> -1..1). */
const squash = (cp: number) => 2 / (1 + Math.exp(-0.0035 * Math.max(-1500, Math.min(1500, cp)))) - 1;
const yOf = (cp: number) => MID - squash(cp) * ((Y1 - Y0) / 2);
const MARK = { inaccuracy: '#b99a62', mistake: '#b96868', blunder: '#b96868' } as const;

/**
 * Evaluation over the game from White's point of view. White's advantage fills upwards in white, Black's downwards in dark.
 * Tap or drag anywhere to jump to that move; arrow keys step through the game.
 */
export function EvalGraph({ evals, ply, onSelect, moves = [], critical = [], startFullmove = 1, blackFirst = false }: Props) {
  const n = Math.max(1, evals.length - 1);
  const x = (i: number) => X0 + (i / n) * (X1 - X0);
  const dragging = useRef(false);
  const pts = evals.map((v, i) => `${x(i).toFixed(1)},${yOf(v).toFixed(1)}`).join(' ');
  const area = `${x(0)},${MID} ${pts} ${x(evals.length - 1)},${MID}`;
  const moveNo = (p: number) => startFullmove + Math.floor((p + (blackFirst ? 1 : 0) - 1) / 2);

  const pick = (e: React.PointerEvent<SVGSVGElement>) => {
    const r = e.currentTarget.getBoundingClientRect();
    const vx = ((e.clientX - r.left) / r.width) * W;
    onSelect(Math.max(0, Math.min(n, Math.round(((vx - X0) / (X1 - X0)) * n))));
  };
  const key = (e: React.KeyboardEvent) => {
    const d = e.key === 'ArrowRight' || e.key === 'ArrowUp' ? 1 : e.key === 'ArrowLeft' || e.key === 'ArrowDown' ? -1 : 0;
    if (e.key === 'Home') onSelect(0); else if (e.key === 'End') onSelect(n); else if (d) onSelect(Math.max(0, Math.min(n, ply + d)));
    else return;
    e.preventDefault();
  };

  const tickEvery = n > 60 ? 20 : n > 30 ? 10 : 4;
  const ticks: number[] = [];
  for (let p = tickEvery; p <= n; p += tickEvery) ticks.push(p);
  const grid = [{ cp: 300, label: '+3' }, { cp: 0, label: '0' }, { cp: -300, label: '−3' }];
  const marked = moves.filter((m) => m.cls === 'inaccuracy' || m.cls === 'mistake' || m.cls === 'blunder');
  const cur = Math.min(ply, evals.length - 1);

  return (
    <figure className="card p-3" data-testid="eval-graph">
      <figcaption className="mb-1 flex items-baseline justify-between gap-2">
        <span className="text-sm font-bold">Evaluation</span>
        <span className="muted text-xs">White&apos;s view · now {formatEval(evals[cur] ?? 0)}</span>
      </figcaption>
      <svg viewBox={`0 0 ${W} ${H}`} className="block w-full select-none rounded-md outline-none focus-visible:ring-2 focus-visible:ring-gold" style={{ touchAction: 'pan-y' }}
        role="slider" tabIndex={0} aria-label="Evaluation graph. Tap or drag to jump to a move; use the arrow keys to step."
        aria-valuemin={0} aria-valuemax={n} aria-valuenow={cur}
        aria-valuetext={cur === 0 ? 'Start position' : `Move ${moveNo(cur)}, ${moves[cur - 1]?.san ?? ''}, evaluation ${formatEval(evals[cur] ?? 0)}`}
        data-testid="eval-graph-plot" onKeyDown={key}
        onPointerDown={(e) => { dragging.current = true; e.currentTarget.setPointerCapture(e.pointerId); pick(e); }}
        onPointerMove={(e) => { if (dragging.current) pick(e); }}
        onPointerUp={() => { dragging.current = false; }} onPointerCancel={() => { dragging.current = false; }}>
        <defs>
          <clipPath id="eg-up"><rect x={X0} y={Y0} width={X1 - X0} height={MID - Y0} /></clipPath>
          <clipPath id="eg-down"><rect x={X0} y={MID} width={X1 - X0} height={Y1 - MID} /></clipPath>
        </defs>
        <rect x={X0} y={Y0} width={X1 - X0} height={Y1 - Y0} rx="4" fill="#e9eceb" />
        <polygon points={area} fill="#ffffff" clipPath="url(#eg-up)" />
        <polygon points={area} fill="#303b43" opacity=".88" clipPath="url(#eg-down)" />
        {grid.map((g) => (
          <g key={g.label}>
            <line x1={X0} x2={X1} y1={yOf(g.cp)} y2={yOf(g.cp)} stroke="#657d8c" strokeWidth={g.cp === 0 ? 1 : 0.6} strokeDasharray={g.cp === 0 ? undefined : '2 3'} opacity={g.cp === 0 ? 0.9 : 0.55} />
            <text x={X0 - 4} y={yOf(g.cp) + 3} textAnchor="end" fontSize="8.5" fill="#4a5f6d">{g.label}</text>
          </g>
        ))}
        <polyline points={pts} fill="none" stroke="#657d8c" strokeWidth="1.4" strokeLinejoin="round" />
        {ticks.map((p) => (
          <g key={p}><line x1={x(p)} x2={x(p)} y1={Y1} y2={Y1 + 3} stroke="#657d8c" strokeWidth=".8" /><text x={x(p)} y={Y1 + 12} textAnchor="middle" fontSize="8.5" fill="#4a5f6d">{moveNo(p)}</text></g>
        ))}
        <text x={X1} y={H - 1} textAnchor="end" fontSize="8" fill="#4a5f6d">move</text>
        {marked.map((m) => (
          <circle key={m.ply} cx={x(m.ply)} cy={yOf(evals[m.ply])} r={m.cls === 'blunder' ? 4 : 3} fill={MARK[m.cls as keyof typeof MARK]} stroke="#fff" strokeWidth="1" />
        ))}
        {critical.map((c) => <circle key={`c${c}`} cx={x(c)} cy={yOf(evals[c])} r="6.5" fill="none" stroke="#303b43" strokeWidth="1.2" />)}
        <line x1={x(cur)} x2={x(cur)} y1={Y0} y2={Y1} stroke="#b99a62" strokeWidth="1.6" />
        <circle cx={x(cur)} cy={yOf(evals[cur] ?? 0)} r="3.4" fill="#b99a62" stroke="#303b43" strokeWidth="1.2" />
      </svg>
      <ul className="muted mt-1.5 flex flex-wrap gap-x-3 gap-y-1 text-xs" aria-label="Legend">
        <li><span className="mr-1 inline-block h-2.5 w-2.5 rounded-full align-middle" style={{ background: '#b99a62' }} />Inaccuracy</li>
        <li><span className="mr-1 inline-block h-2.5 w-2.5 rounded-full align-middle" style={{ background: '#b96868' }} />Mistake / blunder</li>
        <li><span className="mr-1 inline-block h-3 w-3 rounded-full border-[1.5px] border-graphite align-middle" />Biggest swing</li>
      </ul>
    </figure>
  );
}
