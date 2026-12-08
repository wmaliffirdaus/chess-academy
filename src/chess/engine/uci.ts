import { Chess } from 'chess.js';

export function uciToSan(fen: string, uci: string): string | null {
  try {
    const m = new Chess(fen).move({ from: uci.slice(0, 2), to: uci.slice(2, 4), promotion: uci.length > 4 ? uci[4] : undefined });
    return m.san;
  } catch { return null; }
}

export function uciLineToSan(fen: string, pv: string[], max = 6): string[] {
  const c = new Chess(fen); const out: string[] = [];
  for (const u of pv.slice(0, max)) {
    try { out.push(c.move({ from: u.slice(0, 2), to: u.slice(2, 4), promotion: u.length > 4 ? u[4] : undefined }).san); } catch { break; }
  }
  return out;
}
