import { useEffect, useMemo, useState } from 'react';
import { Pause, Play } from 'lucide-react';
import type { Block, DemoMove } from '../../data/types';
import { ChessBoard } from '../ChessBoard';
import { BoardControls } from '../ChessBoard/BoardControls';
import { Inline } from '../Markdownish';
import { LineSolver } from '../Puzzle/LineSolver';
import { replay, START_FEN } from '../../chess/rules';
import { resolveFen } from '../../chess/positions';
import { formatMoveList } from '../../chess/notation';
import { actions, useProgress } from '../../services/storage';

export function TextBlock({ block }: { block: Extract<Block, { type: 'text' }> }) {
  return (
    <section className="prose-ca">
      {block.heading && <h2 className="mb-2 mt-1 text-lg font-bold">{block.heading}</h2>}
      {block.paragraphs?.map((p, i) => <p key={i}><Inline text={p} /></p>)}
      {block.bullets && <ul>{block.bullets.map((b, i) => <li key={i}><Inline text={b} /></li>)}</ul>}
      {block.callout && <div className="callout"><Inline text={block.callout} /></div>}
    </section>
  );
}

export function PositionBlock({ block }: { block: Extract<Block, { type: 'position' }> }) {
  const fen = useMemo(() => resolveFen(block), [block]);
  return (
    <figure className="card p-3 sm:p-4">
      {block.title && <figcaption className="mb-2 font-bold">{block.title}</figcaption>}
      <ChessBoard fen={fen} orientation={block.flip ? 'black' : 'white'} arrows={block.arrows} highlights={block.highlights} maxWidth={420} label={block.title ?? 'Example position'} />
      <p className="muted mt-3 text-[.93rem]"><Inline text={block.caption} /></p>
    </figure>
  );
}

/** Step-through demonstration: every move has an explanation of its purpose. */
export function DemoPlayer({ title, intro, moves, start, flip, maxWidth = 440 }: { title: string; intro?: string; moves: DemoMove[]; start?: { fen?: string; moves?: string[]; from?: string }; flip?: boolean; maxWidth?: number }) {
  const startFen = useMemo(() => (start ? resolveFen(start) : START_FEN), [start]);
  const rep = useMemo(() => replay(moves.map((m) => m.san), startFen), [moves, startFen]);
  const [ply, setPly] = useState(0);
  const [playing, setPlaying] = useState(false);
  const total = moves.length;
  const blackFirst = startFen.split(' ')[1] === 'b';
  const startFull = Number(startFen.split(' ')[5] ?? 1);

  useEffect(() => {
    if (!playing) return;
    if (ply >= total) { setPlaying(false); return; }
    const t = setTimeout(() => setPly((p) => p + 1), 1700);
    return () => clearTimeout(t);
  }, [playing, ply, total]);

  const mv = ply > 0 ? rep.moves[ply - 1] : null;
  const note = ply === 0 ? (intro ?? 'Press the arrows to step through the moves. Each move is explained.') : moves[ply - 1].note;
  const shownList = formatMoveList(moves.slice(0, ply).map((m) => m.san), startFull, blackFirst);

  return (
    <figure className="card p-3 sm:p-4" data-testid="demo-player">
      <figcaption className="mb-2 flex items-center justify-between gap-2">
        <span className="font-bold">{title}</span>
        <span className="chip">Interactive demonstration</span>
      </figcaption>
      <ChessBoard fen={rep.fens[ply]} orientation={flip ? 'black' : 'white'} lastMove={mv ? [mv.from, mv.to] : null} arrows={mv ? [[mv.from, mv.to]] : []} maxWidth={maxWidth} label={title} />
      <div className="mt-3 flex items-center justify-center gap-2">
        <BoardControls onFirst={() => { setPlaying(false); setPly(0); }} onPrev={() => { setPlaying(false); setPly((p) => Math.max(0, p - 1)); }} onNext={() => { setPlaying(false); setPly((p) => Math.min(total, p + 1)); }} onLast={() => { setPlaying(false); setPly(total); }} atStart={ply === 0} atEnd={ply === total} />
        <button className="btn btn-ghost btn-sm !px-3" onClick={() => { if (ply >= total) setPly(0); setPlaying((p) => !p); }} aria-label={playing ? 'Pause' : 'Auto-play'}>
          {playing ? <Pause size={18} /> : <Play size={18} />}
        </button>
      </div>
      <div className="mt-3 min-h-[4.5rem] rounded-xl bg-mist p-3 text-[.95rem]" aria-live="polite">
        {mv && <p className="san mb-1">{ply}/{total} · {mv.san}</p>}
        <p><Inline text={note} /></p>
      </div>
      {shownList && <p className="san muted mt-2 break-words text-[.82rem]">{shownList}</p>}
    </figure>
  );
}

export function ExerciseBlock({ block }: { block: Extract<Block, { type: 'exercise' }> }) {
  const fen = useMemo(() => resolveFen(block), [block]);
  const done = useProgress().exercises[block.id]?.solved;
  return (
    <section className="card p-3 sm:p-4" data-testid="exercise">
      <div className="mb-3 flex items-center justify-between gap-2">
        <h3 className="font-bold">Practice exercise</h3>
        {done ? <span className="chip chip-success">Solved</span> : <span className="chip chip-gold">Your turn</span>}
      </div>
      <LineSolver
        fen={fen} line={[block.solutions[0]]} alternatives={block.solutions.slice(1)} instruction={block.prompt}
        hints={[block.hint]} explanation={block.explanation} wrong={block.wrong} flip={block.flip}
        onResult={(r) => actions.recordExercise(block.id, r.solved)}
      />
    </section>
  );
}

export function renderBlock(block: Block, key: string | number) {
  switch (block.type) {
    case 'text': return <TextBlock key={key} block={block} />;
    case 'position': return <PositionBlock key={key} block={block} />;
    case 'demo': return <DemoPlayer key={key} title={block.title} intro={block.intro} moves={block.moves} start={block.start} flip={block.flip} />;
    case 'exercise': return <ExerciseBlock key={key} block={block} />;
  }
}
