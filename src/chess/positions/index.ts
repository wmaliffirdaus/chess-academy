import { START_FEN, replay } from '../rules';

/** Describe a position either by FEN or by the moves that lead to it from the start (or from `from`). */
export interface PositionSpec { fen?: string; moves?: string[]; from?: string }

export function resolveFen(p: PositionSpec): string {
  if (p.fen && !p.moves?.length) return p.fen;
  const r = replay(p.moves ?? [], p.from ?? p.fen ?? START_FEN);
  return r.fens[r.fens.length - 1];
}
