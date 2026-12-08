import { Chess } from 'chess.js';
import { START_FEN } from './rules';

export interface PgnMeta { white: string; black: string; result: string; date?: Date; event?: string; opening?: string }

/** Build a standards-compliant PGN (seven-tag roster plus FEN setup when needed). */
export function buildPgn(startFen: string, sans: string[], meta: PgnMeta): string {
  const c = new Chess(startFen);
  const d = meta.date ?? new Date();
  c.header('Event', meta.event ?? 'Chess Academy game', 'Site', 'Chess Academy', 'Date', `${d.getFullYear()}.${String(d.getMonth() + 1).padStart(2, '0')}.${String(d.getDate()).padStart(2, '0')}`,
    'Round', '-', 'White', meta.white, 'Black', meta.black, 'Result', meta.result);
  if (meta.opening) c.header('Opening', meta.opening);
  if (startFen !== START_FEN) c.header('SetUp', '1', 'FEN', startFen);
  for (const s of sans) c.move(s);
  return c.pgn();
}

export function resultOf(chess: Chess): string {
  if (chess.isCheckmate()) return chess.turn() === 'w' ? '0-1' : '1-0';
  if (chess.isGameOver()) return '1/2-1/2';
  return '*';
}

export function downloadText(filename: string, text: string) {
  const url = URL.createObjectURL(new Blob([text], { type: 'application/x-chess-pgn' }));
  const a = document.createElement('a'); a.href = url; a.download = filename; document.body.appendChild(a); a.click(); a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}
