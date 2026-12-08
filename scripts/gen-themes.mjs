// Finds real positions with a unique forced mate in 2 or 3 by random playouts + engine search. Output: JSON lines.
import { createRequire } from 'node:module';
import { Chess } from 'chess.js';
const require = createRequire(import.meta.url);
const handlers = [];
const sf = require('stockfish')('lite-single', (l) => [...handlers].forEach((h) => h(l)));
const send = (c) => sf.processCommand(c);
const wait = (re) => new Promise((res) => { const h = (l) => { if (re.test(l)) { handlers.splice(handlers.indexOf(h), 1); res(l); } }; handlers.push(h); });
const analyse = async (fen, depth, mpv) => {
  const lines = new Map();
  const h = (l) => { if (l.startsWith('info') && l.includes(' pv ') && l.includes('score')) { const n = +(/multipv (\d+)/.exec(l)?.[1] ?? 1); const mt = /score mate (-?\d+)/.exec(l); const cp = /score cp (-?\d+)/.exec(l); lines.set(n, { mate: mt ? +mt[1] : undefined, cp: cp ? +cp[1] : undefined, pv: l.split(' pv ')[1].trim().split(' ') }); } };
  handlers.push(h); const done = wait(/^bestmove/);
  send('ucinewgame'); send(`setoption name MultiPV value ${mpv}`); send(`position fen ${fen}`); send(`go depth ${depth}`);
  await done; handlers.splice(handlers.indexOf(h), 1);
  return [...lines.entries()].sort((a, b) => a[0] - b[0]).map((x) => x[1]);
};
const san = (fen, pv) => { const c = new Chess(fen); const out = []; for (const u of pv) { try { out.push(c.move({ from: u.slice(0, 2), to: u.slice(2, 4), promotion: u[4] }).san); } catch { break; } } return out; };

const VAL = { p: 1, n: 3, b: 3, r: 5, q: 9, k: 100 };
const DIRS = { b: [[1,1],[1,-1],[-1,1],[-1,-1]], r: [[1,0],[-1,0],[0,1],[0,-1]], q: [[1,1],[1,-1],[-1,1],[-1,-1],[1,0],[-1,0],[0,1],[0,-1]] };
const sqName = (f, r) => 'abcdefgh'[f] + (r + 1);
function classify(fen, uci) {
  const c = new Chess(fen); const mover = c.turn(); const enemy = mover === 'w' ? 'b' : 'w';
  const from = uci.slice(0, 2), to = uci.slice(2, 4);
  const piecesE = (ch) => ch.board().flat().filter((p) => p && p.color === enemy);
  const before = {}; for (const p of piecesE(c)) before[p.square] = new Set(c.attackers(p.square, mover));
  let mv; try { mv = c.move({ from, to, promotion: uci[4] }); } catch { return []; }
  const themes = [];
  const moved = c.get(to); if (!moved) return [];
  const targets = [];
  for (const p of piecesE(c)) {
    const atk = c.attackers(p.square, mover); if (!atk.length) continue;
    const def = c.attackers(p.square, enemy).length > 0;
    const low = Math.min(...atk.map((a) => VAL[c.get(a).type]));
    if (p.type === 'k' || !def || low < VAL[p.type]) targets.push({ sq: p.square, by: atk, type: p.type });
  }
  const byMoved = targets.filter((t) => t.by.includes(to));
  if (byMoved.length >= 2 || (c.isCheck() && byMoved.length >= 1 && moved.type !== 'q' && byMoved.some((t) => t.type !== 'k'))) if (byMoved.filter((t)=>t.type!=='p').length>=2 || c.isCheck()) themes.push('fork');
  const disc = targets.filter((t) => t.by.some((a) => a !== to && !(before[t.sq] ?? new Set()).has(a)));
  if (disc.length >= 1 && !mv.captured) themes.push('discovered');
  if (DIRS[moved.type]) {
    const [ff, fr] = [to.charCodeAt(0) - 97, +to[1] - 1];
    for (const [df, dr] of DIRS[moved.type]) {
      let f = ff + df, r = fr + dr, first = null;
      while (f >= 0 && f < 8 && r >= 0 && r < 8) {
        const p = c.get(sqName(f, r));
        if (p) { if (p.color === mover) break; if (!first) first = p; else { if (VAL[p.type] > VAL[first.type] && first.type !== 'p') themes.push('pin'); else if (VAL[first.type] > VAL[p.type] && VAL[first.type] >= 5) themes.push('skewer'); break; } }
        f += df; r += dr;
      }
    }
  }
  return [...new Set(themes)];
}
let seed = Number(process.env.SEED ?? 7);
const rnd = () => { seed = (seed * 1664525 + 1013904223) % 4294967296; return seed / 4294967296; };
const openings = [[], ['e4', 'e5', 'Nf3', 'Nc6'], ['d4', 'd5', 'c4'], ['e4', 'c5'], ['e4', 'e6', 'd4', 'd5'], ['d4', 'Nf6', 'c4', 'g6'], ['e4', 'e5', 'Nf3', 'Nc6', 'Bc4', 'Bc5']];
send('uci'); send('isready'); await wait(/^readyok/);
const toCp = (l) => (l.mate !== undefined ? (l.mate > 0 ? 10000 - l.mate : -10000 - l.mate) : l.cp ?? 0);
const t0 = Date.now(); const counts = {};
while (Date.now() - t0 < Number(process.env.MS ?? 400000)) {
  const c = new Chess();
  for (const m of openings[Math.floor(rnd() * openings.length)]) c.move(m);
  const plies = 6 + Math.floor(rnd() * 26);
  for (let i = 0; i < plies && !c.isGameOver(); i++) { const ms = c.moves(); c.move(ms[Math.floor(rnd() * ms.length)]); }
  if (c.isGameOver()) continue;
  const fen = c.fen();
  const ls = await analyse(fen, 9, 2); const a = ls[0];
  if (!a || a.mate !== undefined || !ls[1]) continue;
  const best = toCp(a), second = toCp(ls[1]);
  if (best < 250 || best > 1100 || best - second < 220) continue;
  const th = classify(fen, a.pv[0]); if (!th.length) continue;
  const deep = await analyse(fen, 12, 2); if (!deep[0] || deep[0].pv[0] !== a.pv[0] || toCp(deep[0]) - toCp(deep[1] ?? { cp: -999 }) < 200) continue;
  for (const t of th) { counts[t] = (counts[t] ?? 0) + 1; }
  console.log(JSON.stringify({ fen, themes: th, cp: toCp(deep[0]), sol: san(fen, deep[0].pv).slice(0, 3) }));
}
sf.terminate();
