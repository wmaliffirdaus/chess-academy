import { explainEval, formatEval } from '../../chess/analysis';

/** Share of the evaluation bar that belongs to White (0..1): a smooth curve, so +1 and +10 are both readable. */
export const whiteShare = (cp: number) => 1 / (1 + Math.exp(-0.0035 * Math.max(-1500, Math.min(1500, cp))));

/** Slim horizontal bar showing who is ahead (White's share grows from the left). The number itself is shown next to it. */
export function EvalBar({ cp }: { cp: number }) {
  const share = whiteShare(cp) * 100;
  return (
    <div className="mb-1.5 flex h-2.5 overflow-hidden rounded-full border border-line bg-graphite"
      role="img" aria-label={`Evaluation ${formatEval(cp)}. ${explainEval(cp)}`} data-testid="eval-bar">
      <div className="h-full bg-white transition-[width] duration-200" style={{ width: `${share}%` }} />
    </div>
  );
}
