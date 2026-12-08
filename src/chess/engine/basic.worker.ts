/// <reference lib="webworker" />
import { Chess, type Move } from 'chess.js';

/**
 * Fallback engine: a small alpha-beta searcher with material + piece-square evaluation.
 * It is much weaker than Stockfish and is always labelled as the "basic engine" in the UI.
 */
const V: Record<string, number> = { p: 100, n: 320, b: 330, r: 500, q: 900, k: 0 };
const CENTER = [0, 5, 10, 15, 15, 10, 5, 0];

function evaluate(c: Chess): number { // from the side to move's point of view
  let s = 0;
  const board = c.board();
  for (let r = 0; r < 8; r++) for (let f = 0; f < 8; f++) {
    const p = board[r][f]; if (!p) continue;
    let v = V[p.type];
    if (p.type === 'p') v += (p.color === 'w' ? (6 - r) : (r - 1)) * 6 + CENTER[f] / 2;
    else if (p.type !== 'k' && p.type !== 'r') v += (CENTER[f] + CENTER[r]) / 2;
    s += p.color === 'w' ? v : -v;
  }
  return c.turn() === 'w' ? s : -s;
}

function order(moves: Move[]): Move[] {
  return moves.map((m) => ({ m, k: (m.captured ? 10 * V[m.captured] - V[m.piece] : 0) + (m.promotion ? 800 : 0) + (m.san.includes('+') ? 50 : 0) })).sort((a, b) => b.k - a.k).map((x) => x.m);
}

function search(c: Chess, depth: number, alpha: number, beta: number, ply: number): number {
  if (c.isCheckmate()) return -100000 + ply;
  if (c.isDraw() || c.isStalemate()) return 0;
  if (depth <= 0) return quiesce(c, alpha, beta, 0);
  for (const m of order(c.moves({ verbose: true }))) {
    c.move(m);
    const v = -search(c, depth - 1, -beta, -alpha, ply + 1);
    c.undo();
    if (v >= beta) return beta;
    if (v > alpha) alpha = v;
  }
  return alpha;
}

function quiesce(c: Chess, alpha: number, beta: number, d: number): number {
  const stand = evaluate(c);
  if (d >= 4 || stand >= beta) return stand >= beta ? beta : stand;
  if (stand > alpha) alpha = stand;
  for (const m of order(c.moves({ verbose: true }).filter((x) => x.captured))) {
    c.move(m);
    const v = -quiesce(c, -beta, -alpha, d + 1);
    c.undo();
    if (v >= beta) return beta;
    if (v > alpha) alpha = v;
  }
  return alpha;
}

export interface BasicRequest { id: number; fen: string; depth: number; noise: number; multipv: number }

self.onmessage = (e: MessageEvent<BasicRequest>) => {
  const { id, fen, depth, noise, multipv } = e.data;
  const c = new Chess(fen);
  const scored: { uci: string; cp: number }[] = [];
  for (const m of order(c.moves({ verbose: true }))) {
    c.move(m);
    const v = -search(c, depth - 1, -1000000, 1000000, 1);
    c.undo();
    scored.push({ uci: m.from + m.to + (m.promotion ?? ''), cp: v });
  }
  scored.sort((a, b) => b.cp - a.cp);
  if (noise > 0 && scored.length > 1) {
    // Weaker levels sometimes choose among moves that are within `noise` centipawns of the best.
    const pool = scored.filter((s) => s.cp >= scored[0].cp - noise);
    const pick = pool[Math.floor(Math.random() * pool.length)];
    scored.splice(scored.indexOf(pick), 1); scored.unshift(pick);
  }
  (self as unknown as Worker).postMessage({ id, lines: scored.slice(0, Math.max(1, multipv)).map((s) => ({ cp: s.cp, pv: [s.uci] })) });
};
