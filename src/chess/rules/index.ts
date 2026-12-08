import { Chess, type Move, type Square, type Color, type PieceSymbol } from 'chess.js';

export const START_FEN = 'rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1';
export type { Move, Square, Color, PieceSymbol };

export interface Replay {
  /** FEN before the first move followed by the FEN after each move. */
  fens: string[];
  moves: Move[];
}

/** Replay SAN moves from a position. Throws with a precise message on the first illegal move. */
export function replay(sans: string[], startFen: string = START_FEN): Replay {
  const chess = new Chess(startFen);
  const fens = [chess.fen()];
  const moves: Move[] = [];
  sans.forEach((san, i) => {
    let m: Move;
    try {
      m = chess.move(san);
    } catch {
      throw new Error(`Illegal move "${san}" at ply ${i + 1} from ${chess.fen()}`);
    }
    moves.push(m);
    fens.push(chess.fen());
  });
  return { fens, moves };
}

/** FEN reached after playing the SAN moves from a start position. */
export function fenAfter(sans: string[], startFen: string = START_FEN): string {
  const r = replay(sans, startFen);
  return r.fens[r.fens.length - 1];
}

export function isValidFen(fen: string): boolean {
  try { new Chess(fen); return true; } catch { return false; }
}

export type GameOutcome =
  | { over: false }
  | { over: true; kind: 'checkmate'; winner: Color; text: string }
  | { over: true; kind: 'stalemate' | 'insufficient' | 'threefold' | 'fifty' | 'draw'; winner: null; text: string };

export function outcomeOf(chess: Chess): GameOutcome {
  if (chess.isCheckmate()) {
    const winner: Color = chess.turn() === 'w' ? 'b' : 'w';
    return { over: true, kind: 'checkmate', winner, text: `Checkmate. ${winner === 'w' ? 'White' : 'Black'} wins.` };
  }
  if (chess.isStalemate()) return { over: true, kind: 'stalemate', winner: null, text: 'Stalemate. The player to move has no legal move but is not in check: a draw.' };
  if (chess.isInsufficientMaterial()) return { over: true, kind: 'insufficient', winner: null, text: 'Draw by insufficient material: neither side can possibly deliver checkmate.' };
  if (chess.isThreefoldRepetition()) return { over: true, kind: 'threefold', winner: null, text: 'Draw by threefold repetition.' };
  if (chess.isDrawByFiftyMoves()) return { over: true, kind: 'fifty', winner: null, text: 'Draw by the fifty-move rule.' };
  if (chess.isDraw()) return { over: true, kind: 'draw', winner: null, text: 'The game is drawn.' };
  return { over: false };
}

export function isPromotionMove(fen: string, from: string, to: string): boolean {
  const chess = new Chess(fen);
  const piece = chess.get(from as Square);
  if (!piece || piece.type !== 'p') return false;
  const rank = to[1];
  return (piece.color === 'w' && rank === '8') || (piece.color === 'b' && rank === '1');
}

export function legalTargets(fen: string, from: string): { to: Square; capture: boolean }[] {
  const chess = new Chess(fen);
  return chess.moves({ square: from as Square, verbose: true }).map((m) => ({ to: m.to, capture: m.isCapture() }));
}

export function tryMove(fen: string, from: string, to: string, promotion?: string): Move | null {
  const chess = new Chess(fen);
  try {
    return chess.move({ from, to, promotion });
  } catch {
    return null;
  }
}

export function kingSquare(fen: string, color: Color): Square | null {
  const chess = new Chess(fen);
  for (const row of chess.board()) for (const sq of row) if (sq && sq.type === 'k' && sq.color === color) return sq.square;
  return null;
}

export function inCheckSquare(fen: string): Square | null {
  const chess = new Chess(fen);
  return chess.isCheck() ? kingSquare(fen, chess.turn()) : null;
}

export const PIECE_VALUE: Record<PieceSymbol, number> = { p: 1, n: 3, b: 3, r: 5, q: 9, k: 0 };

export function materialBalance(fen: string): number {
  const chess = new Chess(fen);
  let bal = 0;
  for (const row of chess.board()) for (const sq of row) if (sq) bal += (sq.color === 'w' ? 1 : -1) * PIECE_VALUE[sq.type];
  return bal;
}

/** Squares of `color`'s pieces (excluding the king) that no friendly piece defends. */
export function undefendedPieces(fen: string, color: Color): Square[] {
  const chess = new Chess(fen);
  const out: Square[] = [];
  for (const row of chess.board()) {
    for (const sq of row) {
      if (!sq || sq.color !== color || sq.type === 'k') continue;
      if (chess.attackers(sq.square, color).length === 0) out.push(sq.square);
    }
  }
  return out;
}

/** Pieces of `color` that the opponent attacks and that are either undefended or worth more than the lowest attacker. */
export function piecesUnderThreat(fen: string, color: Color): { square: Square; type: PieceSymbol; attackers: Square[] }[] {
  const chess = new Chess(fen);
  const enemy: Color = color === 'w' ? 'b' : 'w';
  const out: { square: Square; type: PieceSymbol; attackers: Square[] }[] = [];
  for (const row of chess.board()) {
    for (const sq of row) {
      if (!sq || sq.color !== color || sq.type === 'k') continue;
      const atk = chess.attackers(sq.square, enemy);
      if (!atk.length) continue;
      const defended = chess.attackers(sq.square, color).length > 0;
      const lowest = Math.min(...atk.map((a) => PIECE_VALUE[chess.get(a)!.type]));
      if (!defended || lowest < PIECE_VALUE[sq.type]) out.push({ square: sq.square, type: sq.type, attackers: atk });
    }
  }
  return out;
}

/** Flip side to move without making a move ("null move") - used to ask what the opponent threatens. */
export function nullMoveFen(fen: string): string {
  const parts = fen.split(' ');
  parts[1] = parts[1] === 'w' ? 'b' : 'w';
  parts[3] = '-';
  return parts.join(' ');
}

export function legalSans(fen: string): string[] {
  return new Chess(fen).moves();
}

export function sideToMove(fen: string): Color { return fen.split(' ')[1] as Color; }

/** Convert a SAN move to from/to squares in the given position, or null if illegal. */
export function sanToSquares(fen: string, san: string): { from: Square; to: Square } | null {
  try { const m = new Chess(fen).move(san); return { from: m.from, to: m.to }; } catch { return null; }
}

/** Normalise SAN so "Nf3+" and "Nf3" compare equal. */
export const stripSan = (san: string) => san.replace(/[+#?!]+/g, '');

export function sameMove(a: string, b: string): boolean { return stripSan(a) === stripSan(b); }

/** Count of positions reachable after `depth` plies (perft), used by the rules test-suite. */
export function perft(fen: string, depth: number): number {
  const chess = new Chess(fen);
  const walk = (d: number): number => {
    if (d === 0) return 1;
    let n = 0;
    for (const m of chess.moves({ verbose: true })) {
      chess.move(m);
      n += walk(d - 1);
      chess.undo();
    }
    return n;
  };
  return walk(depth);
}

/**
 * Brute-force check that `side` (the player to move) can force checkmate within `n` of its own moves
 * against any defence. Returns the mating first moves (SAN).
 */
export function forcedMateFirstMoves(fen: string, n: number): string[] {
  const chess = new Chess(fen);
  const mover = chess.turn();
  const winsIn = (k: number): boolean => {
    // mover to move; can mover mate within k moves?
    for (const m of chess.moves({ verbose: true })) {
      chess.move(m);
      let ok: boolean;
      if (chess.isCheckmate()) ok = true;
      else if (k === 1 || chess.isGameOver()) ok = false;
      else {
        const replies = chess.moves({ verbose: true });
        ok = replies.length > 0 && replies.every((r) => { chess.move(r); const res = winsIn(k - 1); chess.undo(); return res; });
      }
      chess.undo();
      if (ok) return true;
    }
    return false;
  };
  const firsts: string[] = [];
  for (const m of chess.moves({ verbose: true })) {
    chess.move(m);
    let ok: boolean;
    if (chess.isCheckmate()) ok = true;
    else if (n === 1 || chess.isGameOver()) ok = false;
    else {
      const replies = chess.moves({ verbose: true });
      ok = replies.length > 0 && replies.every((r) => { chess.move(r); const res = winsIn(n - 1); chess.undo(); return res; });
    }
    chess.undo();
    if (ok) firsts.push(m.san);
  }
  void mover;
  return firsts;
}
