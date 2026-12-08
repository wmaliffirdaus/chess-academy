// node scripts/gen-defence-alts.mjs in.jsonl out.jsonl
// For each defence candidate, lists every move within 150cp of the engine's best that also stops the mate threat.
import { createRequire } from 'node:module';
import { readFileSync, writeFileSync } from 'node:fs';
import { Chess } from 'chess.js';
const require = createRequire(import.meta.url);
const handlers = [];
const sf = require('stockfish')('lite-single', (l) => [...handlers].forEach((h) => h(l)));
const send = (c) => sf.processCommand(c);
const wait = (re) => new Promise((res) => { const h = (l) => { if (re.test(l)) { handlers.splice(handlers.indexOf(h), 1); res(l); } }; handlers.push(h); });
const analyse = async (fen, depth, mpv) => {
  const lines = new Map();
  const h = (l) => { if (l.startsWith('info') && l.includes(' pv ') && l.includes('score')) { const n = +(/multipv (\d+)/.exec(l)?.[1] ?? 1); const cp = /score cp (-?\d+)/.exec(l); const mt = /score mate (-?\d+)/.exec(l); lines.set(n, { cp: mt ? (+mt[1] > 0 ? 10000 : -10000) : +cp[1], uci: l.split(' pv ')[1].trim().split(' ')[0] }); } };
  handlers.push(h); const done = wait(/^bestmove/);
  send('ucinewgame'); send(`setoption name MultiPV value ${mpv}`); send(`position fen ${fen}`); send(`go depth ${depth}`);
  await done; handlers.splice(handlers.indexOf(h), 1);
  return [...lines.entries()].sort((a, b) => a[0] - b[0]).map((x) => x[1]);
};
const r0 = wait(/^readyok/); send('uci'); send('isready'); await r0;
const out = [];
for (const l of readFileSync(process.argv[2], 'utf8').split('\n').filter((x) => x.startsWith('{'))) {
  const r = JSON.parse(l); if (!r.threat) continue;
  const c = new Chess(r.fen);
  const safe = new Set(c.moves({ verbose: true }).filter((m) => { c.move(m); const bad = c.moves().some((x) => { c.move(x); const k = c.isCheckmate(); c.undo(); return k; }); c.undo(); return !bad; }).map((m) => m.from + m.to + (m.promotion ?? '')));
  const ls = await analyse(r.fen, 13, 8);
  if (ls.length < 6) continue;
  const best = ls[0].cp;
  const good = ls.filter((x) => safe.has(x.uci) && x.cp >= best - 150);
  if (!safe.has(ls[0].uci) || good.length > 4 || ls[5].cp >= best - 150) continue;
  const toSan = (u) => new Chess(r.fen).move({ from: u.slice(0, 2), to: u.slice(2, 4), promotion: u[4] }).san;
  out.push({ fen: r.fen, threat: r.threat, best: toSan(ls[0].uci), alts: good.slice(1).map((x) => toSan(x.uci)), cp: best });
}
writeFileSync(process.argv[3], out.map((o) => JSON.stringify(o)).join('\n') + '\n');
console.error(out.length, 'defence puzzles');
sf.terminate();
