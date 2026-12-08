import { StockfishEngine } from './stockfish';
import { BasicEngine } from './basic';
import type { Engine } from './types';

export * from './types';

export interface EngineHandle { engine: Engine; fallbackReason?: string }

let shared: Promise<EngineHandle> | null = null;

/**
 * Returns one shared engine for the app. Stockfish is tried first; if WebAssembly or the worker is unavailable (or loading
 * times out) the basic fallback engine is used and `fallbackReason` explains why, so the UI can say so honestly.
 */
export function getEngine(force?: 'basic'): Promise<EngineHandle> {
  if (!shared) {
    shared = (async () => {
      if (force !== 'basic') {
        try { return { engine: await StockfishEngine.create(import.meta.env.BASE_URL) }; }
        catch (e) { return { engine: new BasicEngine(), fallbackReason: e instanceof Error ? e.message : 'Stockfish could not be started' }; }
      }
      return { engine: new BasicEngine(), fallbackReason: 'Basic engine requested' };
    })();
  }
  return shared;
}

export function resetEngine() { shared?.then((h) => h.engine.terminate()).catch(() => undefined); shared = null; }

/** Convert a UCI move to a legal SAN move in a position. */
export { uciToSan } from './uci';
