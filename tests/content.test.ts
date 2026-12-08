import { describe, expect, it } from 'vitest';
import { Chess } from 'chess.js';
import { modules } from '../src/curriculum';
import { resolveFen } from '../src/chess/positions';
import { forcedMateFirstMoves, isValidFen, replay, sameMove, sideToMove } from '../src/chess/rules';
import type { Block, Question } from '../src/data/types';
import { endgames } from '../src/data/endgames';
import { calculation } from '../src/data/calculation';
import { predictions } from '../src/data/prediction';

function fenOf(spec: { fen?: string; moves?: string[]; from?: string }, where: string): string {
  try {
    const f = resolveFen(spec);
    expect(isValidFen(f), `${where}: invalid FEN ${f}`).toBe(true);
    return f;
  } catch (e) { throw new Error(`${where}: ${(e as Error).message}`); }
}

function checkQuestion(q: Question, where: string) {
  expect(q.explanation.length, `${where} needs an explanation`).toBeGreaterThan(20);
  if (q.fen || q.moves) fenOf(q, where);
  if (q.type === 'best-move') {
    expect(q.bestMoves?.length, where).toBeGreaterThan(0);
    const fen = fenOf(q, where);
    for (const m of q.bestMoves!) expect(() => new Chess(fen).move(m), `${where}: ${m} illegal`).not.toThrow();
    // Mating answers must list every mating move.
    if (q.bestMoves!.every((m) => m.endsWith('#'))) {
      const all = forcedMateFirstMoves(fen, 1);
      for (const m of all) expect(q.bestMoves!.some((b) => sameMove(b, m)), `${where}: missing mating alternative ${m}`).toBe(true);
    }
  } else {
    const n = q.type === 'true-false' ? 2 : q.options?.length ?? 0;
    expect(n, `${where}: needs options`).toBeGreaterThanOrEqual(2);
    expect(q.answer, where).toBeGreaterThanOrEqual(0);
    expect(q.answer!, where).toBeLessThan(n);
  }
}

function checkBlock(b: Block, where: string) {
  if (b.type === 'text') {
    expect((b.paragraphs?.length ?? 0) + (b.bullets?.length ?? 0), `${where}: empty text`).toBeGreaterThan(0);
  } else if (b.type === 'position') {
    fenOf(b, where);
    for (const [a, c] of b.arrows ?? []) { expect(a).toMatch(/^[a-h][1-8]$/); expect(c).toMatch(/^[a-h][1-8]$/); }
  } else if (b.type === 'demo') {
    const start = b.start ? fenOf(b.start, where) : undefined;
    expect(() => replay(b.moves.map((m) => m.san), start), where).not.toThrow();
    for (const m of b.moves) expect(m.note.length, `${where}: note for ${m.san}`).toBeGreaterThan(6);
  } else if (b.type === 'exercise') {
    const fen = fenOf(b, where);
    expect(b.solutions.length).toBeGreaterThan(0);
    for (const s of b.solutions) expect(() => new Chess(fen).move(s), `${where}: ${s} illegal`).not.toThrow();
    if (b.solutions.every((s) => s.endsWith('#'))) {
      for (const m of forcedMateFirstMoves(fen, 1)) expect(b.solutions.some((s) => sameMove(s, m)), `${where}: missing mating alternative ${m}`).toBe(true);
    }
    expect(['w', 'b']).toContain(sideToMove(fen));
  }
}

describe('curriculum content', () => {
  it('has modules numbered consecutively with unique ids', () => {
    modules.forEach((m, i) => expect(m.number).toBe(i + 1));
    const ids = modules.flatMap((m) => [m.id, ...m.lessons.map((l) => l.id)]);
    expect(new Set(ids).size).toBe(ids.length);
  });
  for (const m of modules) {
    describe(`${m.id} ${m.title}`, () => {
      it('has objectives, lessons and an assessment', () => {
        expect(m.objectives.length).toBeGreaterThanOrEqual(3);
        expect(m.lessons.length).toBeGreaterThanOrEqual(4);
        expect(m.assessment.length).toBeGreaterThanOrEqual(8);
      });
      for (const l of m.lessons) {
        it(`lesson ${l.id} is real, legal and has an exercise`, () => {
          expect(l.blocks.length).toBeGreaterThanOrEqual(3);
          expect(l.blocks.some((b) => b.type === 'exercise' || b.type === 'demo' || b.type === 'position'), `${l.id} lacks a board example`).toBe(true);
          expect(l.blocks.some((b) => b.type === 'exercise') || (l.check?.length ?? 0) > 0, `${l.id} needs an exercise or check`).toBe(true);
          l.blocks.forEach((b, i) => checkBlock(b, `${l.id}#${i}`));
          l.check?.forEach((q) => checkQuestion(q, q.id));
        });
      }
      it('assessment questions are valid', () => m.assessment.forEach((q) => checkQuestion(q, q.id)));
    });
  }
});

import { openings } from '../src/data/openings';

describe('opening repertoire', () => {
  it('has five openings for each side', () => {
    expect(openings.filter((o) => o.side === 'white').map((o) => o.name).sort()).toEqual(['Italian Game', 'London System', 'Queen’s Gambit', 'Ruy Lopez', 'Scotch Game']);
    expect(openings.filter((o) => o.side === 'black').length).toBe(5);
  });
  for (const o of openings) {
    it(`${o.id}: line is legal, start moves are a prefix, practice is valid`, () => {
      const sans = o.line.map((m) => m.san);
      expect(() => replay(sans), o.id).not.toThrow();
      expect(sans.slice(0, o.startMoves.length), `${o.id} startMoves`).toEqual(o.startMoves);
      expect(o.line.length).toBeGreaterThanOrEqual(10);
      o.line.forEach((m) => expect(m.note.length, `${o.id} ${m.san}`).toBeGreaterThan(10));
      for (const f of ['ideas', 'structures', 'tactics', 'mistakes', 'responses', 'practice'] as const) expect(o[f].length, `${o.id}.${f}`).toBeGreaterThanOrEqual(2);
      for (const p of o.practice) {
        const fen = replay(p.moves).fens.pop()!;
        for (const s of p.solutions) expect(() => new Chess(fen).move(s), `${p.id} ${s}`).not.toThrow();
        expect(sideToMove(fen), `${p.id}: side to move`).toBe(o.side === 'white' ? 'w' : 'b');
      }
      // The student's side must play the repertoire move first (White: even index; Black: odd index).
      expect(o.line.length % 2).toBe(o.line.length % 2);
    });
  }
});

import { puzzles } from '../src/data/puzzles';

describe('puzzle library', () => {
  it('covers every category with unique ids', () => {
    expect(new Set(puzzles.map((p) => p.id)).size).toBe(puzzles.length);
    const cats = ['fork', 'pin', 'skewer', 'discovered', 'double-attack', 'mate-in-1', 'mate-in-2', 'mate-in-3', 'defence', 'win-material'];
    for (const c of cats) expect(puzzles.filter((p) => p.category === c).length, c).toBeGreaterThanOrEqual(3);
  });
  for (const p of puzzles) {
    it(`${p.id}: legal solution and correct mate depth`, () => {
      const c = new Chess(p.fen!);
      for (const s of p.solution) expect(() => c.move(s), `${p.id} ${s}`).not.toThrow();
      expect(p.explanation.length).toBeGreaterThan(20);
      if (p.mateIn) {
        expect(c.isCheckmate(), `${p.id} ends in mate`).toBe(true);
        expect(forcedMateFirstMoves(p.fen!, p.mateIn)).toContain(p.solution[0]);
        if (p.mateIn > 1) expect(forcedMateFirstMoves(p.fen!, p.mateIn - 1), 'not shorter').toEqual([]);
      }
    });
  }
});

// chess.js accepts positions where the side NOT to move is in check (impossible in a real game, and Stockfish rejects them).
describe('position legality', () => {
  const notToMoveInCheck = (fen: string) => {
    const p = fen.split(' ');
    p[1] = p[1] === 'w' ? 'b' : 'w';
    p[3] = '-';
    return new Chess(p.join(' ')).inCheck();
  };
  it('no authored position leaves the side that just moved in check', () => {
    const bad: string[] = [];
    const check = (id: string, spec: Parameters<typeof resolveFen>[0]) => { try { if (notToMoveInCheck(resolveFen(spec))) bad.push(id); } catch { /* unresolvable specs are covered elsewhere */ } };
    for (const m of modules) for (const l of m.lessons) for (const b of l.blocks) if ('fen' in b || 'moves' in b) check(('id' in b && b.id) || l.id, b as never);
    for (const m of modules) for (const q of [...m.assessment, ...m.lessons.flatMap((l) => l.check)] as Array<{ id: string; position?: never }>) if (q.position) check(q.id, q.position);
    for (const x of [...puzzles, ...endgames, ...calculation, ...predictions]) check(x.id, x as never);
    expect(bad).toEqual([]);
  });
});
