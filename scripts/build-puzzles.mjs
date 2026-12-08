// Builds src/data/puzzles/index.ts from engine-verified candidate files.
// Usage: node scripts/build-puzzles.mjs <dir-with-jsonl-and-txt>
import fs from 'node:fs';
import path from 'node:path';
import { Chess } from 'chess.js';

const dir = process.argv[2];
const read = (re) => fs.readdirSync(dir).filter((f) => re.test(f)).flatMap((f) =>
  fs.readFileSync(path.join(dir, f), 'utf8').split('\n').filter((l) => l.startsWith('{')).map((l) => JSON.parse(l)));
const pieces = (fen) => [...fen.split(' ')[0]].filter((c) => /[a-z]/i.test(c)).length;
const side = (fen) => (fen.split(' ')[1] === 'w' ? 'White' : 'Black');
const VAL = { p: 1, n: 3, b: 3, r: 5, q: 9, k: 100 };
const out = [];
const used = new Set();
const add = (p) => { if (!used.has(p.fen)) { used.add(p.fen); out.push(p); } };

function legalSolution(fen, sol) {
  try { const c = new Chess(fen); for (const m of sol) c.move(m); return true; } catch { return false; }
}
function isMateIn(fen, n) { // solver to move, forced mate within n
  const c = new Chess(fen);
  const rec = (depth) => {
    for (const m of c.moves()) {
      c.move(m);
      let ok;
      if (c.isCheckmate()) ok = true;
      else if (depth > 1 && !c.isGameOver()) { const rs = c.moves(); ok = rs.length > 0 && rs.every((r) => { c.move(r); const v = rec(depth - 1); c.undo(); return v; }); }
      else ok = false;
      c.undo();
      if (ok) return true;
    }
    return false;
  };
  return rec(n);
}
function firstMatesIn(fen, n) {
  const c = new Chess(fen); const res = [];
  for (const m of c.moves()) {
    c.move(m);
    let ok;
    if (c.isCheckmate()) ok = true;
    else if (n > 1 && !c.isGameOver()) { ok = c.moves().every((r) => { c.move(r); const v = isMateIn(c.fen(), n - 1); c.undo(); return v; }); }
    else ok = false;
    c.undo(); if (ok) res.push(m);
  }
  return res;
}

// ---- Mates ----
const mateTitles = { 1: 'Mate in one', 2: 'Mate in two', 3: 'Mate in three' };
const mateExpl = {
  1: (s) => `${s} has a single move that checkmates: the king is attacked and every escape square is covered or blocked.`,
  2: (s) => `Start with a forcing check. Whatever ${s === 'White' ? 'Black' : 'White'} replies, a second move finishes the job.`,
  3: (s) => `Keep making forcing moves. Every defence runs out of squares by the third move.`,
};
const m = [];
const mateFiles = {};
for (const f of fs.readdirSync(dir).filter((x) => /^m\d.*\.txt$/.test(x))) {
  for (const l of fs.readFileSync(path.join(dir, f), 'utf8').split('\n')) {
    const [name, fen] = l.split('|'); if (!fen) continue;
    const n = Number(name[1]); if (!(n >= 1 && n <= 3)) continue; m.push({ fen, n });
  }
}
for (const r of read(/^mates?\.jsonl$/)) if (r.mate) m.push({ fen: r.fen, n: r.mate, sol: r.sol });
let idx = { 1: 0, 2: 0, 3: 0 };
const mateLevel = { 1: 'beginner', 2: 'intermediate', 3: 'advanced' };
for (const { fen, n } of m.sort((a, b) => a.n - b.n || pieces(a.fen) - pieces(b.fen))) {
  try { new Chess(fen); } catch { continue; }
  if (n > 1 && isMateIn(fen, n - 1) && n - 1 >= 1) continue;
  if (!isMateIn(fen, n)) continue;
  const firsts = firstMatesIn(fen, n);
  if (!firsts.length) continue;
  // build a representative line: first mating move then stubbornest reply
  const c = new Chess(fen); const line = [];
  let depth = n; let mv = firsts[0];
  while (true) {
    c.move(mv); line.push(mv);
    if (c.isCheckmate()) break;
    depth--;
    let best = null, bestLen = -1;
    for (const r of c.moves()) { c.move(r); let k = 0; for (let d = 1; d <= depth; d++) { if (isMateIn(c.fen(), d)) { k = d; break; } } c.undo(); if (k > bestLen) { bestLen = k; best = r; } }
    c.move(best); line.push(best);
    mv = null; for (let d = 1; d <= depth; d++) { const f = firstMatesIn(c.fen(), d); if (f.length) { mv = f[0]; break; } }
    if (!mv) break;
  }
  if (!c.isCheckmate()) continue;
  idx[n]++;
  add({ id: `p-m${n}-${String(idx[n]).padStart(3, '0')}`, category: `mate-in-${n}`, level: mateLevel[n], title: `${mateTitles[n]} #${idx[n]}`, fen, mateIn: n, solution: line,
    instruction: `${side(fen)} to move. Find a forced checkmate in ${n}.`, explanation: mateExpl[n](side(fen)) + ` One winning line: ${line.join(' ')}.` });
}

// ---- Themes ----
const themeRows = read(/^themes\d+\.jsonl$/);
const THEME = {
  fork: { cat: 'fork', title: 'Fork', text: (mv, tg) => `${mv} attacks ${tg} at the same time. The opponent can only save one of them.` },
  pin: { cat: 'pin', title: 'Pin', text: (mv) => `${mv} uses a pin: a piece can't move without exposing something more valuable behind it.` },
  skewer: { cat: 'skewer', title: 'Skewer', text: (mv) => `${mv} is a skewer: the valuable piece in front must move and the piece behind it falls.` },
  discovered: { cat: 'discovered', title: 'Discovered attack', text: (mv) => `${mv} moves one piece and uncovers an attack from another, creating two threats at once.` },
};
const NAME = { p: 'pawn', n: 'knight', b: 'bishop', r: 'rook', q: 'queen', k: 'king' };
function targets(fen, san) {
  const c = new Chess(fen); const mv = c.move(san); const us = mv.color; const t = [];
  const board = c.board();
  const to = mv.to; c.load(c.fen().replace(/ [wb] /, ` ${us} `));
  for (const row of board) for (const p of row) {
    if (!p || p.color === us || p.type === 'k') continue;
    const att = c.moves({ verbose: true }).filter((x) => x.from === to && x.to === p.square);
    if (att.length) t.push(`the ${NAME[p.type]} on ${p.square}`);
  }
  return t;
}
const want = { fork: [['fork'], ['fork', 'skewer']], pin: [['pin']], skewer: [['skewer']], discovered: [['discovered']] };
const count = { fork: 10, pin: 6, skewer: 5, discovered: 4 };
THEME['double-attack'] = { cat: 'double-attack', title: 'Double attack', text: (mv, tg) => `${mv} creates two threats at once (${tg}). The opponent cannot parry both, so something falls.` };
THEME['win-material'] = { cat: 'win-material', title: 'Win material', text: (mv) => `${mv} wins material by force: look at which of your opponent's pieces are loose or pinned after it.` };
want['double-attack'] = [['fork', 'skewer']]; count['double-attack'] = 5;
want['win-material'] = [['pin', 'skewer'], ['fork', 'pin'], ['fork', 'pin', 'skewer']]; count['win-material'] = 6;
for (const [key, sets] of Object.entries(want)) {
  const pool = themeRows.filter((r) => sets.some((s) => s.length === r.themes.length && s.every((t) => r.themes.includes(t))))
    .filter((r) => r.cp >= 250 && r.cp < 3000 && pieces(r.fen) <= 28 && r.sol.length >= 1 && legalSolution(r.fen, r.sol))
    .sort((a, b) => pieces(a.fen) - pieces(b.fen) || b.cp - a.cp);
  let n = 0;
  for (const r of pool) {
    if (n >= count[key]) break;
    if (used.has(r.fen)) continue;
    const san = r.sol[0]; const tg = targets(r.fen, san);
    if ((key === 'fork' || key === 'double-attack') && tg.length < 2) continue;
    n++;
    const level = n <= Math.ceil(count[key] / 3) ? 'beginner' : n <= Math.ceil(count[key] * 0.7) ? 'intermediate' : 'advanced';
    const T = THEME[key];
    add({ id: `p-${key}-${String(n).padStart(3, '0')}`, category: T.cat, level, title: `${T.title} #${n}`, fen: r.fen, solution: [san],
      instruction: `${side(r.fen)} to move. Find the best move. ${key === 'win-material' ? 'Win material.' : key === 'double-attack' ? 'Look for a move that creates two threats.' : `Look for a ${key === 'discovered' ? 'discovered attack' : key}.`}`,
      explanation: T.text(san, tg.slice(0, 3).join(' and ') || 'two targets') + ` The engine confirms this wins at least ${Math.round(r.cp / 100)} pawns' worth of advantage.`, });
  }
}
// ---- Defence (def2.jsonl from scripts/gen-defence-alts.mjs) ----
let dn = 0;
for (const r of read(/^def2\.jsonl$/).filter((r) => r.cp > 0)) {
  dn++;
  const p = { id: `p-def-${String(dn).padStart(3, '0')}`, category: 'defence', level: dn <= 2 ? 'beginner' : 'intermediate', title: `Stop the threat #${dn}`, fen: r.fen, solution: [r.best],
    instruction: `${side(r.fen)} to move. Your opponent threatens ${r.threat}. Find the move that stops it and keeps your advantage.`,
    explanation: `${r.best} deals with the threat of ${r.threat}. Before every move, ask "what does my opponent want to do next?" and answer that first.` };
  if (r.alts.length) p.alternatives = r.alts;
  add(p);
}
for (const p of out) { if (p.mateIn && !p.fen) throw new Error('bad'); }
const counts = out.reduce((a, p) => ((a[p.category] = (a[p.category] || 0) + 1), a), {});
console.error(counts);
const body = out.map((p) => '  ' + JSON.stringify(p).replace(/"(\w+)":/g, '$1:').replace(/'/g, "\\'").replace(/"/g, "'")).join(',\n');
fs.writeFileSync('src/data/puzzles/index.ts', `import type { Puzzle } from '../types';

// Generated by scripts/build-puzzles.mjs from engine-verified candidates, then replayed by tests/content.test.ts.
export const puzzles: Puzzle[] = [
${body},
];

export function dailyPuzzle(date = new Date()): Puzzle {
  const day = Math.floor(Date.UTC(date.getFullYear(), date.getMonth(), date.getDate()) / 86400000);
  return puzzles[day % puzzles.length];
}
`);
