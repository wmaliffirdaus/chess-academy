import { useEffect, useMemo, useRef, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { ChevronLeft, ChevronRight, ChevronsLeft, ChevronsRight, Cpu, Download, FlipVertical2, Square } from 'lucide-react';
import { ChessBoard, type BoardArrow } from '../../components/ChessBoard';
import { MoveHistory } from '../../components/MoveHistory/MoveHistory';
import { EvalGraph } from '../../components/Analysis/EvalGraph';
import { EvalBar } from '../../components/Analysis/EvalBar';
import { ProgressBar } from '../../components/Progress/ProgressBar';
import { Inline } from '../../components/Markdownish';
import { parsePgn } from '../../hooks/useChessGame';
import { replay, sanToSquares } from '../../chess/rules';
import { analyseGame, explainEval, formatEval, type GameAnalysis, type MoveClass } from '../../chess/analysis';
import { getEngine, type EngineHandle } from '../../chess/engine';
import { downloadText } from '../../chess/pgn';
import { actions, useProgress } from '../../services/storage';

const CLS_CHIP: Record<MoveClass, string> = { best: 'chip-success', good: 'chip-success', inaccuracy: 'chip-gold', mistake: 'chip-danger', blunder: 'chip-danger' };
const CLS_LABEL: Record<MoveClass, string> = { best: 'Best move', good: 'Good move', inaccuracy: 'Inaccuracy', mistake: 'Mistake', blunder: 'Blunder' };
/** Square tint and arrow colour for the move that was played. */
const CLS_TINT: Record<MoveClass, string> = { best: 'rgba(86,132,111,0.55)', good: 'rgba(86,132,111,0.45)', inaccuracy: 'rgba(185,154,98,0.6)', mistake: 'rgba(185,104,104,0.55)', blunder: 'rgba(185,104,104,0.65)' };
const CLS_ARROW: Record<MoveClass, string> = { best: 'rgba(86,132,111,0.9)', good: 'rgba(86,132,111,0.9)', inaccuracy: 'rgba(185,154,98,0.95)', mistake: 'rgba(185,104,104,0.95)', blunder: 'rgba(185,104,104,0.95)' };
const BEST_ARROW = 'rgba(48,59,67,0.85)';
const MARK: Partial<Record<MoveClass, { label: string; tone: 'warn' | 'bad' }>> = {
  inaccuracy: { label: '?!', tone: 'warn' }, mistake: { label: '?', tone: 'bad' }, blunder: { label: '??', tone: 'bad' },
};
const cache = new Map<string, GameAnalysis>();

const NAV = 'btn btn-ghost h-11 w-full !px-0';

export default function GameReview() {
  const { gameId } = useParams();
  const p = useProgress();
  const game = p.games.find((g) => g.id === gameId);
  const parsed = useMemo(() => { try { return game ? parsePgn(game.pgn) : null; } catch { return null; } }, [game]);
  const rep = useMemo(() => (parsed ? replay(parsed.sans, parsed.startFen) : null), [parsed]);
  const [ply, setPly] = useState(0);
  const [flip, setFlip] = useState(false);
  const [showArrows, setShowArrows] = useState(true);
  const [analysis, setAnalysis] = useState<GameAnalysis | null>(gameId ? cache.get(gameId) ?? null : null);
  const [progress, setProgress] = useState<{ done: number; total: number } | null>(null);
  const [handle, setHandle] = useState<EngineHandle | null>(null);
  const [error, setError] = useState<string | null>(null);
  const cancel = useRef({ cancelled: false });
  const stageRef = useRef<HTMLElement | null>(null);
  const total = parsed?.sans.length ?? 0;

  useEffect(() => { setPly(0); setAnalysis(gameId ? cache.get(gameId) ?? null : null); }, [gameId]);
  useEffect(() => () => { cancel.current.cancelled = true; }, []);

  // The board stage is pinned at the top, so anything scrolled into view (focus, anchors, scrollIntoView) must stop below it
  // instead of ending up hidden underneath. Track its height in the page's scroll padding.
  const hasGame = Boolean(game);
  useEffect(() => {
    const el = stageRef.current;
    if (!el) return;
    const root = document.documentElement;
    const apply = () => {
      // Only needed when content scrolls underneath a full-width stage; side by side (wide screens, landscape phones) nothing does,
      // and a padding as tall as the viewport would break sticky positioning.
      const next = el.nextElementSibling as HTMLElement | null;
      const sideBySide = !!next && next.getBoundingClientRect().left >= el.getBoundingClientRect().right - 1;
      const sticky = getComputedStyle(el).position === 'sticky' && !sideBySide && el.getBoundingClientRect().height < window.innerHeight * 0.75;
      root.style.scrollPaddingTop = sticky ? `${Math.round((parseFloat(getComputedStyle(el).top) || 0) + el.getBoundingClientRect().height + 8)}px` : '';
      root.style.scrollPaddingBottom = '5.5rem';
    };
    apply();
    const ro = new ResizeObserver(apply);
    ro.observe(el);
    window.addEventListener('resize', apply);
    return () => { ro.disconnect(); window.removeEventListener('resize', apply); root.style.scrollPaddingTop = ''; root.style.scrollPaddingBottom = ''; };
  }, [hasGame, analysis]);

  // Keyboard navigation: the board, move list and graph all follow the single `ply` state.
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const t = e.target as HTMLElement | null;
      if (t && (t.tagName === 'INPUT' || t.tagName === 'TEXTAREA' || t.tagName === 'SELECT' || t.getAttribute('role') === 'slider')) return;
      if (e.key === 'ArrowLeft') setPly((v) => Math.max(0, v - 1));
      else if (e.key === 'ArrowRight') setPly((v) => Math.min(total, v + 1));
      else if (e.key === 'Home') setPly(0);
      else if (e.key === 'End') setPly(total);
      else return;
      e.preventDefault();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [total]);

  if (!game || !parsed || !rep) {
    return <div className="card p-6"><p className="font-bold">Game not found.</p><p className="muted mt-1 text-sm">It may have been deleted, or the saved PGN could not be read.</p><Link className="btn btn-primary btn-sm mt-3" to="/play/history">Game history</Link></div>;
  }

  const review = analysis && ply > 0 ? analysis.moves[ply - 1] ?? null : null;
  const lm = ply > 0 ? rep.moves[ply - 1] : null;
  const blackFirst = parsed.startFen.split(' ')[1] === 'b';
  const startFullmove = Number(parsed.startFen.split(' ')[5] ?? 1) || 1;
  const moveLabel = (pl: number, san: string) => {
    const color = (pl - 1 + (blackFirst ? 1 : 0)) % 2 === 0 ? 'w' : 'b';
    return `${startFullmove + Math.floor((pl - 1 + (blackFirst ? 1 : 0)) / 2)}${color === 'w' ? '.' : '…'} ${san}`;
  };

  // Highlights for the selected move: the played move in a colour that reflects its quality, plus the engine's preferred move.
  const arrows: BoardArrow[] = [];
  let tint: string | undefined;
  if (review && lm) {
    tint = CLS_TINT[review.cls];
    if (showArrows) {
      arrows.push([lm.from, lm.to, CLS_ARROW[review.cls]]);
      if (review.bestSan && review.cls !== 'best') {
        const sq = sanToSquares(rep.fens[ply - 1], review.bestSan);
        if (sq && !(sq.from === lm.from && sq.to === lm.to)) arrows.push([sq.from, sq.to, BEST_ARROW]);
      }
    }
  }

  const run = async () => {
    setError(null); cancel.current = { cancelled: false }; setProgress({ done: 0, total: total + 1 });
    try {
      const h = handle ?? await getEngine(p.settings.engineEnabled ? undefined : 'basic'); setHandle(h);
      const res = await analyseGame(parsed.startFen, parsed.sans, h.engine, { movetime: 160, depth: 10, signal: cancel.current, onProgress: (done, t) => setProgress({ done, total: t }) });
      if (res) { cache.set(game.id, res); setAnalysis(res); actions.markAnalysed(game.id); }
    } catch (e) { setError(e instanceof Error ? e.message : 'Analysis failed'); }
    finally { setProgress(null); }
  };

  const counts = (color: 'w' | 'b') => {
    const mv = analysis?.moves.filter((m) => m.color === color) ?? [];
    return { inacc: mv.filter((m) => m.cls === 'inaccuracy').length, mistake: mv.filter((m) => m.cls === 'mistake').length, blunder: mv.filter((m) => m.cls === 'blunder').length, missed: mv.filter((m) => m.missedTactic).length };
  };
  const marks = analysis ? Object.fromEntries(analysis.moves.flatMap((m) => (MARK[m.cls] ? [[m.ply, MARK[m.cls]!]] : []))) : undefined;
  const evalNow = analysis ? analysis.evals[Math.min(ply, analysis.evals.length - 1)] ?? 0 : 0;
  const evalBefore = analysis && ply > 0 ? analysis.evals[ply - 1] ?? 0 : 0;

  return (
    <div>
      <div className="mb-2 flex items-center justify-between gap-2">
        <Link to="/play/history" className="muted text-sm font-semibold hover:underline">‹ Game history</Link>
        <p className="eyebrow">Game review · {game.result}</p>
      </div>
      <h1 className="mb-3 text-xl font-bold">{game.white} vs {game.black}</h1>

      <div className="review-grid">
        {/* The board stage stays pinned in view so the position is always visible while you read, scroll or tap moves. */}
        <section ref={stageRef} aria-label="Board" className="review-stage" data-testid="board-stage">
          {analysis && <EvalBar cp={evalNow} />}
          <div className="review-board">
            <ChessBoard fen={rep.fens[ply]} orientation={flip ? 'black' : 'white'} lastMove={lm ? [lm.from, lm.to] : null} lastMoveColor={tint} arrows={arrows} label="Game review board" />
          </div>
          <div className="mx-auto mt-2 grid max-w-[34rem] grid-cols-5 gap-2" role="toolbar" aria-label="Move navigation">
            <button className={NAV} onClick={() => setPly(0)} disabled={ply === 0} aria-label="Start position"><ChevronsLeft size={20} /></button>
            <button className={NAV} onClick={() => setPly(Math.max(0, ply - 1))} disabled={ply === 0} aria-label="Previous move"><ChevronLeft size={22} /></button>
            <button className={NAV} onClick={() => setPly(Math.min(total, ply + 1))} disabled={ply === total} aria-label="Next move"><ChevronRight size={22} /></button>
            <button className={NAV} onClick={() => setPly(total)} disabled={ply === total} aria-label="Latest position"><ChevronsRight size={20} /></button>
            <button className={NAV} onClick={() => setFlip((f) => !f)} aria-label="Flip board"><FlipVertical2 size={19} /></button>
          </div>
          {/* One-line verdict, pinned with the board so the current move and its quality are always visible. */}
          <div className="review-verdict mx-auto mt-2 flex min-h-9 max-w-[34rem] items-center gap-2" data-testid="move-verdict" aria-live="polite">
            <span className="san min-w-0 truncate font-bold">{ply === 0 ? 'Start position' : moveLabel(ply, parsed.sans[ply - 1])}</span>
            {review && <span className={`chip shrink-0 ${CLS_CHIP[review.cls]}`}>{CLS_LABEL[review.cls]}</span>}
            {review?.missedTactic && <span className="chip chip-gold shrink-0">Missed tactic</span>}
            {analysis && <span className="ml-auto shrink-0 text-sm font-bold" aria-label={`Evaluation ${formatEval(evalNow)}`}>{formatEval(evalNow)}</span>}
          </div>
        </section>

        <div className="flex min-w-0 flex-col gap-3">
          {/* Explanation panel: always beside or below the board, never on top of it. */}
          <section className="card p-3" aria-label="Move explanation" data-testid="move-review">
            {review ? (
              <>
                <div className="review-card-head mb-1.5 flex-wrap items-center gap-2">
                  <span className="san text-lg font-bold">{moveLabel(ply, review.san)}</span>
                  <span className={`chip ${CLS_CHIP[review.cls]}`}>{CLS_LABEL[review.cls]}</span>
                  {review.missedTactic && <span className="chip chip-gold">Missed tactic</span>}
                  <span className="ml-auto text-sm font-bold">{formatEval(evalNow)}</span>
                </div>
                <p className="text-[.95rem]"><Inline text={review.explanation} /></p>
                {review.bestSan && review.cls !== 'best' && review.bestSan.replace(/[+#]/g, '') !== review.san.replace(/[+#]/g, '') && (
                  <p className="mt-2 rounded-lg bg-mist p-2 text-sm"><span className="font-semibold">Engine preferred</span> <span className="san font-bold">{review.bestSan}</span>{showArrows ? ' (dark arrow on the board).' : '.'}</p>
                )}
                <p className="muted mt-2 text-sm">Evaluation {formatEval(evalBefore)} → {formatEval(evalNow)}. {explainEval(evalNow)}</p>
                <button className="chip mt-2" aria-pressed={showArrows} onClick={() => setShowArrows((v) => !v)}>{showArrows ? 'Hide arrows' : 'Show arrows'}</button>
              </>
            ) : analysis ? (
              <p className="muted text-sm">{ply === 0 ? 'Start position. ' : ''}Select a move in the list or on the graph, or use the arrows under the board, to see what the engine thinks. The coloured squares and arrows on the board show the move that was played.</p>
            ) : (
              <p className="muted text-sm">Step through the game with the arrows under the board. Run the analysis to see which moves were strong and which were mistakes, with an explanation for each.</p>
            )}
          </section>

          {!analysis && !progress && (
            <button className="btn btn-primary" onClick={run} disabled={total === 0} data-testid="run-analysis"><Cpu size={18} aria-hidden="true" /> Analyse this game</button>
          )}
          {progress && (
            <div className="card p-3" role="status" data-testid="analysis-progress">
              <p className="mb-1 text-sm font-semibold">Analysing… {progress.done}/{progress.total} positions</p>
              <ProgressBar value={progress.done / progress.total} label="Analysis progress" />
              <button className="btn btn-ghost btn-sm mt-2" onClick={() => { cancel.current.cancelled = true; }}><Square size={14} aria-hidden="true" /> Cancel</button>
            </div>
          )}
          {error && <div className="feedback-bad rounded-xl p-3 text-sm" role="alert">{error}</div>}

          {analysis && (
            <>
              <EvalGraph evals={analysis.evals} ply={ply} onSelect={(i) => setPly(Math.max(0, Math.min(total, i)))} moves={analysis.moves} critical={analysis.critical} startFullmove={startFullmove} blackFirst={blackFirst} />
              {analysis.critical.length > 0 && (
                <div className="card p-3" data-testid="critical-moments">
                  <p className="mb-1.5 text-sm font-bold">Critical moments</p>
                  <div className="flex flex-wrap gap-2">{analysis.critical.map((c) => <button key={c} className="chip chip-danger min-h-9" aria-pressed={ply === c} onClick={() => setPly(c)}>Move {Math.ceil(c / 2)} · {analysis.moves[c - 1].san}</button>)}</div>
                </div>
              )}
            </>
          )}

          <MoveHistory sans={parsed.sans} ply={ply} onSelect={setPly} blackFirst={blackFirst} startFullmove={startFullmove} marks={marks} />

          {analysis && (
            <div className="card p-3 text-sm" data-testid="analysis-summary">
              <p className="mb-2 font-bold">Summary</p>
              <p className="muted mb-2 text-xs">Engine: {analysis.engineLabel}{handle?.engine.kind === 'basic' ? '. This is the basic engine, so treat the verdicts as rough guidance.' : ''}</p>
              <div className="overflow-x-auto">
                <table className="w-full min-w-[19rem] text-left">
                  <thead><tr className="muted text-xs"><th className="py-1">&nbsp;</th><th>Accuracy</th><th>Inacc.</th><th>Mistakes</th><th>Blunders</th><th>Missed</th></tr></thead>
                  <tbody>
                    {(['w', 'b'] as const).map((c) => { const k = counts(c); return <tr key={c} className="border-t border-line"><th className="max-w-24 truncate py-1.5 font-semibold">{c === 'w' ? game.white : game.black}</th><td>{analysis.accuracy[c]}%</td><td>{k.inacc}</td><td>{k.mistake}</td><td>{k.blunder}</td><td>{k.missed}</td></tr>; })}
                  </tbody>
                </table>
              </div>
              <button className="btn btn-ghost btn-sm mt-3" onClick={() => { cache.delete(game.id); setAnalysis(null); }}>Run again</button>
            </div>
          )}
          <button className="btn btn-ghost btn-sm" onClick={() => downloadText(`chess-academy-${game.id}.pgn`, game.pgn)}><Download size={16} aria-hidden="true" /> Export PGN</button>
        </div>
      </div>
    </div>
  );
}
