import { useState } from 'react';
import { Copy, Save } from 'lucide-react';
import { ChessBoard, type BoardMove } from '../../components/ChessBoard';
import { BoardControls } from '../../components/ChessBoard/BoardControls';
import { MoveHistory } from '../../components/MoveHistory/MoveHistory';
import { PageHeader } from '../../components/PageHeader';
import { useChessGame } from '../../hooks/useChessGame';
import { actions } from '../../services/storage';
import { isValidFen } from '../../chess/rules';

export default function FreePlay() {
  const g = useChessGame();
  const [fenInput, setFenInput] = useState('');
  const [msg, setMsg] = useState<string | null>(null);

  const onMove = (m: BoardMove) => { g.playSan(m.san); setMsg(null); };

  const save = () => {
    if (g.sans.length === 0) { setMsg('Play at least one move before saving.'); return; }
    actions.saveGame({
      id: `g${Date.now()}`, pgn: g.pgn(), white: 'White', black: 'Black', source: 'free', date: Date.now(),
      result: g.outcome.over ? (g.outcome.winner === 'w' ? '1-0' : g.outcome.winner === 'b' ? '0-1' : '1/2-1/2') : '*',
    });
    setMsg('Game saved to your game history.');
  };

  const loadFen = () => {
    if (!isValidFen(fenInput.trim())) { setMsg('That FEN is not a valid position.'); return; }
    g.restart(fenInput.trim()); setMsg('Position loaded.');
  };

  const status = g.outcome.over ? g.outcome.text : `${g.turn === 'w' ? 'White' : 'Black'} to move${g.fen.includes('+') ? '' : ''}`;

  return (
    <div>
      <PageHeader title="Free-play chessboard" eyebrow="Play" back={{ to: '/play', label: 'Play' }}>
        Move both sides to experiment. Every move is checked by the chess rules engine: castling, en passant, promotion, check, checkmate, stalemate and draws.
      </PageHeader>
      <div className="grid gap-4 md:grid-cols-[minmax(0,1fr)_minmax(0,22rem)] md:items-start">
        <div>
          <ChessBoard fen={g.fen} orientation={g.orientation} canMove={g.outcome.over && g.atLive ? 'none' : 'both'} onMove={onMove} lastMove={g.lastMove} label="Free-play board" />
          <div className="mt-3">
            <BoardControls onFlip={g.flip} onUndo={() => g.undo()} onRestart={() => g.restart()} canUndo={g.sans.length > 0}
              onFirst={() => g.setPly(0)} onPrev={() => g.setPly(Math.max(0, g.ply - 1))} onNext={() => g.setPly(Math.min(g.sans.length, g.ply + 1))} onLast={() => g.setPly(g.sans.length)}
              atStart={g.ply === 0} atEnd={g.atLive} />
          </div>
        </div>
        <div className="flex flex-col gap-3">
          <div className={`card p-3 font-semibold ${g.outcome.over ? 'border-gold bg-gold-soft' : ''}`} role="status" data-testid="game-status">{status}</div>
          <MoveHistory sans={g.sans} ply={g.ply} onSelect={g.setPly} blackFirst={g.startFen.split(' ')[1] === 'b'} startFullmove={Number(g.startFen.split(' ')[5] ?? 1)} />
          <div className="flex flex-wrap gap-2">
            <button className="btn btn-ghost btn-sm" onClick={save}><Save size={16} aria-hidden="true" /> Save game</button>
            <button className="btn btn-ghost btn-sm" onClick={() => { void navigator.clipboard?.writeText(g.pgn()); setMsg('PGN copied.'); }}><Copy size={16} aria-hidden="true" /> Copy PGN</button>
          </div>
          <details className="card p-3 text-sm">
            <summary className="cursor-pointer font-semibold">Load a position (FEN)</summary>
            <p className="muted my-2">Current FEN: <span className="san break-all">{g.fen}</span></p>
            <div className="flex gap-2">
              <input aria-label="FEN" className="min-h-11 flex-1 rounded-lg border border-line px-3 font-mono text-xs" value={fenInput} onChange={(e) => setFenInput(e.target.value)} placeholder="Paste FEN here" />
              <button className="btn btn-primary btn-sm" onClick={loadFen}>Load</button>
            </div>
          </details>
          {msg && <p className="muted text-sm" role="status">{msg}</p>}
        </div>
      </div>
    </div>
  );
}
