import type { Block, Lesson, Module } from '../data/types';
import { resolveFen } from './positions';
import { replay, START_FEN } from './rules';

const cache = new Map<string, string>();
const pieceCount = (fen: string) => (placement(fen).match(/[a-z]/gi) ?? []).length;
const placement = (fen: string) => fen.split(' ')[0];

function fenOf(b: Block): string | null {
  try {
    if (b.type === 'position' || b.type === 'exercise') return resolveFen(b);
    if (b.type === 'demo') return replay(b.moves.map((m) => m.san), b.start ? resolveFen(b.start) : START_FEN).fens.at(-1) ?? null;
  } catch { /* a preview is optional: fall through to the next block */ }
  return null;
}

/** The first position a lesson teaches. Bare-kings diagrams say nothing at a glance, so those fall back to the start position. */
export function lessonPreview(lesson: Lesson): string {
  const hit = cache.get(lesson.id);
  if (hit) return hit;
  let found: string | null = null;
  for (const b of lesson.blocks) {
    const fen = fenOf(b);
    if (fen && placement(fen) !== placement(START_FEN) && pieceCount(fen) > 2) { found = fen; break; }
  }
  const fen = found ?? START_FEN;
  cache.set(lesson.id, fen);
  return fen;
}

export function modulePreview(m: Module): string {
  const fens = m.lessons.map(lessonPreview).filter((f) => f !== START_FEN);
  return fens.find((f) => pieceCount(f) > 4) ?? fens[0] ?? START_FEN;
}

/** For the large home board: a sparse diagram looks empty at that size, so show the start position instead. */
export const featuredPosition = (fen: string) => (pieceCount(fen) > 4 ? fen : START_FEN);
