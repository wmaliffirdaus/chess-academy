import { formatEval } from '../../chess/analysis';

/** Evaluation over the game from White's point of view. Click or tap anywhere to jump to that move. */
export function EvalGraph({ evals, ply, onSelect, critical = [] }: { evals: number[]; ply: number; onSelect: (ply: number) => void; critical?: number[] }) {
  const W = 300, H = 80, CAP = 600;
  const n = Math.max(1, evals.length - 1);
  const x = (i: number) => (i / n) * W;
  const y = (v: number) => H / 2 - (Math.max(-CAP, Math.min(CAP, v)) / CAP) * (H / 2 - 4);
  const pts = evals.map((v, i) => `${x(i).toFixed(1)},${y(v).toFixed(1)}`).join(' ');
  const area = `0,${H / 2} ${pts} ${W},${H / 2}`;
  return (
    <figure className="card p-3" data-testid="eval-graph">
      <figcaption className="mb-1 flex justify-between text-xs font-semibold"><span>Evaluation</span><span className="muted">{formatEval(evals[Math.min(ply, evals.length - 1)] ?? 0)} (White's view)</span></figcaption>
      <svg viewBox={`0 0 ${W} ${H}`} className="w-full touch-manipulation" role="img" aria-label="Evaluation graph. Higher means better for White."
        onClick={(e) => { const r = e.currentTarget.getBoundingClientRect(); onSelect(Math.round(((e.clientX - r.left) / r.width) * n)); }}>
        <rect width={W} height={H} fill="#f1f3f2" rx="6" />
        <polygon points={area} fill="#657d8c" opacity=".25" />
        <line x1="0" x2={W} y1={H / 2} y2={H / 2} stroke="#657d8c" strokeDasharray="3 3" strokeWidth=".8" />
        <polyline points={pts} fill="none" stroke="#303b43" strokeWidth="1.6" />
        {critical.map((c) => <circle key={c} cx={x(c)} cy={y(evals[c])} r="3.2" fill="#b96868" />)}
        <line x1={x(ply)} x2={x(ply)} y1="0" y2={H} stroke="#b99a62" strokeWidth="1.5" />
      </svg>
    </figure>
  );
}
