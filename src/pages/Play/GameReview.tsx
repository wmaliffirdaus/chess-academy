import { useEffect, useMemo, useRef, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { Cpu, Download, Square } from 'lucide-react';
import { PageHeader } from '../../components/PageHeader';
import { ChessBoard } from '../../components/ChessBoard';
import { BoardControls } from '../../components/ChessBoard/BoardControls';
import { MoveHistory } from '../../components/MoveHistory/MoveHistory';
import { EvalGraph } from '../../components/Analysis/EvalGraph';
import { ProgressBar } from '../../components/Progress/ProgressBar';
import { Inline } from '../../components/Markdownish';
import { parsePgn } from '../../hooks/useChessGame';
import { replay } from '../../chess/rules';
import { analyseGame, explainEval, formatEval, type GameAnalysis, type MoveClass } from '../../chess/analysis';
import { getEngine, type EngineHandle } from '../../chess/engine';
import { downloadText } from '../../chess/pgn';
import { actions, useProgress } from '../../services/storage';

const CLS_CHIP: Record<MoveClass, string> = { best: 'chip-success', good: 'chip-success', inaccuracy: 'chip-gold', mistake: 'chip-danger', blunder: 'chip-danger' };
const cache = new Map<string, GameAnalysis>();

export default function GameReview() {
  const { gameId } = useParams();
  const p = useProgress();
  const game = p.games.find((g) => g.id === gameId);
  const parsed = useMemo(() => { try { return game ? parsePgn(game.pgn) : null; } catch { return null; } }, [game]);
  const rep = useMemo(() => (parsed ? replay(parsed.sans, parsed.startFen) : null), [parsed]);
  const [ply, setPly] = useState(0);
  const [flip, setFlip] = useState(false);
  const [analysis, setAnalysis] = useState<GameAnalysis | null>(gameId ? cache.get(gameId) ?? null : null);
  const [progress, setProgress] = useState<{ done: number; total: number } | null>(null);
  const [handle, setHandle] = useState<EngineHandle | null>(null);
  const [error, setError] = useState<string | null>(null);
  const cancel = useRef({ cancelled: false });

  useEffect(() => { setPly(0); setAnalysis(gameId ? cache.get(gameId) ?? null : null); }, [gameId]);
  useEffect(() => () => { cancel.current.cancelled = true; }, []);

  if (!game || !parsed || !rep) {
    return <div className="card p-6"><p className="font-bold">Game not found.</p><p className="muted mt-1 text-sm">It may have been deleted, or the saved PGN could not be read.</p><Link className="btn btn-primary btn-sm mt-3" to="/play/history">Game history</Link></div>;
  }
  const total = parsed.sans.length;
  const review = analysis && ply > 0 ? analysis.moves[ply - 1] : null;
  const lm = ply > 0 ? rep.moves[ply - 1] : null;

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

  return (
    <div>
      <PageHeader title={`${game.white} vs ${game.black}`} eyebrow={`Game review · ${game.result}`} back={{ to: '/play/history', label: 'Game history' }}>
        Step through the game, then run the analysis to find inaccuracies, mistakes, blunders and missed tactics.
      </PageHeader>
      <div className="grid gap-4 md:grid-cols-[minmax(0,1fr)_minmax(0,22rem)] md:items-start">
        <div>
          <ChessBoard fen={rep.fens[ply]} orientation={flip ? 'black' : 'white'} lastMove={lm ? [lm.from, lm.to] : null} label="Game review board" />
          <div className="mt-3">
            <BoardControls onFlip={() => setFlip((f) => !f)} onFirst={() => setPly(0)} onPrev={() => setPly(Math.max(0, ply - 1))} onNext={() => setPly(Math.min(total, ply + 1))} onLast={() => setPly(total)} atStart={ply === 0} atEnd={ply === total} />
          </div>
          {analysis && <div className="mt-3"><EvalGraph evals={analysis.evals} ply={ply} onSelect={(i) => setPly(Math.max(0, Math.min(total, i)))} critical={analysis.critical} /></div>}
        </div>
        <div className="flex flex-col gap-3">
          {review ? (
            <div className="card p-3" data-testid="move-review" aria-live="polite">
              <p className="mb-1 flex items-center gap-2 font-bold"><span className="san">{Math.ceil(ply / 2)}{review.color === 'w' ? '.' : '…'} {review.san}</span><span className={`chip ${CLS_CHIP[review.cls]}`}>{review.cls}</span>{review.missedTactic && <span className="chip chip-gold">missed tactic</span>}</p>
              <p className="text-[.95rem]"><Inline text={review.explanation} /></p>
              <p className="muted mt-2 text-sm">{formatEval(review.evalAfter)} · {explainEval(review.evalAfter)}</p>
            </div>
          ) : analysis ? <div className="card muted p-3 text-sm">Select a move to see the engine&apos;s opinion. Red dots on the graph mark the critical moments.</div> : null}
          <MoveHistory sans={parsed.sans} ply={ply} onSelect={setPly} blackFirst={parsed.startFen.split(' ')[1] === 'b'} startFullmove={Number(parsed.startFen.split(' ')[5] ?? 1)} />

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
            <div className="card p-3 text-sm" data-testid="analysis-summary">
              <p className="mb-2 font-bold">Summary</p>
              <p className="muted mb-2 text-xs">Engine: {analysis.engineLabel}{handle?.engine.kind === 'basic' ? '. This is the basic engine, so treat the verdicts as rough guidance.' : ''}</p>
              <table className="w-full text-left">
                <thead><tr className="muted text-xs"><th className="py-1">&nbsp;</th><th>Accuracy</th><th>Inacc.</th><th>Mistakes</th><th>Blunders</th><th>Missed</th></tr></thead>
                <tbody>
                  {(['w', 'b'] as const).map((c) => { const k = counts(c); return <tr key={c} className="border-t border-line"><th className="py-1 font-semibold">{c === 'w' ? game.white : game.black}</th><td>{analysis.accuracy[c]}%</td><td>{k.inacc}</td><td>{k.mistake}</td><td>{k.blunder}</td><td>{k.missed}</td></tr>; })}
                </tbody>
              </table>
              {analysis.critical.length > 0 && (
                <div className="mt-3"><p className="mb-1 font-semibold">Critical moments</p>
                  <div className="flex flex-wrap gap-2">{analysis.critical.map((c) => <button key={c} className="chip chip-danger" onClick={() => setPly(c)}>Move {Math.ceil(c / 2)} · {analysis.moves[c - 1].san}</button>)}</div>
                </div>
              )}
              <button className="btn btn-ghost btn-sm mt-3" onClick={() => { cache.delete(game.id); setAnalysis(null); }}>Run again</button>
            </div>
          )}
          <button className="btn btn-ghost btn-sm" onClick={() => downloadText(`chess-academy-${game.id}.pgn`, game.pgn)}><Download size={16} aria-hidden="true" /> Export PGN</button>
        </div>
      </div>
    </div>
  );
}
