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
let seed = Number(process.env.SEED ?? 7);
const rnd = () => { seed = (seed * 1664525 + 1013904223) % 4294967296; return seed / 4294967296; };
const openings = [[], ['e4', 'e5', 'Nf3', 'Nc6'], ['d4', 'd5', 'c4'], ['e4', 'c5'], ['e4', 'e6', 'd4', 'd5'], ['d4', 'Nf6', 'c4', 'g6'], ['e4', 'e5', 'Nf3', 'Nc6', 'Bc4', 'Bc5']];
const sf0 = send('uci'); void sf0; send('isready'); await wait(/^readyok/);
const want = Number(process.env.N ?? 20); const found = [];
const t0 = Date.now();
while (found.length < want && Date.now() - t0 < Number(process.env.MS ?? 400000)) {
  const c = new Chess();
  for (const m of openings[Math.floor(rnd() * openings.length)]) c.move(m);
  const plies = 8 + Math.floor(rnd() * 24);
  for (let i = 0; i < plies && !c.isGameOver(); i++) { const ms = c.moves(); c.move(ms[Math.floor(rnd() * ms.length)]); }
  if (c.isGameOver()) continue;
  const fen = c.fen();
  const ls = await analyse(fen, 10, 2);
  const a = ls[0]; if (!a || a.mate === undefined || a.mate < 2 || a.mate > 3) continue;
  if (ls[1] && ls[1].mate !== undefined && ls[1].mate > 0) continue; // need a unique first move
  const sol = san(fen, a.pv);
  if (sol.length < a.mate * 2 - 1) continue;
  found.push({ fen, mate: a.mate, sol: sol.slice(0, a.mate * 2 - 1) });
  console.log(JSON.stringify({ fen, mate: a.mate, sol: sol.slice(0, a.mate * 2 - 1) }));
}
sf.terminate();
