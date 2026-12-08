import type { Arrow, Block, DemoMove, Question } from '../data/types';

/** Compact authoring helpers. All content built with these is still verified by tests/content.test.ts. */
export const mc = (id: string, prompt: string, options: string[], answer: number, explanation: string, misconception?: string, extra: Partial<Question> = {}): Question =>
  ({ id, type: 'multiple-choice', prompt, options, answer, explanation, misconception, ...extra });
export const tf = (id: string, prompt: string, truth: boolean, explanation: string, misconception?: string): Question =>
  ({ id, type: 'true-false', prompt, answer: truth ? 0 : 1, explanation, misconception });
export const best = (id: string, prompt: string, pos: { fen?: string; moves?: string[]; from?: string }, bestMoves: string[], explanation: string, extra: Partial<Question> = {}): Question =>
  ({ id, type: 'best-move', prompt, bestMoves, explanation, ...pos, ...extra });
export const pat = (id: string, prompt: string, options: string[], answer: number, explanation: string, pos: { fen?: string; moves?: string[] } = {}): Question =>
  ({ id, type: 'tactical-pattern', prompt, options, answer, explanation, ...pos });
export const ev = (id: string, prompt: string, options: string[], answer: number, explanation: string, pos: { fen?: string; moves?: string[] } = {}): Question =>
  ({ id, type: 'evaluate-position', prompt, options, answer, explanation, ...pos });
export const pred = (id: string, prompt: string, options: string[], answer: number, explanation: string, pos: { fen?: string; moves?: string[] } = {}): Question =>
  ({ id, type: 'predict-opponent', prompt, options, answer, explanation, ...pos });

export const text = (heading: string | undefined, paragraphs: string[] = [], bullets?: string[], callout?: string): Block => ({ type: 'text', heading, paragraphs, bullets, callout });
export const position = (title: string, pos: { fen?: string; moves?: string[]; from?: string }, caption: string, arrows?: Arrow[], highlights?: string[], flip?: boolean): Block =>
  ({ type: 'position', title, caption, arrows, highlights, flip, ...pos });
export const demo = (title: string, intro: string, moves: DemoMove[], start?: { fen?: string; moves?: string[] }, flip?: boolean): Block => ({ type: 'demo', title, intro, moves, start, flip });
export const exercise = (id: string, pos: { fen?: string; moves?: string[]; from?: string }, prompt: string, solutions: string[], hint: string, explanation: string, opts: { noEngine?: boolean; wrong?: Record<string, string>; flip?: boolean } = {}): Block =>
  ({ type: 'exercise', id, prompt, solutions, hint, explanation, ...pos, ...opts });
/** Build demo moves from a list of "san | note" strings. */
export const dm = (...rows: string[]): DemoMove[] => rows.map((r) => { const i = r.indexOf('|'); return { san: r.slice(0, i).trim(), note: r.slice(i + 1).trim() }; });
