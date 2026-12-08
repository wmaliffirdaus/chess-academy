import type { Engine, EngineLine, SearchLimits } from './types';

/** Wrapper around the Stockfish WebAssembly build served from /engine (single-threaded: works on GitHub Pages without special headers). */
export class StockfishEngine implements Engine {
  readonly kind = 'stockfish' as const;
  readonly label = 'Stockfish 19 (WebAssembly)';
  private worker: Worker;
  private listeners = new Set<(line: string) => void>();
  private busy: Promise<unknown> = Promise.resolve();

  private constructor(worker: Worker) {
    this.worker = worker;
    worker.onmessage = (e: MessageEvent) => {
      const line = typeof e.data === 'string' ? e.data : String((e.data as { data?: unknown })?.data ?? '');
      this.listeners.forEach((l) => l(line));
    };
  }

  private send(cmd: string) { this.worker.postMessage(cmd); }
  private wait(test: (line: string) => boolean, ms: number): Promise<string> {
    return new Promise((resolve, reject) => {
      const t = setTimeout(() => { this.listeners.delete(h); reject(new Error('Engine timed out')); }, ms);
      const h = (line: string) => { if (test(line)) { clearTimeout(t); this.listeners.delete(h); resolve(line); } };
      this.listeners.add(h);
    });
  }

  /** Starts the worker and waits for `uciok`. Rejects when WebAssembly or the worker script is unavailable. */
  static async create(baseUrl: string, timeoutMs = 10000): Promise<StockfishEngine> {
    if (typeof WebAssembly !== 'object' || typeof Worker === 'undefined') throw new Error('WebAssembly workers are not supported in this browser');
    const worker = new Worker(`${baseUrl}engine/stockfish-19-lite-single.js`);
    const engine = new StockfishEngine(worker);
    const failed = new Promise<never>((_, reject) => { worker.onerror = (e) => reject(new Error(e.message || 'Engine failed to load')); });
    try {
      const ok = engine.wait((l) => l.startsWith('uciok'), timeoutMs);
      engine.send('uci');
      await Promise.race([ok, failed]);
      const ready = engine.wait((l) => l === 'readyok', timeoutMs);
      engine.send('isready');
      await Promise.race([ready, failed]);
    } catch (e) { worker.terminate(); throw e; }
    return engine;
  }

  search(fen: string, limits: SearchLimits): Promise<EngineLine[]> {
    const run = async (): Promise<EngineLine[]> => {
      const lines = new Map<number, EngineLine>();
      const collect = (l: string) => {
        if (!l.startsWith('info') || !l.includes(' pv ') || !l.includes(' score ')) return;
        const mpv = Number(/multipv (\d+)/.exec(l)?.[1] ?? 1);
        const cp = /score cp (-?\d+)/.exec(l); const mt = /score mate (-?\d+)/.exec(l);
        const pv = l.split(' pv ')[1].trim().split(' ');
        lines.set(mpv, mt ? { cp: Number(mt[1]) > 0 ? 100000 - Number(mt[1]) : -100000 - Number(mt[1]), mate: Number(mt[1]), pv } : { cp: Number(cp?.[1] ?? 0), pv });
      };
      this.listeners.add(collect);
      try {
        this.send('ucinewgame');
        this.send(`setoption name Skill Level value ${limits.skill ?? 20}`);
        this.send(`setoption name MultiPV value ${limits.multipv ?? 1}`);
        this.send(`position fen ${fen}`);
        const done = this.wait((l) => l.startsWith('bestmove'), (limits.movetime ?? 4000) + 15000);
        this.send(`go ${limits.movetime ? `movetime ${limits.movetime}` : `depth ${limits.depth ?? 12}`}${limits.movetime && limits.depth ? ` depth ${limits.depth}` : ''}`);
        const best = await done;
        const result = [...lines.entries()].sort((a, b) => a[0] - b[0]).map((x) => x[1]);
        // With very low skill levels Stockfish may play a different move than the PV; honour the engine's own choice.
        const move = best.split(' ')[1];
        if (move && move !== '(none)' && result[0] && result[0].pv[0] !== move && (limits.skill ?? 20) < 20) result[0] = { ...result[0], pv: [move] };
        else if (move && move !== '(none)' && !result.length) result.push({ cp: 0, pv: [move] });
        return result;
      } finally { this.listeners.delete(collect); }
    };
    const p = this.busy.then(run, run);
    this.busy = p.catch(() => undefined);
    return p;
  }

  stop() { this.send('stop'); }
  terminate() { this.worker.terminate(); this.listeners.clear(); }
}
