import { useEffect, useRef, useState } from 'react';
import { CheckCircle2, ChevronLeft, ChevronRight, Eye, Lightbulb, Pause, Play, RotateCcw, XCircle } from 'lucide-react';
import { ChessBoard, type BoardMove } from '../ChessBoard';
import { forcedMateFirstMoves, replay, sameMove, sideToMove, sanToSquares, type Move } from '../../chess/rules';
import { Chess } from 'chess.js';
import { Inline } from '../Markdownish';

interface Solution { fens: string[]; moves: Move[]; sans: string[] }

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
  /** True while every move played so far is the stored (test-verified) solution line: then nothing needs to be searched. */
  const [onScript, setOnScript] = useState(true);
  const reported = useRef(false);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);
  /** Bumped whenever the exercise is reset or the solution is revealed, so a stale opponent-reply timer can never touch the board. */
  const generation = useRef(0);
  const [solution, setSolution] = useState<Solution | null>(null);
  const [viewPly, setViewPly] = useState(0);
  const [autoplay, setAutoplay] = useState(false);

  const cancelPending = () => {
    generation.current += 1;
    if (timer.current) { clearTimeout(timer.current); timer.current = null; }
  };
  const resetAll = () => {
    cancelPending();
    setPos(fen); setStep(0); setStatus('playing'); setFeedback(null); setHintLevel(0); setMistakes(0); setLast(null); setArrows([]);
    setSolution(null); setViewPly(0); setAutoplay(false); setOnScript(true);
    reported.current = false;
  };

  // Reset when a genuinely different exercise is loaded. Keyed on the line's *content*: callers often pass a fresh array
  // each render, and depending on its identity would silently wipe the solver (and the revealed solution) on every re-render.
  const lineKey = line.join('|');
  useEffect(() => {
    resetAll();
    return () => { if (timer.current) clearTimeout(timer.current); };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [fen, lineKey]);


  const report = (solved: boolean, revealed: boolean, mistakesNow: number) => {
    if (reported.current) return;
    reported.current = true;
    onResult?.({ solved, firstTry: solved && mistakesNow === 0 && !revealed, revealed });
  };

  /**
   * A defender reply that still loses to mate in `remaining` solver moves. Candidates are tried captures-first, then king moves
   * (the most natural defences), and only the chosen one is verified, so this costs one mate search rather than one per legal move.
   */
  const defenderReply = (fenNow: string, remaining: number): string | null => {
    const c = new Chess(fenNow);
    const rank = (m: { captured?: string; piece: string }) => (m.captured ? 0 : m.piece === 'k' ? 1 : 2);
    const moves = c.moves({ verbose: true }).sort((x, y) => rank(x) - rank(y));
    for (const r of moves) {
      if (remaining <= 0) return r.san;
      c.move(r);
      const ok = forcedMateFirstMoves(c.fen(), remaining).length > 0;
      c.undo();
      if (ok) return r.san;
    }
    return moves[0]?.san ?? null;
  };
  const opponentReply = (fenNow: string, ply: number, scripted: boolean): string | null => {
    if (!mateIn || scripted) return line[ply] ?? null;
    return defenderReply(fenNow, mateIn - Math.floor(ply / 2) - 1);
  };

  /** The complete solution from `fromFen`, given that `step` plies of the line are already on the board. */
  const planFrom = (fromFen: string, fromStep: number): string[] => {
    if (!mateIn || onScript) return line.slice(fromStep);
    const sans: string[] = [];
    const c = new Chess(fromFen);
    let made = Math.ceil(fromStep / 2);
    for (let guard = 0; guard < 14 && !c.isGameOver(); guard++) {
      if (c.turn() === solverColor) {
        const d = mateIn - made;
        const first = d >= 1 ? forcedMateFirstMoves(c.fen(), d)[0] : undefined;
        if (!first) break;
        c.move(first); sans.push(first); made++;
      } else {
        const reply = defenderReply(c.fen(), mateIn - made);
        if (!reply) break;
        c.move(reply); sans.push(reply);
      }
    }
    return sans;
  };

  const handleMove = (m: BoardMove): boolean => {
    if (status !== 'playing') return false;
    const expected = line[step];
    const isFirst = step === 0;
    let ok = false;
    const scripted = onScript && sameMove(m.san, expected);
    if (mateIn) {
      if (scripted) ok = true;
      else {
        const stepMate = mateIn - step / 2;
        const c = new Chess(pos);
        c.move(m.san);
        ok = c.isCheckmate() || (stepMate > 1 && forcedMateFirstMoves(pos, stepMate).some((s) => sameMove(s, m.san)));
      }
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
    const stillScripted = onScript && scripted;
    setOnScript(stillScripted);
    setPos(next); setLast([m.from, m.to]); setArrows([]); setFeedback(null);
    const c = new Chess(next);
    const finished = c.isCheckmate() || c.isGameOver() || (!mateIn && step + 1 >= line.length) || (mateIn !== undefined && c.isCheckmate());
    if (finished) {
      setStatus('solved'); setStep(step + 1);
      report(true, false, mistakes);
      return true;
    }
    const reply = opponentReply(next, step + 1, stillScripted);
    if (!reply) { setStatus('solved'); report(true, false, mistakes); return true; }
    setStep(step + 1);
    const gen = generation.current;
    timer.current = setTimeout(() => {
      if (gen !== generation.current) return; // the exercise was reset or revealed meanwhile
      timer.current = null;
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
    cancelPending(); // a pending opponent reply must never fire after the solution is shown
    setFeedback(null); setArrows([]);
    const sans = planFrom(pos, step);
    let sol: Solution = { fens: [pos], moves: [], sans: [] };
    try { const r = replay(sans, pos); sol = { fens: r.fens, moves: r.moves, sans }; } catch { /* leave the position as it is */ }
    setSolution(sol); setViewPly(0); setAutoplay(sol.moves.length > 0);
    setStatus('revealed');
    report(false, true, mistakes);
  };

  const retry = () => { resetAll(); };

  // Step through the revealed solution one move at a time.
  useEffect(() => {
    if (!solution || !autoplay) return;
    if (viewPly >= solution.moves.length) { setAutoplay(false); return; }
    const t = setTimeout(() => setViewPly((v) => v + 1), viewPly === 0 ? 500 : 900);
    return () => clearTimeout(t);
  }, [solution, autoplay, viewPly]);

  const total = solution?.moves.length ?? 0;
  const goTo = (n: number) => { setAutoplay(false); setViewPly(Math.max(0, Math.min(total, n))); };
  const shownFen = solution ? solution.fens[viewPly] : pos;
  const shownLast: [string, string] | null = solution ? (viewPly > 0 ? [solution.moves[viewPly - 1].from, solution.moves[viewPly - 1].to] : last) : last;

  /** Move-numbered labels for `sans`, continuing from the position `fromFen`. */
  const numbered = (fromFen: string, sans: string[]) => {
    const startNumber = Number(fromFen.split(' ')[5] ?? 1) || 1;
    const startBlack = fromFen.split(' ')[1] === 'b';
    return sans.map((san, i) => {
      const ply = i + (startBlack ? 1 : 0);
      const n = startNumber + Math.floor(ply / 2);
      return ply % 2 === 0 ? `${n}. ${san}` : i === 0 ? `${n}… ${san}` : san;
    });
  };

  const showHint = () => {
    const level = Math.min(hintLevel + 1, 2);
    setHintLevel(level);
    if (level >= 2) {
      const first = mateIn && !onScript ? planFrom(pos, step)[0] ?? line[step] : line[step];
      const sq = sanToSquares(pos, first);
      if (sq) setArrows([[sq.from, sq.from]]); // highlights the piece to move without giving the target
    }
  };

  const hintText = hintLevel === 0 ? null : hintLevel === 1 ? (hints[0] ?? 'Look for checks, captures and threats first.') : (hints[1] ?? hints[0] ?? 'The piece to move is circled on the board.');

  return (
    <div className="grid gap-4 md:grid-cols-[minmax(0,1fr)_minmax(0,22rem)] md:items-start">
      <ChessBoard
        fen={shownFen} orientation={flip ? (solverColor === 'w' ? 'black' : 'white') : solverColor === 'w' ? 'white' : 'black'}
        canMove={status === 'playing' ? solverColor : 'none'} onMove={handleMove} lastMove={shownLast}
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
            {status === 'revealed' && solution && solution.sans.length > 0 && (
              <div className="mb-2" data-testid="solution-player">
                <p className="mb-1.5 flex flex-wrap gap-1" aria-label="Solution moves" data-testid="solution-line">
                  {numbered(solution.fens[0], solution.sans).map((label, i) => (
                    <button key={i} type="button" onClick={() => goTo(i + 1)} aria-current={viewPly === i + 1 ? 'true' : undefined}
                      className={`san rounded-md px-2 py-1 text-sm ${viewPly === i + 1 ? 'bg-graphite text-white' : 'bg-mist hover:bg-line'}`}>{label}</button>
                  ))}
                </p>
                <div className="flex items-center gap-1.5">
                  <button className="btn btn-ghost btn-sm !px-2.5" onClick={() => goTo(viewPly - 1)} disabled={viewPly === 0} aria-label="Previous solution move"><ChevronLeft size={18} aria-hidden="true" /></button>
                  <button className="btn btn-ghost btn-sm !px-2.5" onClick={() => (autoplay ? setAutoplay(false) : (viewPly >= total && setViewPly(0), setAutoplay(true)))} aria-label={autoplay ? 'Pause' : 'Play solution'}>
                    {autoplay ? <Pause size={18} aria-hidden="true" /> : <Play size={18} aria-hidden="true" />}
                  </button>
                  <button className="btn btn-ghost btn-sm !px-2.5" onClick={() => goTo(viewPly + 1)} disabled={viewPly >= total} aria-label="Next solution move"><ChevronRight size={18} aria-hidden="true" /></button>
                  <span className="muted ml-1 text-sm" data-testid="solution-step">{viewPly}/{total}</span>
                </div>
              </div>
            )}
            {status === 'solved' && <p className="mb-1 text-[.88rem] opacity-80">Line: <span className="san">{numbered(fen, line).join(' ')}</span></p>}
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
