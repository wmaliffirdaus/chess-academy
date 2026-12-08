import { useEffect, useMemo, useRef, useState } from 'react';
import { CheckCircle2, Eye, Lightbulb, RotateCcw, XCircle } from 'lucide-react';
import { ChessBoard, type BoardMove } from '../ChessBoard';
import { forcedMateFirstMoves, replay, sameMove, sideToMove, sanToSquares } from '../../chess/rules';
import { Chess } from 'chess.js';
import { Inline } from '../Markdownish';

export interface LineSolverProps {
  /** Start position. The student plays the side to move. */
  fen: string;
  /** Scripted line: student, reply, student, ... If `mateIn` is set it is used only as the displayed solution. */
  line: string[];
  mateIn?: number;
  instruction: string;
  hints?: string[];
  /** Explanation of why the move/line works, shown after solving or revealing. */
  explanation: string;
  /** Specific explanations for common wrong first moves (SAN, no check symbols). */
  wrong?: Record<string, string>;
  /** Extra accepted first moves. */
  alternatives?: string[];
  onResult?: (r: { solved: boolean; firstTry: boolean; revealed: boolean }) => void;
  onNext?: () => void;
  nextLabel?: string;
  flip?: boolean;
  /** Text displayed on success. */
  successTitle?: string;
}

/** Interactive solver shared by puzzles, calculation drills, endgame challenges and opening practice positions. */
export function LineSolver({
  fen, line, mateIn, instruction, hints = [], explanation, wrong, alternatives = [], onResult, onNext, nextLabel = 'Next', flip, successTitle = 'Correct!',
}: LineSolverProps) {
  const solverColor = sideToMove(fen);
  const [pos, setPos] = useState(fen);
  const [step, setStep] = useState(0); // index into `line` of the next solver move
  const [status, setStatus] = useState<'playing' | 'solved' | 'revealed'>('playing');
  const [feedback, setFeedback] = useState<{ ok: boolean; text: string } | null>(null);
  const [hintLevel, setHintLevel] = useState(0);
  const [mistakes, setMistakes] = useState(0);
  const [last, setLast] = useState<[string, string] | null>(null);
  const [arrows, setArrows] = useState<[string, string][]>([]);
  const reported = useRef(false);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);

  // Reset when a new puzzle is loaded.
  useEffect(() => {
    setPos(fen); setStep(0); setStatus('playing'); setFeedback(null); setHintLevel(0); setMistakes(0); setLast(null); setArrows([]);
    reported.current = false;
    return () => { if (timer.current) clearTimeout(timer.current); };
  }, [fen, line]);

  const mateFirsts = useMemo(() => (mateIn ? forcedMateFirstMoves(fen, mateIn) : []), [fen, mateIn]);

  const report = (solved: boolean, revealed: boolean, mistakesNow: number) => {
    if (reported.current) return;
    reported.current = true;
    onResult?.({ solved, firstTry: solved && mistakesNow === 0 && !revealed, revealed });
  };

  const opponentReply = (fenNow: string, ply: number): string | null => {
    if (!mateIn) return line[ply] ?? null;
    // Mate puzzles: defend as stubbornly as possible - choose the reply that leaves the fewest mating continuations.
    const c = new Chess(fenNow);
    const remaining = mateIn - Math.floor(ply / 2) - 1;
    let best: { san: string; score: number } | null = null;
    for (const r of c.moves({ verbose: true })) {
      c.move(r);
      const firsts = remaining > 0 ? forcedMateFirstMoves(c.fen(), remaining) : [];
      c.undo();
      if (remaining > 0 && firsts.length === 0) continue; // this reply escapes mate: unreachable for a correct line
      const score = firsts.length;
      if (!best || score < best.score) best = { san: r.san, score };
    }
    return best?.san ?? null;
  };

  const handleMove = (m: BoardMove): boolean => {
    if (status !== 'playing') return false;
    const expected = line[step];
    const isFirst = step === 0;
    let ok = false;
    if (mateIn) {
      const stepMate = mateIn - step / 2;
      const c = new Chess(pos);
      c.move(m.san);
      ok = c.isCheckmate() || (stepMate > 1 && forcedMateFirstMoves(pos, stepMate).some((s) => sameMove(s, m.san)));
    } else {
      ok = sameMove(m.san, expected) || (isFirst && alternatives.some((a) => sameMove(a, m.san)));
    }
    if (!ok) {
      const key = m.san.replace(/[+#]/g, '');
      const m2 = mistakes + 1;
      setMistakes(m2);
      setFeedback({
        ok: false,
        text: wrong?.[key] ?? `${m.san} is not the strongest move here. ${m2 >= 2 ? 'Try the hint, or reveal the solution.' : 'Look again at the position and try another idea.'}`,
      });
      return false; // snap the piece back
    }
    const next = m.fenAfter;
    setPos(next); setLast([m.from, m.to]); setArrows([]); setFeedback(null);
    const c = new Chess(next);
    const finished = c.isCheckmate() || c.isGameOver() || (!mateIn && step + 1 >= line.length) || (mateIn !== undefined && c.isCheckmate());
    if (finished) {
      setStatus('solved'); setStep(step + 1);
      report(true, false, mistakes);
      return true;
    }
    const reply = opponentReply(next, step + 1);
    if (!reply) { setStatus('solved'); report(true, false, mistakes); return true; }
    setStep(step + 1);
    timer.current = setTimeout(() => {
      const c2 = new Chess(next);
      const mv = c2.move(reply);
      setPos(c2.fen()); setLast([mv.from, mv.to]);
      const nextStep = step + 2;
      setStep(nextStep);
      if (!mateIn && nextStep >= line.length) { setStatus('solved'); report(true, false, mistakes); }
    }, 450);
    return true;
  };

  const reveal = () => {
    if (status !== 'playing') return;
    // Play out the remaining scripted line instantly.
    let cur = pos;
    const rest = (mateIn ? [mateFirsts[0] ?? line[step]] : line.slice(step));
    try {
      const r = replay(rest.filter(Boolean) as string[], cur);
      cur = r.fens[r.fens.length - 1];
      const lm = r.moves[r.moves.length - 1];
      setPos(cur); setLast(lm ? [lm.from, lm.to] : null);
    } catch { /* keep position */ }
    setStatus('revealed'); setFeedback(null);
    report(false, true, mistakes);
  };

  const retry = () => {
    setPos(fen); setStep(0); setStatus('playing'); setFeedback(null); setLast(null); setArrows([]); reported.current = false;
  };

  const showHint = () => {
    const level = Math.min(hintLevel + 1, 2);
    setHintLevel(level);
    if (level >= 2) {
      const first = mateIn ? mateFirsts[0] ?? line[step] : line[step];
      const sq = sanToSquares(pos, first);
      if (sq) setArrows([[sq.from, sq.from]]); // highlights the piece to move without giving the target
    }
  };

  const hintText = hintLevel === 0 ? null : hintLevel === 1 ? (hints[0] ?? 'Look for checks, captures and threats first.') : (hints[1] ?? hints[0] ?? 'The piece to move is circled on the board.');

  return (
    <div className="grid gap-4 md:grid-cols-[minmax(0,1fr)_minmax(0,22rem)] md:items-start">
      <ChessBoard
        fen={pos} orientation={flip ? (solverColor === 'w' ? 'black' : 'white') : solverColor === 'w' ? 'white' : 'black'}
        canMove={status === 'playing' ? solverColor : 'none'} onMove={handleMove} lastMove={last}
        highlights={arrows.map((a) => a[0])} label="Puzzle board"
      />
      <div className="flex flex-col gap-3">
        <div className="card p-4">
          <p className="eyebrow mb-1">{solverColor === 'w' ? 'White' : 'Black'} to move</p>
          <p className="text-[.98rem]"><Inline text={instruction} /></p>
        </div>

        {hintText && status === 'playing' && (
          <div className="callout" role="status"><Lightbulb size={15} className="mr-1 inline" aria-hidden="true" /> <Inline text={hintText} /></div>
        )}
        {feedback && !feedback.ok && (
          <div className="feedback-bad flex items-start gap-2 rounded-xl p-3 text-[.95rem]" role="alert" data-testid="feedback-bad">
            <XCircle size={18} className="mt-0.5 shrink-0" aria-hidden="true" /> <span><Inline text={feedback.text} /></span>
          </div>
        )}
        {status !== 'playing' && (
          <div className={`${status === 'solved' ? 'feedback-ok' : 'card'} rounded-xl p-3 text-[.95rem]`} role="status" data-testid="feedback-solved">
            <p className="mb-1 flex items-center gap-2 font-bold">
              {status === 'solved' ? <><CheckCircle2 size={18} aria-hidden="true" /> {successTitle}</> : <><Eye size={18} aria-hidden="true" /> Solution</>}
            </p>
            <p className="mb-1 text-[.88rem] opacity-80">Line: <span className="san">{line.join(' ')}</span></p>
            <p><Inline text={explanation} /></p>
          </div>
        )}

        <div className="flex flex-wrap gap-2">
          {status === 'playing' && (
            <>
              <button className="btn btn-ghost btn-sm" onClick={showHint} disabled={hintLevel >= 2}><Lightbulb size={16} aria-hidden="true" /> Hint</button>
              <button className="btn btn-ghost btn-sm" onClick={reveal}><Eye size={16} aria-hidden="true" /> Show solution</button>
            </>
          )}
          {status !== 'playing' && (
            <>
              <button className="btn btn-ghost btn-sm" onClick={retry}><RotateCcw size={16} aria-hidden="true" /> Try again</button>
              {onNext && <button className="btn btn-primary btn-sm" onClick={onNext}>{nextLabel}</button>}
            </>
          )}
        </div>
      </div>
    </div>
  );
}
