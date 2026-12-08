// Authoring helper: node scripts/probe.mjs file.txt  (lines: id|fen|intendedSAN)  -> engine verdict with SAN lines
import { createRequire } from 'node:module';
import { readFileSync } from 'node:fs';
import { Chess } from 'chess.js';
const require = createRequire(import.meta.url);
const sf = require('stockfish')('lite-single', (l) => [...handlers].forEach((h) => h(l)));
const handlers = [];
const send = (c) => sf.processCommand(c);
const wait = (re) => new Promise((res) => { const h = (l) => { if (re.test(l)) { handlers.splice(handlers.indexOf(h), 1); res(l); } }; handlers.push(h); });
const analyse = async (fen, depth, mpv) => {
  const lines = new Map();
  const h = (l) => {
    if (l.startsWith('info') && l.includes(' pv ') && l.includes('score')) {
      const n = +(/multipv (\d+)/.exec(l)?.[1] ?? 1); const cp = /score cp (-?\d+)/.exec(l); const mt = /score mate (-?\d+)/.exec(l);
      lines.set(n, { cp: cp ? +cp[1] : undefined, mate: mt ? +mt[1] : undefined, pv: l.split(' pv ')[1].trim().split(' ') });
    }
  };
  handlers.push(h);
  const done = wait(/^bestmove/);
  send('ucinewgame'); send(`setoption name MultiPV value ${mpv}`); send(`position fen ${fen}`); send(`go depth ${depth}`);
  await done; handlers.splice(handlers.indexOf(h), 1);
  return [...lines.entries()].sort((a, b) => a[0] - b[0]).map((x) => x[1]);
};
const san = (fen, pv, n = 6) => { const c = new Chess(fen); const out = []; for (const u of pv.slice(0, n)) { try { out.push(c.move({ from: u.slice(0, 2), to: u.slice(2, 4), promotion: u[4] }).san); } catch { break; } } return out.join(' '); };
const ready = wait(/^readyok/); send('uci'); send('isready'); await ready;
const depth = Number(process.env.DEPTH ?? 14);
for (const row of readFileSync(process.argv[2], 'utf8').split('\n').filter((x) => x.trim() && !x.startsWith('#'))) {
  const [id, fen, intended] = row.split('|').map((s) => s.trim());
  try { new Chess(fen); } catch (e) { console.log(`${id}: INVALID FEN`); continue; }
  const ls = await analyse(fen, depth, 3);
  const f = (l) => (l.mate !== undefined ? `M${l.mate}` : String(l.cp));
  const top = san(fen, ls[0].pv);
  const first = top.split(' ')[0];
  const ok = intended && first.replace(/[+#]/g, '') === intended.replace(/[+#]/g, '') ? 'OK ' : 'DIFF';
  console.log(`${ok} ${id} [${f(ls[0])}] ${top}${ls[1] ? `   || 2nd [${f(ls[1])}] ${san(fen, ls[1].pv, 3)}` : ''}`);
}
sf.terminate();
