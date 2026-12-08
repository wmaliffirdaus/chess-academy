import type { Move } from 'chess.js';

const NAMES: Record<string, string> = { p: 'pawn', n: 'knight', b: 'bishop', r: 'rook', q: 'queen', k: 'king' };
export const pieceName = (t: string) => NAMES[t] ?? t;

/** Format a list of SAN moves with move numbers, e.g. "1. e4 e5 2. Nf3". `startPly` 0 = White to move. */
export function formatMoveList(sans: string[], startFullmove = 1, blackFirst = false): string {
  const out: string[] = [];
  sans.forEach((san, i) => {
    const ply = i + (blackFirst ? 1 : 0);
    const num = startFullmove + Math.floor(ply / 2);
    if (ply % 2 === 0) out.push(`${num}. ${san}`);
    else if (i === 0) out.push(`${num}... ${san}`);
    else out.push(san);
  });
  return out.join(' ');
}

/** Group verbose moves into numbered rows for a move-history table. */
export function toRows(moves: Pick<Move, 'san'>[], blackFirst = false, startFullmove = 1) {
  const rows: { num: number; white?: { san: string; ply: number }; black?: { san: string; ply: number } }[] = [];
  moves.forEach((m, i) => {
    const slot = i + (blackFirst ? 1 : 0);
    const rowIdx = Math.floor(slot / 2);
    if (!rows[rowIdx]) rows[rowIdx] = { num: startFullmove + rowIdx };
    if (slot % 2 === 0) rows[rowIdx].white = { san: m.san, ply: i + 1 };
    else rows[rowIdx].black = { san: m.san, ply: i + 1 };
  });
  return rows;
}

const FIGURINE: Record<string, string> = { K: '♔', Q: '♕', R: '♖', B: '♗', N: '♘' };
/** Replace the leading piece letter of a SAN string with a figurine, for readability. */
export const figurine = (san: string) => (FIGURINE[san[0]] ? FIGURINE[san[0]] + san.slice(1) : san);

/** Plain-English description of a move, used in feedback messages. */
export function describeMove(m: Pick<Move, 'piece' | 'from' | 'to' | 'captured' | 'san' | 'promotion'>): string {
  if (m.san.startsWith('O-O-O')) return 'castles queenside';
  if (m.san.startsWith('O-O')) return 'castles kingside';
  let s = `the ${pieceName(m.piece)} on ${m.from} moves to ${m.to}`;
  if (m.captured) s += `, capturing a ${pieceName(m.captured)}`;
  if (m.promotion) s += ` and promotes to a ${pieceName(m.promotion)}`;
  if (m.san.endsWith('#')) s += ' with checkmate';
  else if (m.san.endsWith('+')) s += ' with check';
  return s;
}

/** Parse a PGN header block into a map. */
export function parsePgnHeaders(pgn: string): Record<string, string> {
  const h: Record<string, string> = {};
  for (const m of pgn.matchAll(/^\[(\w+)\s+"([^"]*)"\]/gm)) h[m[1]] = m[2];
  return h;
}
