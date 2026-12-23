import { useMemo, useState } from 'react';
import { Chess } from 'chess.js';
import { CheckCircle2, RotateCcw, XCircle } from 'lucide-react';
import { LevelMark } from '../../components/Level/LevelMark';
import { MiniBoard } from '../../components/ChessBoard/MiniBoard';
import { PageHeader } from '../../components/PageHeader';
import { ChessBoard, type BoardMove } from '../../components/ChessBoard';
import { VariationTree } from '../../components/Practice/VariationTree';
import { Inline } from '../../components/Markdownish';
import { predictions } from '../../data/prediction';
import type { Level, PredictionExercise } from '../../data/types';
import { resolveFen } from '../../chess/positions';
import { nullMoveFen, sameMove, sideToMove, undefendedPieces } from '../../chess/rules';
import { actions, useProgress } from '../../services/storage';

type Step = 'threat' | 'undefended' | 'opponent' | 'candidates' | 'after' | 'counter' | 'summary';
const STEPS: Record<Level, Step[]> = {
  beginner: ['threat', 'undefended', 'opponent', 'summary'],
  intermediate: ['threat', 'undefended', 'opponent', 'candidates', 'after', 'summary'],
  advanced: ['threat', 'undefended', 'opponent', 'candidates', 'after', 'counter', 'summary'],
};
const PROMPT: Record<Step, string> = {
  threat: '1. What is your opponent threatening?',
  undefended: '2. Which of your pieces are undefended?',
  opponent: '3. What is your opponent\'s strongest move?',
  candidates: '4. What are your candidate moves? Which is best?',
  after: '5. What happens after your intended move?',
  counter: '6. Can your opponent counterattack?',
  summary: 'Review',
};

function Feedback({ ok, children }: { ok: boolean; children: React.ReactNode }) {
  return (
    <div className={`${ok ? 'feedback-ok' : 'feedback-bad'} flex items-start gap-2 rounded-xl p-3 text-[.95rem]`} role={ok ? 'status' : 'alert'}>
      {ok ? <CheckCircle2 size={18} className="mt-0.5 shrink-0" aria-hidden="true" /> : <XCircle size={18} className="mt-0.5 shrink-0" aria-hidden="true" />}
      <span>{children}</span>
    </div>
  );
}

function Run({ ex, onExit }: { ex: PredictionExercise; onExit: () => void }) {
  const fen = useMemo(() => resolveFen(ex), [ex]);
  const me = sideToMove(fen);
  const opp = me === 'w' ? 'b' : 'w';
  const steps = STEPS[ex.level];
  const [i, setI] = useState(0);
  const step = steps[i];
  const [score, setScore] = useState(0);
  const [result, setResult] = useState<{ ok: boolean; text: string } | null>(null);
  const [marked, setMarked] = useState<string[]>([]);
  const [tries, setTries] = useState(0);
  const [picked, setPicked] = useState<string | null>(null);
  const [counterAns, setCounterAns] = useState<Record<string, boolean>>({});
  const [stage, setStage] = useState(0);
  const max = steps.filter((s) => s !== 'after' && s !== 'summary').length;
  const nullFen = useMemo(() => nullMoveFen(fen), [fen]);
  const undefended = useMemo(() => undefendedPieces(fen, me), [fen, me]);
  const startFull = Number(fen.split(' ')[5] ?? 1);

  const advance = () => { setI((n) => n + 1); setResult(null); setTries(0); setMarked([]); setStage(0); };
  const finish = () => { actions.recordPrediction(ex.id, score, max); };

  const answerThreat = (k: number) => {
    const ok = k === ex.threat.answer;
    if (ok) setScore((s) => s + 1);
    setResult({ ok, text: `${ex.threat.explanation}${ok ? '' : ` The threat is ${ex.threat.options[ex.threat.answer]}.`}` });
  };
  const checkUndefended = () => {
    const ok = marked.length === undefended.length && marked.every((m) => undefended.includes(m as never));
    if (ok) setScore((s) => s + 1);
    setResult({ ok, text: undefended.length ? `Your undefended pieces: ${undefended.join(', ')}. A piece nobody protects can be captured for free.` : 'None of your pieces is undefended. Everything is protected.' });
  };
  const onOpponentMove = (m: BoardMove): boolean => {
    if (result) return false;
    const ok = ex.opponentBest.moves.some((s) => sameMove(s, m.san));
    if (ok) { setScore((s) => s + 1); setResult({ ok: true, text: ex.opponentBest.explanation }); return true; }
    if (tries >= 1) { setResult({ ok: false, text: `${ex.opponentBest.explanation} The strongest move is ${ex.opponentBest.moves[0]}.` }); return false; }
    setTries(1); setResult({ ok: false, text: `${m.san} is not the strongest. Look for checks and captures that win material or end the game. You have one more try.` });
    return false;
  };
  const pickCandidate = (san: string) => {
    setPicked(san);
    const c = ex.candidates.find((x) => x.san === san)!;
    const ok = c.verdict === 'best';
    if (ok) setScore((s) => s + 1);
    setResult({ ok, text: c.why });
  };
  const checkCounter = () => {
    const ok = ex.candidates.every((c) => counterAns[c.san] === c.counterattack);
    if (ok) setScore((s) => s + 1);
    setResult({ ok, text: ok ? 'Correct: you spotted which candidates leave the opponent a forcing reply.' : 'Not quite. A candidate allows a counterattack when the opponent\'s best reply is a check or a capture, see the marked answers below.' });
  };

  const chosen = ex.candidates.find((c) => c.san === picked) ?? ex.candidates.find((c) => c.verdict === 'best')!;
  const afterFens = useMemo(() => {
    const c = new Chess(fen); const out = [c.fen()]; const mv: [string, string][] = [];
    for (const s of chosen.line) { try { const m = c.move(s); out.push(c.fen()); mv.push([m.from, m.to]); } catch { break; } }
    return { fens: out, moves: mv };
  }, [fen, chosen]);

  const boardOrientation = me === 'w' ? 'white' : 'black';

  return (
    <div>
      <button className="btn btn-ghost btn-sm mb-3" onClick={onExit}>← All exercises</button>
      <div className="mb-3 flex flex-wrap items-center gap-2">
        <h2 className="text-lg">{ex.title}</h2><LevelMark level={ex.level} />
        <span className="muted ml-auto text-sm" data-testid="pred-score">Score {score}/{max}</span>
      </div>
      <ol className="mb-3 flex flex-wrap gap-1.5" aria-label="Steps">
        {steps.filter((s) => s !== 'summary').map((s, k) => <li key={s} className={`h-2 flex-1 rounded-full ${k < i ? 'bg-success' : k === i ? 'bg-gold' : 'bg-line'}`} aria-label={`${PROMPT[s]} ${k < i ? 'done' : k === i ? 'current' : ''}`} />)}
      </ol>
      <div className="grid gap-4 md:grid-cols-[minmax(0,1fr)_minmax(0,22rem)] md:items-start">
        <div>
          {step === 'opponent' ? (
            <ChessBoard fen={nullFen} orientation={boardOrientation} canMove={result ? 'none' : opp} onMove={onOpponentMove} label="Opponent's turn: play their strongest move" />
          ) : step === 'undefended' ? (
            <ChessBoard fen={fen} orientation={boardOrientation} selectOnly marked={marked} onSquareTap={(sq) => { if (result) return; const p = new Chess(fen).get(sq as never); if (p && p.color === me && p.type !== 'k') setMarked((m) => (m.includes(sq) ? m.filter((x) => x !== sq) : [...m, sq])); }} label="Tap your undefended pieces" />
          ) : step === 'after' ? (
            <ChessBoard fen={afterFens.fens[Math.min(stage, afterFens.fens.length - 1)]} orientation={boardOrientation} lastMove={stage > 0 ? afterFens.moves[stage - 1] ?? null : null} label="Variation board" />
          ) : step === 'summary' ? (
            <ChessBoard fen={fen} orientation={boardOrientation} label="Starting position" />
          ) : (
            <ChessBoard fen={fen} orientation={boardOrientation} label="Prediction position" />
          )}
        </div>
        <div className="flex flex-col gap-3">
          <div className="card p-4">
            <p className="eyebrow mb-1">{me === 'w' ? 'You are White' : 'You are Black'}</p>
            <p className="font-bold" data-testid="pred-prompt">{PROMPT[step]}</p>
            {step === 'undefended' && <p className="muted mt-1 text-sm">Tap each of your pieces (not the king) that no other piece of yours defends. Tap again to deselect. Select none if everything is defended.</p>}
            {step === 'opponent' && <p className="muted mt-1 text-sm">Imagine it is your opponent&apos;s move. Play the move they would like to make most.</p>}
          </div>

          {step === 'threat' && !result && (
            <div className="grid gap-2" role="group" aria-label="Possible threats">
              {ex.threat.options.map((o, k) => <button key={o} className="btn btn-ghost" onClick={() => answerThreat(k)}><span className="san">{o}</span></button>)}
            </div>
          )}
          {step === 'undefended' && !result && <button className="btn btn-primary" onClick={checkUndefended}>Check my answer ({marked.length} selected)</button>}
          {step === 'candidates' && (
            <div className="grid gap-2" role="group" aria-label="Candidate moves">
              {ex.candidates.map((c) => <button key={c.san} disabled={!!result} className={`btn btn-ghost justify-between ${picked === c.san ? '!border-gold' : ''}`} onClick={() => pickCandidate(c.san)}><span className="san">{c.san}</span>{result && <span className={`chip ${c.verdict === 'best' ? 'chip-success' : c.verdict === 'playable' ? 'chip-gold' : 'chip-danger'}`}>{c.verdict}</span>}</button>)}
            </div>
          )}
          {step === 'after' && (
            <div className="card p-3 text-sm">
              <p className="mb-1 font-semibold">Your move: <span className="san">{chosen.san}</span> ({chosen.verdict})</p>
              <p className="muted mb-2">Step through the main line to see what happens next.</p>
              <div className="flex gap-2">
                <button className="btn btn-ghost btn-sm" disabled={stage === 0} onClick={() => setStage((s) => s - 1)}>Back</button>
                <button className="btn btn-primary btn-sm" disabled={stage >= afterFens.fens.length - 1} onClick={() => setStage((s) => s + 1)}>Next move</button>
              </div>
              <p className="san mt-2">{chosen.line.slice(0, stage).join(' ') || 'Press “Next move”.'}</p>
              <p className="muted mt-1"><Inline text={chosen.why} /></p>
            </div>
          )}
          {step === 'counter' && (
            <div className="card p-3">
              <p className="muted mb-2 text-sm">For each candidate: after you play it, does your opponent have a forcing reply (a check or a capture)?</p>
              {ex.candidates.map((c) => (
                <div key={c.san} className="mb-2 flex items-center justify-between gap-2">
                  <span className="san font-semibold">{c.san}</span>
                  <div className="flex gap-1.5">
                    {([true, false] as const).map((v) => <button key={String(v)} disabled={!!result} aria-pressed={counterAns[c.san] === v} className={`chip ${counterAns[c.san] === v ? 'chip-active' : ''}`} onClick={() => setCounterAns((a) => ({ ...a, [c.san]: v }))}>{v ? 'Yes' : 'No'}</button>)}
                    {result && <span className="chip">{c.counterattack ? 'Yes' : 'No'}</span>}
                  </div>
                </div>
              ))}
              {!result && <button className="btn btn-primary btn-sm mt-1" disabled={Object.keys(counterAns).length < ex.candidates.length} onClick={checkCounter}>Check</button>}
            </div>
          )}
          {step === 'summary' && (
            <div className="card p-4" data-testid="pred-summary">
              <p className="mb-1 font-bold">Final score {score}/{max}</p>
              <p className="text-[.95rem]"><Inline text={ex.summary} /></p>
            </div>
          )}

          {result && step !== 'summary' && <Feedback ok={result.ok}><Inline text={result.text} /></Feedback>}

          <div className="flex gap-2">
            {step === 'after' && <button className="btn btn-primary btn-sm" onClick={() => { if (steps[i + 1] === 'summary') finish(); advance(); }}>Continue</button>}
            {result && step !== 'after' && step !== 'summary' && <button className="btn btn-primary btn-sm" onClick={() => { if (steps[i + 1] === 'summary') finish(); advance(); }}>{steps[i + 1] === 'summary' ? 'See review' : 'Next step'}</button>}
            {step === 'summary' && <button className="btn btn-ghost btn-sm" onClick={onExit}><RotateCcw size={16} aria-hidden="true" /> Back to exercises</button>}
          </div>
        </div>
      </div>
      {(step === 'summary' || step === 'after') && (
        <div className="mt-5">
          <h3 className="mb-2">Variation tree</h3>
          <VariationTree candidates={ex.candidates} startFullmove={startFull} blackToMove={me === 'b'} />
        </div>
      )}
    </div>
  );
}

export default function Prediction() {
  const p = useProgress();
  const [active, setActive] = useState<string | null>(null);
  const [level, setLevel] = useState<Level | 'all'>('all');
  const list = predictions.filter((e) => level === 'all' || e.level === level);
  const ex = predictions.find((e) => e.id === active);
  return (
    <div>
      <PageHeader title="Think like your opponent" eyebrow="Practice" back={{ to: '/practice', label: 'Practice' }}>
        Before you move, find out what your opponent wants. Answer six questions about a real position: the threat, your loose pieces, their best move, your candidates, the line, and the counterattack.
      </PageHeader>
      {ex ? <Run key={ex.id} ex={ex} onExit={() => setActive(null)} /> : (
        <>
          <div className="mb-3 flex flex-wrap gap-2" role="group" aria-label="Difficulty">
            {(['all', 'beginner', 'intermediate', 'advanced'] as const).map((l) => <button key={l} className={`chip ${level === l ? 'chip-active' : ''}`} aria-pressed={level === l} onClick={() => setLevel(l)}>{l === 'all' ? 'Any level' : l[0].toUpperCase() + l.slice(1)}</button>)}
          </div>
          <ul className="ledger md:grid-cols-2" data-testid="prediction-list">
            {list.map((e) => {
              const r = p.predictions[e.id];
              return (
                <li key={e.id}>
                  <button className="ledger-row w-full text-left" onClick={() => setActive(e.id)}>
                    <MiniBoard fen={resolveFen(e)} flip={resolveFen(e).split(' ')[1] === 'b'} className="w-20" />
                    <span className="min-w-0 flex-1">
                    <span className="mb-1 flex items-center justify-between gap-2"><LevelMark level={e.level} />{r && <span className="chip chip-success">Best {r.score}/{r.max}</span>}</span>
                    <span className="display block">{e.title}</span>
                    <span className="muted block text-sm">{e.level === 'beginner' ? 'Predict one opponent move.' : e.level === 'intermediate' ? 'Predict the move, then choose your reply.' : 'Compare candidates and look for counterattacks.'}</span>
                    </span>
                  </button>
                </li>
              );
            })}
          </ul>
        </>
      )}
    </div>
  );
}
