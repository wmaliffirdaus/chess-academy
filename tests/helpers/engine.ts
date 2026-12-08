import { createRequire } from 'node:module';

const require = createRequire(import.meta.url);

export interface PvLine { multipv: number; cp?: number; mate?: number; move: string; pv: string[] }

/** Minimal UCI wrapper around the Stockfish WASM build, used for build-time content verification. */
export class NodeEngine {
  private sf: { processCommand(c: string): void; terminate(): void };
  private listeners: ((l: string) => void)[] = [];
  constructor() {
    this.sf = require('stockfish')('lite-single', (line: string) => [...this.listeners].forEach((l) => l(line)));
  }
  private send(c: string) { this.sf.processCommand(c); }
  ready(): Promise<void> {
    return new Promise((res) => {
      const l = (line: string) => { if (line === 'readyok') { this.listeners = this.listeners.filter((x) => x !== l); res(); } };
      this.listeners.push(l);
      this.send('uci'); this.send('isready');
    });
  }
  /** Analyse a FEN to a fixed depth with MultiPV. Scores are from the side to move's point of view. */
  analyse(fen: string, depth = 14, multipv = 3): Promise<PvLine[]> {
    return new Promise((res) => {
      const lines = new Map<number, PvLine>();
      const l = (line: string) => {
        if (line.startsWith('info') && line.includes(' pv ') && line.includes(' score ')) {
          const mpv = Number(/multipv (\d+)/.exec(line)?.[1] ?? 1);
          const cp = /score cp (-?\d+)/.exec(line); const mt = /score mate (-?\d+)/.exec(line);
          const pv = line.split(' pv ')[1].trim().split(' ');
          lines.set(mpv, { multipv: mpv, cp: cp ? Number(cp[1]) : undefined, mate: mt ? Number(mt[1]) : undefined, move: pv[0], pv });
        } else if (line.startsWith('bestmove')) {
          this.listeners = this.listeners.filter((x) => x !== l);
          res([...lines.values()].sort((a, b) => a.multipv - b.multipv));
        }
      };
      this.listeners.push(l);
      this.send('ucinewgame');
      this.send(`setoption name MultiPV value ${multipv}`);
      this.send(`position fen ${fen}`);
      this.send(`go depth ${depth}`);
    });
  }
  quit() { this.sf.terminate(); }
}

/** Convert a score to centipawns, treating mates as very large values. */
export const score = (l: PvLine) => (l.mate !== undefined ? (l.mate > 0 ? 100000 - l.mate : -100000 - l.mate) : l.cp ?? 0);
