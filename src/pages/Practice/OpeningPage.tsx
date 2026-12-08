import { useEffect, useMemo, useRef, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { CheckCircle2, Eye, RotateCcw, XCircle } from 'lucide-react';
import { PageHeader } from '../../components/PageHeader';
import { ChessBoard, type BoardMove } from '../../components/ChessBoard';
import { DemoPlayer } from '../../components/Lesson/LessonBlocks';
import { LineSolver } from '../../components/Puzzle/LineSolver';
import { Inline } from '../../components/Markdownish';
import { MoveHistory } from '../../components/MoveHistory/MoveHistory';
import { openings } from '../../data/openings';
import type { Opening } from '../../data/types';
import { replay, sameMove } from '../../chess/rules';
import { resolveFen } from '../../chess/positions';
import { actions, useProgress } from '../../services/storage';

type Tab = 'explore' | 'train' | 'positions';

function Explore({ o }: { o: Opening }) {
  const List = ({ items }: { items: string[] }) => <ul className="list-disc space-y-1 pl-5 text-[.95rem]">{items.map((t) => <li key={t}><Inline text={t} /></li>)}</ul>;
  return (
    <div className="grid gap-4">
      <DemoPlayer title={`${o.name}: main line`} intro="Step through the moves with the arrows. Every move has a purpose." moves={o.line} flip={o.side === 'black'} />
      <section className="card p-4"><h2 className="mb-2 font-bold">Key ideas</h2><List items={o.ideas} /></section>
      <section className="card p-4"><h2 className="mb-2 font-bold">Typical pawn structures</h2><List items={o.structures} /></section>
      <section className="card p-4"><h2 className="mb-2 font-bold">Tactics to know</h2><List items={o.tactics} /></section>
      <section className="card p-4">
        <h2 className="mb-2 font-bold">Common mistakes</h2>
        <ul className="space-y-3 text-[.95rem]">
          {o.mistakes.map((m) => (
            <li key={m.title}><p className="font-semibold">{m.title}</p><p className="muted"><Inline text={m.text} /></p>{m.moves && <p className="san mt-1 text-sm">{m.moves.join(' ')}</p>}</li>
          ))}
        </ul>
      </section>
      <section className="card p-4">
        <h2 className="mb-2 font-bold">How to respond</h2>
        <ul className="space-y-2 text-[.95rem]">{o.responses.map((r) => <li key={r.when}><span className="font-semibold">{r.when}</span> <span className="muted">→ <Inline text={r.reply} /></span></li>)}</ul>
      </section>
    </div>
  );
}

/** Move-by-move recall: the student plays the repertoire side, the trainer plays the opponent from the stored line. */
function Train({ o }: { o: Opening }) {
  const rep = useMemo(() => replay(o.line.map((m) => m.san)), [o]);
  const mine = o.side === 'white' ? 0 : 1; // ply parity of the student's moves
  const [ply, setPly] = useState(0);
  const [mistakes, setMistakes] = useState(0);
  const [feedback, setFeedback] = useState<{ ok: boolean; text: string } | null>(null);
  const [done, setDone] = useState(false);
  const [gaveUp, setGaveUp] = useState(false);
  const reported = useRef(false);
  const total = o.line.length;

  const reset = () => { setPly(0); setMistakes(0); setFeedback(null); setDone(false); setGaveUp(false); reported.current = false; };
  useEffect(reset, [o.id]);

  // Opponent's turn: play its stored move after a short pause. The cleanup cancels the pause whenever the position changes
  // (restart, another opening), so a stale timer can never advance the line a second time.
  const studentsTurn = ply % 2 === mine;
  useEffect(() => {
    if (done || ply >= total || studentsTurn) return;
    const t = setTimeout(() => setPly((p) => p + 1), 600);
    return () => clearTimeout(t);
  }, [ply, studentsTurn, done, total]);

  useEffect(() => {
    if (ply >= total && !done) {
      setDone(true);
      if (!reported.current) { reported.current = true; actions.recordOpeningRun(o.id, !gaveUp, mistakes); }
    }
  }, [ply, total, done, o.id, mistakes, gaveUp]);

  const expected = o.line[ply]?.san;
  const onMove = (m: BoardMove): boolean => {
    if (done || ply % 2 !== mine || !expected) return false;
    if (sameMove(m.san, expected)) {
      setFeedback({ ok: true, text: `${expected}: ${o.line[ply].note}` });
      setPly(ply + 1);
      return true;
    }
    const key = m.san.replace(/[+#]/g, '');
    setMistakes((x) => x + 1);
    setFeedback({ ok: false, text: o.whyNot?.[key] ?? `${m.san} is playable, but it is not the repertoire move here. The main move is stronger for this reason: ${o.line[ply].note}` });
    return false;
  };
  const reveal = () => { if (!expected || !studentsTurn || done) return; setGaveUp(true); setMistakes((x) => x + 1); setFeedback({ ok: false, text: `The repertoire move is ${expected}. ${o.line[ply].note}` }); setPly(ply + 1); };

  const shown = o.line.slice(0, ply).map((m) => m.san);
  const lastM = ply > 0 ? rep.moves[ply - 1] : null;
  return (
    <div className="grid gap-4 md:grid-cols-[minmax(0,1fr)_minmax(0,22rem)] md:items-start">
      <ChessBoard fen={rep.fens[Math.min(ply, total)]} orientation={o.side} canMove={done ? 'none' : o.side === 'white' ? 'w' : 'b'} onMove={onMove} lastMove={lastM ? [lastM.from, lastM.to] : null} label={`${o.name} trainer board`} />
      <div className="flex flex-col gap-3">
        <div className="card p-4" data-testid="opening-trainer-status">
          <p className="eyebrow mb-1">You play {o.side === 'white' ? 'White' : 'Black'}</p>
          {done ? <p className="flex items-center gap-2 font-bold"><CheckCircle2 size={18} className="text-success" aria-hidden="true" /> Line complete{mistakes ? ` with ${mistakes} slip${mistakes === 1 ? '' : 's'}` : ' with no mistakes'}.</p>
            : <p>Play the next {o.side} move of the {o.name} from memory. Move {Math.floor(ply / 2) + 1}.</p>}
        </div>
        {feedback && (
          <div className={`${feedback.ok ? 'feedback-ok' : 'feedback-bad'} flex items-start gap-2 rounded-xl p-3 text-[.95rem]`} role={feedback.ok ? 'status' : 'alert'}>
            {feedback.ok ? <CheckCircle2 size={18} className="mt-0.5 shrink-0" aria-hidden="true" /> : <XCircle size={18} className="mt-0.5 shrink-0" aria-hidden="true" />}
            <span><Inline text={feedback.text} /></span>
          </div>
        )}
        <MoveHistory sans={shown} ply={shown.length} onSelect={() => {}} />
        <div className="flex gap-2">
          {!done && <button className="btn btn-ghost btn-sm" onClick={reveal} disabled={!studentsTurn}><Eye size={16} aria-hidden="true" /> Show the move</button>}
          <button className="btn btn-ghost btn-sm" onClick={reset}><RotateCcw size={16} aria-hidden="true" /> Restart</button>
        </div>
      </div>
    </div>
  );
}

function Positions({ o }: { o: Opening }) {
  const [i, setI] = useState(0);
  const p = o.practice[i];
  return (
    <div>
      <div className="mb-3 flex flex-wrap gap-2">{o.practice.map((q, k) => <button key={q.id} className={`chip ${k === i ? 'chip-active' : ''}`} onClick={() => setI(k)}>Position {k + 1}</button>)}</div>
      <LineSolver
        key={p.id} fen={resolveFen({ moves: p.moves })} line={[p.solutions[0]]} alternatives={p.solutions.slice(1)} instruction={p.prompt} hints={[p.hint]}
        explanation={p.explanation} wrong={p.wrong} onNext={i < o.practice.length - 1 ? () => setI(i + 1) : undefined} nextLabel="Next position"
      />
    </div>
  );
}

export default function OpeningPage() {
  const { openingId } = useParams();
  const o = openings.find((x) => x.id === openingId);
  const p = useProgress();
  const [tab, setTab] = useState<Tab>('explore');
  if (!o) return <div className="card p-6"><p>Opening not found.</p><Link className="btn btn-primary btn-sm mt-3" to="/practice/openings">Back to openings</Link></div>;
  const rec = p.openings[o.id];
  return (
    <div>
      <PageHeader title={o.name} eyebrow={`${o.side === 'white' ? 'White' : 'Black'} repertoire · ${o.eco}`} back={{ to: '/practice/openings', label: 'Openings' }}>
        {o.summary}{rec ? ` You have completed ${rec.completed} clean ${rec.completed === 1 ? 'run' : 'runs'}.` : ''}
      </PageHeader>
      <div className="mb-4 flex flex-wrap gap-2" role="tablist" aria-label="Opening sections">
        {([['explore', 'Explore'], ['train', 'Train the line'], ['positions', 'Key positions']] as const).map(([id, label]) => (
          <button key={id} role="tab" aria-selected={tab === id} className={`btn btn-sm ${tab === id ? 'btn-primary' : 'btn-ghost'}`} onClick={() => setTab(id)}>{label}</button>
        ))}
      </div>
      {tab === 'explore' && <Explore o={o} />}
      {tab === 'train' && <Train o={o} />}
      {tab === 'positions' && <Positions o={o} />}
    </div>
  );
}
