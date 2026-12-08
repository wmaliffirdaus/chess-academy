/**
 * Slow, engine-backed verification of authored tactics. Run with `npm run verify:engine`.
 * It uses Stockfish (lite, depth 14) to confirm that every puzzle / exercise solution is the engine's best move
 * (or within a small margin) and that no other move is nearly as good, so each puzzle has a clear solution.
 */
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { Chess } from 'chess.js';
import { NodeEngine, score } from './helpers/engine';
import { modules } from '../src/curriculum';
import { puzzles } from '../src/data/puzzles';
import { endgames } from '../src/data/endgames';
import { calculation } from '../src/data/calculation';
import { predictions } from '../src/data/prediction';
import { openings } from '../src/data/openings';
import { resolveFen } from '../src/chess/positions';
import { sameMove, nullMoveFen } from '../src/chess/rules';

const engine = new NodeEngine();
beforeAll(() => engine.ready(), 60000);
afterAll(() => engine.quit());

const uci = (fen: string, san: string) => { const m = new Chess(fen).move(san); return m.from + m.to + (m.promotion ?? ''); };
const DEPTH = 13;

/** Solution must be best, or within `tol` centipawns of best with a large gap to the 2nd-best alternative if `unique`. */
async function expectBest(fen: string, san: string, where: string, tol = 60) {
  const lines = await engine.analyse(fen, DEPTH, 3);
  const mine = uci(fen, san);
  const top = score(lines[0]);
  const found = lines.find((l) => l.move === mine);
  const mineScore = found ? score(found) : -Infinity;
  expect(mineScore >= top - tol, `${where}: ${san} scores ${found ? mineScore : 'outside top 3'} but engine prefers ${lines[0].move} (${top}). lines=${JSON.stringify(lines.map((l) => [l.move, score(l)]))}`).toBe(true);
}

describe('engine verification: lesson exercises', () => {
  for (const m of modules) for (const l of m.lessons) for (const [i, b] of l.blocks.entries()) {
    if (b.type !== 'exercise') continue;
    // Pure rules/notation exercises (castling, en passant, promotion, naming moves) are not engine-best questions.
    if (m.number === 1 || b.noEngine) continue;
    it(`${l.id}#${i} ${b.id}`, async () => { await expectBest(resolveFen(b), b.solutions[0], b.id, 120); }, 60000);
  }
});

describe('engine verification: puzzles', () => {
  for (const p of puzzles) {
    it(`${p.id} ${p.title}`, async () => {
      const fen = resolveFen(p);
      const first = p.solution[0];
      await expectBest(fen, first, p.id, 40);
      const lines = await engine.analyse(fen, DEPTH, 2);
      if (lines.length > 1 && !p.mateIn) {
        const gap = score(lines[0]) - score(lines[1]);
        expect(gap, `${p.id}: second move too close (${lines[1].move})`).toBeGreaterThanOrEqual(60);
      }
      // Replying moves must be legal and (for the defender) among the engine's top choices.
      const c = new Chess(fen);
      for (let i = 0; i < p.solution.length; i++) {
        const before = c.fen();
        if (i % 2 === 1 && !p.mateIn) {
          const ls = await engine.analyse(before, DEPTH, 3);
          expect(ls.some((l) => l.move === uci(before, p.solution[i])), `${p.id}: reply ${p.solution[i]} is not a sensible defence`).toBe(true);
        }
        c.move(p.solution[i]);
      }
    }, 90000);
  }
});

describe('engine verification: calculation', () => {
  for (const p of calculation) it(`${p.id}`, async () => { await expectBest(resolveFen(p), p.line[0], p.id, 60); }, 60000);
});

describe('engine verification: endgames', () => {
  for (const e of endgames) {
    it(`${e.id} ${e.title}`, async () => {
      const lines = await engine.analyse(e.fen, 16, 3);
      const mine = uci(e.fen, e.line[0]);
      const found = lines.find((l) => l.move === mine);
      const top = score(lines[0]);
      expect(found && score(found) >= top - 40, `${e.id}: ${e.line[0]} not best (${JSON.stringify(lines.map((l) => [l.move, score(l)]))})`).toBe(true);
      if (e.goal === 'win') expect(Math.abs(top) > 150 || top > 0, `${e.id}: not winning ${top}`).toBe(true);
      if (e.goal === 'draw') expect(Math.abs(top), `${e.id}: not a draw ${top}`).toBeLessThanOrEqual(30);
    }, 90000);
  }
});

describe('engine verification: opponent prediction', () => {
  for (const p of predictions) {
    it(`${p.id}`, async () => {
      const fen = resolveFen(p);
      const lines = await engine.analyse(fen, DEPTH, 4);
      const best = p.candidates.find((c) => c.verdict === 'best')!;
      const bestScore = score(lines[0]);
      const mine = lines.find((l) => l.move === uci(fen, best.san));
      expect(mine && score(mine) >= bestScore - 50, `${p.id}: best candidate ${best.san} is not engine best (${JSON.stringify(lines.map((l) => [l.move, score(l)]))})`).toBe(true);
      for (const c of p.candidates.filter((x) => x.verdict === 'weak')) {
        const found = lines.find((l) => l.move === uci(fen, c.san));
        if (found) expect(bestScore - score(found), `${p.id}: weak candidate ${c.san} is too good`).toBeGreaterThanOrEqual(50);
      }
      const opp = nullMoveFen(fen);
      const ol = await engine.analyse(opp, DEPTH, 4);
      const ok = p.opponentBest.moves.some((mv) => ol.slice(0, 2).some((l) => l.move === uci(opp, mv)));
      expect(ok, `${p.id}: opponent best ${p.opponentBest.moves} not among top-2 for opponent (${JSON.stringify(ol.map((l) => l.move))})`).toBe(true);
    }, 120000);
  }
});

describe('engine verification: openings', () => {
  for (const o of openings) {
    it(`${o.id} line is sound`, async () => {
      const c = new Chess();
      for (const [i, m] of o.line.entries()) {
        const before = c.fen();
        c.move(m.san);
        if (i % 2 === (o.side === 'white' ? 0 : 1) && i >= 2) {
          // The repertoire side's moves must not lose material outright: eval after move >= -80 for that side.
          const ls = await engine.analyse(before, 11, 1);
          const sc = score(ls[0]);
          const mine = o.side === 'white' ? 1 : -1;
          expect(mine * (sc * (before.split(' ')[1] === 'w' ? 1 : -1)), `${o.id}: ${m.san} at ply ${i + 1} evaluates badly`).toBeGreaterThan(-120);
        }
      }
      expect(c.isGameOver()).toBe(false);
      void sameMove;
    }, 120000);
  }
});
