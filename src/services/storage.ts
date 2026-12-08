/**
 * Versioned local persistence. All learning progress lives in a single localStorage
 * document so it survives refreshes and reopening the app. No network is involved;
 * Supabase sync is an optional extension (see README) and is not required.
 */
import { useSyncExternalStore } from 'react';

const KEY = 'chess-academy:progress';
export const SCHEMA_VERSION = 1;

export interface LessonRecord { done: boolean; at: number }
export interface QuizRecord { best: number; last: number; attempts: number; passed: boolean; at: number }
export interface PuzzleRecord { solved: boolean; attempts: number; firstTry: boolean; at: number }
export interface OpeningRecord { runs: number; completed: number; mistakes: number; at: number }
export interface SimpleRecord { solved: boolean; attempts: number; at: number }
export interface PredictionRecord { score: number; max: number; at: number }
export interface GameRecord {
  id: string; pgn: string; white: string; black: string; result: string;
  source: 'computer' | 'free' | 'import'; date: number; analysed?: boolean;
  opening?: string;
}
export interface Settings {
  dailyGoal: number;
  showCoordinates: boolean;
  highlightMoves: boolean;
  boardAnimation: boolean;
  engineEnabled: boolean;
}

export interface Progress {
  v: number;
  lessons: Record<string, LessonRecord>;
  quizzes: Record<string, QuizRecord>;
  puzzles: Record<string, PuzzleRecord>;
  openings: Record<string, OpeningRecord>;
  endgames: Record<string, SimpleRecord>;
  calculation: Record<string, SimpleRecord>;
  predictions: Record<string, PredictionRecord>;
  exercises: Record<string, SimpleRecord>;
  games: GameRecord[];
  /** ISO date -> number of learning activities completed that day */
  daily: Record<string, number>;
  lastActive?: string;
  analysedGames: number;
  settings: Settings;
}

export const defaultProgress = (): Progress => ({
  v: SCHEMA_VERSION,
  lessons: {}, quizzes: {}, puzzles: {}, openings: {}, endgames: {}, calculation: {},
  predictions: {}, exercises: {}, games: [], daily: {}, analysedGames: 0,
  settings: { dailyGoal: 3, showCoordinates: true, highlightMoves: true, boardAnimation: true, engineEnabled: true },
});

export const todayKey = (d = new Date()): string => {
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
};

function load(): Progress {
  try {
    const raw = typeof localStorage === 'undefined' ? null : localStorage.getItem(KEY);
    if (!raw) return defaultProgress();
    const parsed = JSON.parse(raw) as Partial<Progress>;
    const base = defaultProgress();
    // Shallow-merge so older saves gain new fields instead of crashing.
    return { ...base, ...parsed, settings: { ...base.settings, ...(parsed.settings ?? {}) }, v: SCHEMA_VERSION };
  } catch {
    return defaultProgress();
  }
}

let state: Progress = load();
const listeners = new Set<() => void>();

function persist() {
  try { localStorage.setItem(KEY, JSON.stringify(state)); } catch { /* storage full or blocked: keep in-memory state */ }
}

function commit(next: Progress) {
  state = next;
  persist();
  listeners.forEach((l) => l());
}

export function getProgress(): Progress { return state; }
export function subscribe(l: () => void) { listeners.add(l); return () => { listeners.delete(l); }; }
export function useProgress(): Progress { return useSyncExternalStore(subscribe, getProgress, getProgress); }

function bump(p: Progress): Progress {
  const k = todayKey();
  return { ...p, daily: { ...p.daily, [k]: (p.daily[k] ?? 0) + 1 }, lastActive: k };
}

export const actions = {
  completeLesson(id: string) {
    if (state.lessons[id]?.done) return;
    commit(bump({ ...state, lessons: { ...state.lessons, [id]: { done: true, at: Date.now() } } }));
  },
  recordQuiz(moduleId: string, score: number, passMark: number) {
    const prev = state.quizzes[moduleId];
    const rec: QuizRecord = {
      best: Math.max(prev?.best ?? 0, score), last: score, attempts: (prev?.attempts ?? 0) + 1,
      passed: (prev?.passed ?? false) || score >= passMark, at: Date.now(),
    };
    commit(bump({ ...state, quizzes: { ...state.quizzes, [moduleId]: rec } }));
  },
  recordExercise(id: string, solved: boolean) {
    const prev = state.exercises[id];
    const rec: SimpleRecord = { solved: solved || (prev?.solved ?? false), attempts: (prev?.attempts ?? 0) + 1, at: Date.now() };
    commit(solved && !prev?.solved ? bump({ ...state, exercises: { ...state.exercises, [id]: rec } }) : { ...state, exercises: { ...state.exercises, [id]: rec } });
  },
  recordPuzzle(id: string, solved: boolean, firstTry: boolean) {
    const prev = state.puzzles[id];
    const rec: PuzzleRecord = {
      solved: solved || (prev?.solved ?? false), attempts: (prev?.attempts ?? 0) + 1,
      firstTry: prev ? prev.firstTry : firstTry, at: Date.now(),
    };
    const next = { ...state, puzzles: { ...state.puzzles, [id]: rec } };
    commit(solved && !prev?.solved ? bump(next) : next);
  },
  recordCalculation(id: string, solved: boolean) {
    const prev = state.calculation[id];
    const rec: SimpleRecord = { solved: solved || (prev?.solved ?? false), attempts: (prev?.attempts ?? 0) + 1, at: Date.now() };
    const next = { ...state, calculation: { ...state.calculation, [id]: rec } };
    commit(solved && !prev?.solved ? bump(next) : next);
  },
  recordEndgame(id: string, solved: boolean) {
    const prev = state.endgames[id];
    const rec: SimpleRecord = { solved: solved || (prev?.solved ?? false), attempts: (prev?.attempts ?? 0) + 1, at: Date.now() };
    const next = { ...state, endgames: { ...state.endgames, [id]: rec } };
    commit(solved && !prev?.solved ? bump(next) : next);
  },
  recordOpeningRun(id: string, completed: boolean, mistakes: number) {
    const prev = state.openings[id];
    const rec: OpeningRecord = {
      runs: (prev?.runs ?? 0) + 1, completed: (prev?.completed ?? 0) + (completed ? 1 : 0),
      mistakes: (prev?.mistakes ?? 0) + mistakes, at: Date.now(),
    };
    const next = { ...state, openings: { ...state.openings, [id]: rec } };
    commit(completed ? bump(next) : next);
  },
  recordPrediction(id: string, score: number, max: number) {
    const prev = state.predictions[id];
    const better = !prev || score >= prev.score;
    const next = { ...state, predictions: { ...state.predictions, [id]: better ? { score, max, at: Date.now() } : prev } };
    commit(!prev ? bump(next) : next);
  },
  saveGame(g: GameRecord) {
    const games = [g, ...state.games.filter((x) => x.id !== g.id)].slice(0, 100);
    commit({ ...state, games });
  },
  deleteGame(id: string) { commit({ ...state, games: state.games.filter((g) => g.id !== id) }); },
  markAnalysed(id: string) {
    const games = state.games.map((g) => (g.id === id ? { ...g, analysed: true } : g));
    const first = state.games.find((g) => g.id === id && !g.analysed);
    commit({ ...state, games, analysedGames: state.analysedGames + (first ? 1 : 0) });
  },
  updateSettings(s: Partial<Settings>) { commit({ ...state, settings: { ...state.settings, ...s } }); },
  reset() { commit(defaultProgress()); },
  exportJson(): string { return JSON.stringify(state, null, 2); },
};

/** Consecutive days (ending today or yesterday) with at least one completed activity. */
export function computeStreak(daily: Record<string, number>, now = new Date()): number {
  let streak = 0;
  const d = new Date(now);
  if (!daily[todayKey(d)]) d.setDate(d.getDate() - 1); // today not started yet: streak is still alive
  while (daily[todayKey(d)]) { streak++; d.setDate(d.getDate() - 1); }
  return streak;
}
