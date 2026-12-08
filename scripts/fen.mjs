// node scripts/fen.mjs "e4 e5 Nf3"  -> FEN after those moves from the start position
import { Chess } from 'chess.js';
const c = new Chess(); for (const m of process.argv[2].split(/\s+/).filter(Boolean)) c.move(m); console.log(c.fen());
