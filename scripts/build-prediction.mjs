// node scripts/build-prediction.mjs <dir>/def.jsonl -> src/data/prediction/index.ts   (engine-computed, see tests/engine-verify.test.ts)
import { createRequire } from 'node:module';
import fs from 'node:fs';
import { Chess } from 'chess.js';
const require = createRequire(import.meta.url);
const handlers = [];
const sf = require('stockfish')('lite-single', (l) => [...handlers].forEach((h) => h(l)));
const send = (c) => sf.processCommand(c);
const wait = (re) => new Promise((res) => { const h = (l) => { if (re.test(l)) { handlers.splice(handlers.indexOf(h), 1); res(l); } }; handlers.push(h); });
const analyse = async (fen, depth, mpv) => {
  const lines = new Map();
  const h = (l) => { if (l.startsWith('info') && l.includes(' pv ') && l.includes('score')) { const n = +(/multipv (\d+)/.exec(l)?.[1] ?? 1); const cp = /score cp (-?\d+)/.exec(l); const mt = /score mate (-?\d+)/.exec(l); lines.set(n, { cp: mt ? (+mt[1] > 0 ? 10000 : -10000) : +cp[1], pv: l.split(' pv ')[1].trim().split(' ') }); } };
  handlers.push(h); const done = wait(/^bestmove/);
  send('ucinewgame'); send(`setoption name MultiPV value ${mpv}`); send(`position fen ${fen}`); send(`go depth ${depth}`);
  await done; handlers.splice(handlers.indexOf(h), 1);
  return [...lines.entries()].sort((a, b) => a[0] - b[0]).map((x) => x[1]);
};
const r0 = wait(/^readyok/); send('uci'); send('isready'); await r0;
const NAME = { p: 'pawn', n: 'knight', b: 'bishop', r: 'rook', q: 'queen', k: 'king' };
const sanLine = (fen, pv, n) => { const c = new Chess(fen); const o = []; for (const u of pv.slice(0, n)) { try { o.push(c.move({ from: u.slice(0, 2), to: u.slice(2, 4), promotion: u[4] }).san); } catch { break; } } return o; };
const uci1 = (fen, san) => { const m = new Chess(fen).move(san); return m.from + m.to + (m.promotion ?? ''); };
const hasMate = (c) => c.moves().some((x) => { c.move(x); const k = c.isCheckmate(); c.undo(); return k; });
const rows = fs.readFileSync(process.argv[2], 'utf8').split('\n').filter((l) => l.startsWith('{')).map((l) => JSON.parse(l)).filter((r) => r.threat);
const out = [];
for (const r of rows) {
  const fen = r.fen; const c = new Chess(fen);
  const ls = await analyse(fen, 13, 10);
  if (ls.length < 4) { console.error('few lines'); continue; }
  const bestSan = sanLine(fen, ls[0].pv, 1)[0];
  const stops = (san) => { c.move(san); const bad = hasMate(c); c.undo(); return !bad; };
  if (!stops(bestSan)) { console.error('best does not stop'); continue; }
  const cands = [{ san: bestSan, verdict: 'best', cp: ls[0].cp, pv: sanLine(fen, ls[0].pv, 3) }];
  const other = ls.slice(1).map((l) => ({ l, san: sanLine(fen, l.pv, 1)[0] })).find((x) => stops(x.san));
  if (!other) { console.error('no second safe move'); continue; }
  cands.push({ san: other.san, verdict: other.l.cp >= ls[0].cp - 250 ? 'playable' : 'weak', cp: other.l.cp, pv: sanLine(fen, other.l.pv, 3), safe: true });
  // A move that ignores the threat: pick a natural-looking one (capture, then check, then any) and show the mating reply.
  const unsafe = c.moves({ verbose: true }).filter((m) => !stops(m.san));
  const pickU = unsafe.find((m) => m.captured) ?? unsafe.find((m) => m.san.includes('+')) ?? unsafe[0];
  if (!pickU) { console.error('no unsafe'); continue; }
  c.move(pickU.san); const mateRep = c.moves().find((x) => { c.move(x); const k = c.isCheckmate(); c.undo(); return k; }); c.undo();
  cands.push({ san: pickU.san, verdict: 'weak', cp: -100000, pv: [pickU.san, mateRep] });
  // opponent best from the null-move position
  const parts = fen.split(' '); parts[1] = parts[1] === 'w' ? 'b' : 'w'; parts[3] = '-'; const nfen = parts.join(' ');
  let nl; try { nl = await analyse(nfen, 13, 3); } catch { continue; }
  const threatSan = sanLine(nfen, nl[0].pv, 1)[0];
  if (!threatSan.endsWith('#')) { console.error('threat not mate', threatSan); continue; }
  const oc = new Chess(nfen);
  const decoys = oc.moves({ verbose: true }).filter((m) => !m.san.endsWith('#') && (m.san.includes('x') || m.san.includes('+'))).map((m) => m.san);
  if (decoys.length < 3) { console.error('few decoys'); continue; }
  const d = decoys.slice(0, 3);
  const idx = out.length % 4; const options = [...d]; options.splice(idx, 0, threatSan);
  const mover = fen.split(' ')[1] === 'w' ? 'White' : 'Black'; const opp = mover === 'White' ? 'Black' : 'White';
  const attacker = new Chess(nfen).move(threatSan);
  const why = (cd) => {
    const x = new Chess(fen); const mv = x.move(cd.san);
    if (cd.verdict === 'weak' && !cd.safe) return `${cd.san} ignores the threat. ${opp} replies ${cd.pv[1]}, which is checkmate.`;
    if (cd.verdict === 'weak') return `${cd.san} stops the immediate mate, but it gives up too much: after ${cd.pv.slice(0, 3).join(' ')} you are clearly worse than after ${bestSan}.`;
    const bits = [];
    if (mv.captured) bits.push(`captures the ${NAME[mv.captured]} on ${mv.to}`);
    if (mv.san.includes('+')) bits.push('gives check');
    bits.push(`removes the threat of ${threatSan}`);
    return `${cd.san} ${bits.join(' and ')}. ${cd.verdict === 'best' ? 'It is also the strongest practical choice.' : 'It is safe but not as strong as the best move.'}`;
  };
  if (out.length >= 10) break;
  const n = out.length + 1;
  out.push({
    id: `pred-${String(n).padStart(3, '0')}`, level: n <= 4 ? 'beginner' : n <= 7 ? 'intermediate' : 'advanced', title: `What is ${opp} threatening? #${n}`, fen,
    threat: { options, answer: options.indexOf(threatSan), explanation: `If it were ${opp}'s move, ${threatSan} would be checkmate (${NAME[attacker.piece]} to ${attacker.to}). Always ask what your opponent wants to do before you decide what you want to do.` },
    opponentBest: { moves: [threatSan], explanation: `${opp}'s best move, if it were their turn, is ${threatSan}: checkmate. That is the threat you must deal with.` },
    candidates: cands.map((cd) => ({ san: cd.san, verdict: cd.verdict, line: cd.pv, why: why(cd), counterattack: !!cd.pv[1] && /[+#x]/.test(cd.pv[1]) })),
    summary: `Predict first: ${opp} threatened ${threatSan}. The best answer, ${bestSan}, deals with the threat; ignoring it with ${pickU.san} allows checkmate at once.`,
  });
}
console.error(out.length, 'prediction exercises');
const body = out.map((p) => '  ' + JSON.stringify(p, null, 2).replace(/\n/g, '\n  ').replace(/"(\w+)":/g, '$1:').replace(/'/g, "\\'").replace(/"/g, "'")).join(',\n');
fs.writeFileSync('src/data/prediction/index.ts', `import type { PredictionExercise } from '../types';\n\n// Generated by scripts/build-prediction.mjs (engine-computed lines and verdicts); verified by tests/engine-verify.test.ts.\nexport const predictions: PredictionExercise[] = [\n${body},\n];\n`);
sf.terminate();
