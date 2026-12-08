import { useCallback, useMemo, useState } from 'react';
import { Chess } from 'chess.js';
import { START_FEN, outcomeOf, replay } from '../chess/rules';

export interface GameLoad { startFen: string; sans: string[] }

/** Parse PGN text (with or without headers/FEN setup) into a start position and SAN list. Throws on invalid PGN. */
export function parsePgn(pgn: string): GameLoad & { headers: Record<string, string> } {
  const chess = new Chess();
  chess.loadPgn(pgn);
  const headers = chess.getHeaders() as Record<string, string>;
  const startFen = headers.FEN && headers.SetUp === '1' ? headers.FEN : START_FEN;
  return { startFen, sans: chess.history(), headers };
}

/**
 * Game state for any "play on a board" screen. History is the single source of truth (start FEN + SAN list);
 * every FEN is derived by replaying through chess.js so rules can never drift from the board.
 */
export function useChessGame(initial?: Partial<GameLoad>) {
  const [startFen, setStartFen] = useState(initial?.startFen ?? START_FEN);
  const [sans, setSans] = useState<string[]>(initial?.sans ?? []);
  const [ply, setPly] = useState<number>(initial?.sans?.length ?? 0);
  const [orientation, setOrientation] = useState<'white' | 'black'>('white');

  const rep = useMemo(() => replay(sans, startFen), [sans, startFen]);
  const fen = rep.fens[Math.min(ply, rep.fens.length - 1)];
  const atLive = ply >= sans.length;

  const liveChess = useMemo(() => {
    const c = new Chess(startFen);
    for (const s of sans) c.move(s);
    return c;
  }, [startFen, sans]);
  const outcome = useMemo(() => outcomeOf(liveChess), [liveChess]);

  const lastMove: [string, string] | null = ply > 0 ? [rep.moves[ply - 1].from, rep.moves[ply - 1].to] : null;

  /** Play a (pre-validated) SAN move from the currently viewed position. Truncates later history if viewing the past. */
  const playSan = useCallback((san: string) => {
    setSans((prev) => [...prev.slice(0, ply), san]);
    setPly((p) => p + 1);
  }, [ply]);

  const undo = useCallback((count = 1) => {
    setSans((prev) => prev.slice(0, Math.max(0, prev.length - count)));
    setPly((p) => Math.max(0, Math.min(p, sans.length - count)));
  }, [sans.length]);

  const restart = useCallback((fenOverride?: string) => {
    const f = fenOverride ?? START_FEN;
    setStartFen(f); setSans([]); setPly(0);
  }, []);

  const load = useCallback((g: GameLoad) => {
    setStartFen(g.startFen); setSans(g.sans); setPly(g.sans.length);
  }, []);

  const flip = useCallback(() => setOrientation((o) => (o === 'white' ? 'black' : 'white')), []);

  return {
    startFen, sans, ply, setPly, fen, atLive, orientation, setOrientation, flip,
    moves: rep.moves, fens: rep.fens, lastMove, outcome, turn: fen.split(' ')[1] as 'w' | 'b',
    playSan, undo, restart, load,
    pgn: () => {
      const c = new Chess(startFen);
      for (const s of sans) c.move(s);
      return c.pgn();
    },
  };
}
