import { useEffect, useRef, useState } from 'react';
import { AlertTriangle, Check, Flag, Save, Undo2 } from 'lucide-react';
import { Link, useNavigate } from 'react-router-dom';
import { PageHeader } from '../../components/PageHeader';
import { ChessBoard, type BoardMove } from '../../components/ChessBoard';
import { pieces } from '../../components/ChessBoard/pieces';
import { BoardControls } from '../../components/ChessBoard/BoardControls';
import { MoveHistory } from '../../components/MoveHistory/MoveHistory';
import { useChessGame } from '../../hooks/useChessGame';
import { LEVELS, getEngine, uciToSan, type EngineHandle, type Level } from '../../chess/engine';
import { buildPgn } from '../../chess/pgn';
import { actions, useProgress } from '../../services/storage';

type Choice = 'white' | 'black' | 'random';

export default function PlayComputer() {
  const g = useChessGame();
  const useStockfish = useProgress().settings.engineEnabled;
  const nav = useNavigate();
  const [level, setLevel] = useState<Level>(LEVELS[1]);
  const [choice, setChoice] = useState<Choice>('white');
  const [started, setStarted] = useState(false);
  const [user, setUser] = useState<'w' | 'b'>('w');
  const [handle, setHandle] = useState<EngineHandle | null>(null);
  const [thinking, setThinking] = useState(false);
  const [resigned, setResigned] = useState<'w' | 'b' | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [msg, setMsg] = useState<string | null>(null);
  const token = useRef(0);
  const [savedId, setSavedId] = useState<string | null>(null);
  const [nonce, setNonce] = useState(0);

  const over = g.outcome.over || resigned !== null;
  const result = resigned ? (resigned === 'w' ? '0-1' : '1-0') : g.outcome.over ? (g.outcome.winner === 'w' ? '1-0' : g.outcome.winner === 'b' ? '0-1' : '1/2-1/2') : '*';

  useEffect(() => { if (started && !handle) { void getEngine(useStockfish ? undefined : 'basic').then(setHandle); } }, [started, handle]);

  // Computer's turn.
  useEffect(() => {
    if (!started || !handle || over || !g.atLive || g.turn === user) return;
    const my = ++token.current; setThinking(true); setError(null);
    const fen = g.fen;
    void (async () => {
      try {
        const e = handle.engine;
        const lines = await e.search(fen, e.kind === 'stockfish' ? { skill: level.skill, movetime: level.movetime, depth: level.depth, multipv: 1 } : ({ depth: level.basicDepth, noise: level.basicNoise, multipv: 1 } as never));
        if (my !== token.current) return;
        const san = lines[0] ? uciToSan(fen, lines[0].pv[0]) : null;
        if (!san) throw new Error('The engine returned no legal move');
        g.playSan(san);
      } catch (err) { if (my === token.current) setError(err instanceof Error ? err.message : 'Engine error'); }
      finally { if (my === token.current) setThinking(false); }
    })();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [started, handle, g.sans.length, g.turn, user, over, g.atLive, nonce]);

  const save = (auto = false) => {
    if (g.sans.length === 0) { if (!auto) setMsg('Play at least one move before saving.'); return; }
    const id = savedId ?? `g${Date.now()}`; setSavedId(id);
    const names = user === 'w' ? ['You', `Computer (${level.name})`] : [`Computer (${level.name})`, 'You'];
    actions.saveGame({ id, pgn: buildPgn(g.startFen, g.sans, { white: names[0], black: names[1], result }), white: names[0], black: names[1], result, source: 'computer', date: Date.now() });
    if (!auto) setMsg('Game saved to your history.');
  };
  useEffect(() => { if (over && g.sans.length > 0 && started) save(true); /* eslint-disable-next-line react-hooks/exhaustive-deps */ }, [over]);

  const start = () => {
    const c: 'w' | 'b' = choice === 'random' ? (Math.random() < 0.5 ? 'w' : 'b') : choice === 'white' ? 'w' : 'b';
    token.current++; g.restart(); setUser(c); g.setOrientation(c === 'w' ? 'white' : 'black'); setResigned(null); setError(null); setMsg(null); setSavedId(null); setStarted(true); setThinking(false);
  };
  const takeback = () => {
    token.current++; setThinking(false);
    const mine = g.turn === user; // engine has just replied (or the game is over)
    g.undo(mine ? Math.min(2, g.sans.length) : 1);
    setResigned(null); setError(null);
  };
  const onMove = (m: BoardMove): boolean | void => {
    if (over || thinking || g.turn !== user || !g.atLive) return false;
    g.playSan(m.san); setMsg(null);
  };

  if (!started) {
    return (
      <div>
        <PageHeader title="Play the computer" eyebrow="Play" back={{ to: '/play', label: 'Play' }}>
          Choose a strength and a colour. You can take moves back at any time: this is a practice game.
        </PageHeader>
        <div className="ledger" role="radiogroup" aria-label="Difficulty">
          {LEVELS.map((l, i) => (
            <button key={l.id} role="radio" aria-checked={level.id === l.id} onClick={() => setLevel(l)} className={`ledger-row items-center text-left ${level.id === l.id ? '!bg-ink text-white' : ''}`} data-testid={`level-${l.id}`}>
              <span className="w-9 shrink-0" aria-hidden="true">{pieces[`w${'PNBRQ'[i]}`]({ svgStyle: { display: 'block', width: '100%', height: '100%' } })}</span>
              <span className="min-w-0 flex-1"><span className={`display block ${level.id === l.id ? '!text-white' : ''}`}>{l.name}</span><span className={`text-sm ${level.id === l.id ? 'text-fog' : 'muted'}`}>{l.blurb}</span></span>
              {level.id === l.id && <Check size={20} className="shrink-0 text-gold-bright" aria-hidden="true" />}
            </button>
          ))}
        </div>
        <div className="mt-4 flex flex-wrap gap-2" role="radiogroup" aria-label="Your colour">
          {(['white', 'black', 'random'] as const).map((c) => <button key={c} role="radio" aria-checked={choice === c} className={`chip ${choice === c ? 'chip-active' : ''}`} onClick={() => setChoice(c)}>{c === 'random' ? 'Random colour' : `Play ${c}`}</button>)}
        </div>
        <button className="btn btn-gold mt-6 w-full sm:w-auto" onClick={start} data-testid="start-game">Start game</button>
      </div>
    );
  }

  const status = resigned ? `${resigned === 'w' ? 'White' : 'Black'} resigned.` : g.outcome.over ? g.outcome.text : thinking ? 'Computer is thinking…' : g.turn === user ? 'Your move' : 'Computer to move';
  const fallback = handle?.engine.kind === 'basic';
  return (
    <div>
      <PageHeader title={`Play the computer: ${level.name}`} eyebrow="Play" back={{ to: '/play', label: 'Play' }} />
      {fallback && (
        <div className="callout mb-3 flex items-start gap-2 text-sm" role="note" data-testid="engine-fallback">
          <AlertTriangle size={16} className="mt-0.5 shrink-0" aria-hidden="true" />
          <span><strong>Stockfish could not start{handle?.fallbackReason ? ` (${handle.fallbackReason})` : ''}.</strong> You are playing the basic built-in engine, which is much weaker than Stockfish. Levels still differ, but even Expert is only moderate.</span>
        </div>
      )}
      <div className="grid gap-4 md:grid-cols-[minmax(0,1fr)_minmax(0,22rem)] md:items-start">
        <div>
          <ChessBoard fen={g.fen} orientation={g.orientation} canMove={over || thinking || !g.atLive ? 'none' : user} onMove={onMove} lastMove={g.lastMove} label="Game board" />
          <div className="mt-4">
            <BoardControls onFlip={g.flip} onFirst={() => g.setPly(0)} onPrev={() => g.setPly(Math.max(0, g.ply - 1))} onNext={() => g.setPly(Math.min(g.sans.length, g.ply + 1))} onLast={() => g.setPly(g.sans.length)} atStart={g.ply === 0} atEnd={g.atLive} />
          </div>
        </div>
        <div className="flex flex-col gap-3">
          <div className={`card p-3 font-semibold ${g.outcome.over || resigned ? 'border-gold bg-gold-soft' : ''}`} role="status" data-testid="game-status">{!handle ? 'Loading the engine…' : status}</div>
          <p className="muted text-xs">Opponent: {handle ? handle.engine.label : 'loading…'} · {level.name}</p>
          {error && <div className="feedback-bad rounded-xl p-3 text-sm" role="alert">{error} <button className="underline" onClick={() => { setError(null); setNonce((n) => n + 1); }}>Retry</button></div>}
          <MoveHistory sans={g.sans} ply={g.ply} onSelect={g.setPly} />
          <div className="flex flex-wrap gap-2">
            <button className="btn btn-ghost btn-sm" onClick={takeback} disabled={g.sans.length === 0} data-testid="takeback"><Undo2 size={16} aria-hidden="true" /> Take back</button>
            <button className="btn btn-ghost btn-sm" onClick={() => setResigned(user)} disabled={over || g.sans.length === 0}><Flag size={16} aria-hidden="true" /> Resign</button>
            <button className="btn btn-ghost btn-sm" onClick={() => save()} disabled={g.sans.length === 0}><Save size={16} aria-hidden="true" /> Save</button>
            <button className="btn btn-ghost btn-sm" onClick={() => { token.current++; setStarted(false); }}>New game</button>
          </div>
          {msg && <p className="muted text-sm" role="status">{msg}</p>}
          {over && savedId && <button className="btn btn-gold" onClick={() => nav(`/play/review/${savedId}`)}>Review and analyse this game</button>}
          <p className="muted text-xs">Games are saved automatically when they end. <Link to="/play/history" className="underline">Game history</Link></p>
        </div>
      </div>
    </div>
  );
}
