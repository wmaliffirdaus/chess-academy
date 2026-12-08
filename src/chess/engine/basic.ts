import type { Engine, EngineLine, SearchLimits } from './types';
import type { BasicRequest } from './basic.worker';

export class BasicEngine implements Engine {
  readonly kind = 'basic' as const;
  readonly label = 'Basic built-in engine (Stockfish is unavailable)';
  private worker = new Worker(new URL('./basic.worker.ts', import.meta.url), { type: 'module' });
  private nextId = 1;

  /** `noise` and `depth` are chosen by the caller from the selected level. */
  search(fen: string, limits: SearchLimits & { noise?: number }): Promise<EngineLine[]> {
    const id = this.nextId++;
    return new Promise((resolve, reject) => {
      const onMsg = (e: MessageEvent) => {
        if (e.data?.id !== id) return;
        this.worker.removeEventListener('message', onMsg);
        resolve(e.data.lines as EngineLine[]);
      };
      this.worker.addEventListener('message', onMsg);
      this.worker.addEventListener('error', () => reject(new Error('Basic engine failed')), { once: true });
      const req: BasicRequest = { id, fen, depth: Math.min(limits.depth ?? 2, 3), noise: limits.noise ?? 0, multipv: limits.multipv ?? 1 };
      this.worker.postMessage(req);
    });
  }
  stop() { /* searches are short and run to completion */ }
  terminate() { this.worker.terminate(); }
}
