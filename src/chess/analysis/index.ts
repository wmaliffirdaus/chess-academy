import { Chess, type PieceSymbol } from 'chess.js';
import type { Engine, EngineLine } from '../engine/types';
import { uciToSan } from '../engine/uci';

export type MoveClass = 'best' | 'good' | 'inaccuracy' | 'mistake' | 'blunder';

export interface MoveReview {
  ply: number;            // 1-based index of the move in the game
  san: string;
  color: 'w' | 'b';
  /** Centipawn loss compared with the engine's best move (0 = best). */
  loss: number;
  cls: MoveClass;
  bestSan: string | null;
  missedTactic: boolean;
  explanation: string;
  /** Evaluation in centipawns from White's point of view after the move. */
  evalAfter: number;
}

export interface GameAnalysis {
  /** White-POV evaluation of every position (index 0 = start position). */
  evals: number[];
  moves: MoveReview[];
  critical: number[];     // ply numbers of the biggest swings
  accuracy: { w: number; b: number };
  engineLabel: string;
}

const NAME: Record<PieceSymbol, string> = { p: 'pawn', n: 'knight', b: 'bishop', r: 'rook', q: 'queen', k: 'king' };
const MATE_CAP = 1500;
const clamp = (cp: number) => Math.max(-MATE_CAP, Math.min(MATE_CAP, cp));

export function classify(loss: number): MoveClass {
  if (loss <= 15) return 'best';
  if (loss <= 60) return 'good';
  if (loss <= 140) return 'inaccuracy';
  if (loss <= 300) return 'mistake';
  return 'blunder';
}

/** Plain-language reading of an evaluation (centipawns from White's side) for beginners. */
export function explainEval(cpWhite: number): string {
  const a = Math.abs(cpWhite);
  const side = cpWhite > 0 ? 'White' : 'Black';
  if (a >= 90000) return `${side} has a forced checkmate.`;
  if (a < 30) return 'The position is roughly equal. Neither side has a real advantage.';
  if (a < 100) return `${side} is slightly better, about a third of a pawn up in value. Small, but it can matter.`;
  if (a < 250) return `${side} has a clear advantage, worth roughly ${(a / 100).toFixed(1)} pawns. Good technique should convert it.`;
  if (a < 600) return `${side} has a large advantage, worth about ${(a / 100).toFixed(0)} pawns, roughly a whole piece.`;
  return `${side} is winning. The advantage is decisive.`;
}

export const formatEval = (cpWhite: number): string => {
  if (Math.abs(cpWhite) >= 90000) return cpWhite > 0 ? '+M' : '-M';
  const v = (cpWhite / 100).toFixed(1);
  return cpWhite > 0 ? `+${v}` : v;
};

/** If the side to move passed, would the opponent have checkmate in one? Returns that move. */
function opponentMateThreat(fen: string): string | null {
  const parts = fen.split(' '); parts[1] = parts[1] === 'w' ? 'b' : 'w'; parts[3] = '-';
  try {
    const c = new Chess(parts.join(' '));
    for (const m of c.moves()) { c.move(m); const mate = c.isCheckmate(); c.undo(); if (mate) return m; }
  } catch { /* invalid null-move position (side to move in check) */ }
  return null;
}

function whyBest(fen: string, bestUci: string | undefined, line: EngineLine | undefined): { text: string; tactic: boolean } {
  if (!bestUci) return { text: '', tactic: false };
  const c = new Chess(fen);
  let m;
  try { m = c.move({ from: bestUci.slice(0, 2), to: bestUci.slice(2, 4), promotion: bestUci.length > 4 ? bestUci[4] : undefined }); } catch { return { text: '', tactic: false }; }
  if (line?.mate && line.mate > 0) return { text: `It leads to forced checkmate in ${line.mate}.`, tactic: true };
  if (m.san.includes('#')) return { text: 'It is checkmate.', tactic: true };
  if (m.captured) return { text: `It wins the ${NAME[m.captured]} on ${m.to}.`, tactic: true };
  if (m.promotion) return { text: 'It promotes a pawn.', tactic: true };
  if (m.san.includes('+')) return { text: 'It gives check and keeps the initiative.', tactic: true };
  const threat = opponentMateThreat(fen);
  if (threat) return { text: `It stops your opponent's threat of ${threat}.`, tactic: false };
  return { text: 'It improves your position without giving your opponent anything to attack.', tactic: false };
}

function whatItAllowed(fenAfter: string, replyUci: string | undefined): string {
  if (!replyUci) return '';
  const c = new Chess(fenAfter);
  try {
    const r = c.move({ from: replyUci.slice(0, 2), to: replyUci.slice(2, 4), promotion: replyUci.length > 4 ? replyUci[4] : undefined });
    if (r.san.includes('#')) return `It allowed ${r.san}, checkmate.`;
    if (r.captured) return `It allowed ${r.san}, winning your ${NAME[r.captured]} on ${r.to}.`;
    if (r.san.includes('+')) return `It allowed the check ${r.san}.`;
  } catch { /* ignore */ }
  return '';
}

const VERB: Record<MoveClass, string> = { best: 'was the best move', good: 'was a good move', inaccuracy: 'was an inaccuracy', mistake: 'was a mistake', blunder: 'was a blunder' };

export interface AnalyseOptions { movetime?: number; depth?: number; onProgress?: (done: number, total: number) => void; signal?: { cancelled: boolean } }

export async function analyseGame(startFen: string, sans: string[], engine: Engine, opts: AnalyseOptions = {}): Promise<GameAnalysis | null> {
  const fens: string[] = []; const c = new Chess(startFen); fens.push(c.fen());
  const played: { san: string; uci: string; color: 'w' | 'b' }[] = [];
  for (const s of sans) { const m = c.move(s); played.push({ san: m.san, uci: m.from + m.to + (m.promotion ?? ''), color: m.color }); fens.push(c.fen()); }
  const lines: (EngineLine | undefined)[] = [];
  for (let i = 0; i < fens.length; i++) {
    if (opts.signal?.cancelled) return null;
    const over = new Chess(fens[i]).isGameOver();
    if (over) { lines.push(undefined); }
    else { const r = await engine.search(fens[i], { depth: opts.depth ?? 10, movetime: opts.movetime ?? 180, multipv: 1 }); lines.push(r[0]); }
    opts.onProgress?.(i + 1, fens.length);
  }
  const cpSide = (i: number): number => { // side-to-move POV, clamped; terminal positions are scored directly
    const l = lines[i]; const ch = new Chess(fens[i]);
    if (!l) return ch.isCheckmate() ? -MATE_CAP : 0;
    return clamp(l.cp);
  };
  const evals = fens.map((f, i) => (f.split(' ')[1] === 'w' ? 1 : -1) * cpSide(i));
  const moves: MoveReview[] = played.map((p, i) => {
    const loss = Math.max(0, cpSide(i) + cpSide(i + 1));
    const bestUci = lines[i]?.pv[0];
    const same = bestUci === p.uci;
    const cls = same ? 'best' : classify(loss);
    const bestSan = bestUci ? uciToSan(fens[i], bestUci) : null;
    const why = whyBest(fens[i], bestUci, lines[i]);
    const missed = !same && loss >= 140 && why.tactic;
    let explanation = '';
    if (cls === 'best') explanation = 'The engine agrees: this was the strongest move.';
    else if (cls === 'good') explanation = `A good move. ${bestSan ? `${bestSan} was slightly stronger.` : ''}`.trim();
    else {
      const allowed = whatItAllowed(fens[i + 1], lines[i + 1]?.pv[0]);
      explanation = `${p.san} ${VERB[cls]}. ${bestSan ? `${bestSan} was better. ${why.text}` : ''} ${allowed}`.replace(/\s+/g, ' ').trim();
      if (missed) explanation += ' You missed a tactical chance here.';
    }
    return { ply: i + 1, san: p.san, color: p.color, loss: same ? 0 : loss, cls, bestSan: same ? null : bestSan, missedTactic: missed, explanation, evalAfter: evals[i + 1] };
  });
  const swings = moves.map((m, i) => ({ ply: m.ply, d: Math.abs(evals[i + 1] - evals[i]) })).sort((a, b) => b.d - a.d).filter((x) => x.d >= 120).slice(0, 3).map((x) => x.ply).sort((a, b) => a - b);
  const acc = (color: 'w' | 'b') => {
    const mine = moves.filter((m) => m.color === color);
    if (!mine.length) return 100;
    const avg = mine.reduce((s, m) => s + Math.min(m.loss, 600), 0) / mine.length;
    return Math.max(0, Math.round(100 - avg / 6));
  };
  return { evals, moves, critical: swings, accuracy: { w: acc('w'), b: acc('b') }, engineLabel: engine.label };
}
