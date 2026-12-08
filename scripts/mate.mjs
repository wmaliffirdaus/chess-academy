// node scripts/mate.mjs file  (id|fen) -> mating first moves for n=1,2,3
import { readFileSync } from 'node:fs';
import { Chess } from 'chess.js';
function mates(fen, n) {
  const c = new Chess(fen);
  const winsIn = (k) => {
    for (const m of c.moves({ verbose: true })) {
      c.move(m); let ok;
      if (c.isCheckmate()) ok = true;
      else if (k === 1 || c.isGameOver()) ok = false;
      else { const rs = c.moves({ verbose: true }); ok = rs.length > 0 && rs.every((r) => { c.move(r); const x = winsIn(k - 1); c.undo(); return x; }); }
      c.undo(); if (ok) return true;
    }
    return false;
  };
  const out = [];
  for (const m of c.moves({ verbose: true })) {
    c.move(m); let ok;
    if (c.isCheckmate()) ok = true;
    else if (n === 1 || c.isGameOver()) ok = false;
    else { const rs = c.moves({ verbose: true }); ok = rs.length > 0 && rs.every((r) => { c.move(r); const x = winsIn(n - 1); c.undo(); return x; }); }
    c.undo(); if (ok) out.push(m.san);
  }
  return out;
}
for (const row of readFileSync(process.argv[2], 'utf8').split('\n').filter((x) => x.trim() && !x.startsWith('#'))) {
  const [id, fen] = row.split('|').map((s) => s.trim());
  try { new Chess(fen); } catch { console.log(id, 'INVALID'); continue; }
  const r = [1, 2, 3].map((n) => mates(fen, n));
  console.log(id, 'M1:', r[0].join(',') || '-', '| M2:', r[1].join(',') || '-', '| M3:', r[2].join(',') || '-');
}
