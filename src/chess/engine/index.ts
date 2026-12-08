import { StockfishEngine } from './stockfish';
import { BasicEngine } from './basic';
import type { Engine } from './types';

export * from './types';

export interface EngineHandle { engine: Engine; fallbackReason?: string }

const shared: { auto?: Promise<EngineHandle>; basic?: Promise<EngineHandle> } = {};

/**
 * Returns a shared engine. Stockfish is tried first; if WebAssembly or the worker is unavailable (or loading times out)
 * the basic fallback engine is used and `fallbackReason` explains why, so the UI can say so honestly.
 * Pass 'basic' (the "use Stockfish" setting turned off) to skip Stockfish entirely.
 */
export function getEngine(force?: 'basic'): Promise<EngineHandle> {
  const key = force === 'basic' ? 'basic' : 'auto';
  if (!shared[key]) {
    shared[key] = (async (): Promise<EngineHandle> => {
      if (key === 'auto') {
        try { return { engine: await StockfishEngine.create(import.meta.env.BASE_URL) }; }
        catch (e) { return { engine: new BasicEngine(), fallbackReason: e instanceof Error ? e.message : 'Stockfish could not be started' }; }
      }
      return { engine: new BasicEngine(), fallbackReason: 'Stockfish is turned off in Profile settings' };
    })();
  }
  return shared[key]!;
}

/** Convert a UCI move to a legal SAN move in a position. */
export { uciToSan } from './uci';
