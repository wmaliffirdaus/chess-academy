export type EngineKind = 'stockfish' | 'basic';

export interface EngineLine {
  /** Centipawns from the point of view of the side to move; mates are mapped to +/-100000. */
  cp: number;
  mate?: number;
  /** Principal variation in UCI notation. */
  pv: string[];
}

export interface SearchLimits { depth?: number; movetime?: number; multipv?: number; skill?: number }

export interface Engine {
  kind: EngineKind;
  /** Human-readable name shown to the user so the fallback is never mistaken for Stockfish. */
  label: string;
  search(fen: string, limits: SearchLimits): Promise<EngineLine[]>;
  stop(): void;
  terminate(): void;
}

export interface Level { id: string; name: string; skill: number; movetime: number; depth: number; blurb: string; basicDepth: number; basicNoise: number }

/** Computer opponent strengths. `skill` is Stockfish's Skill Level (0-20); `basic*` tunes the fallback engine. */
export const LEVELS: Level[] = [
  { id: 'beginner', name: 'Beginner', skill: 0, movetime: 80, depth: 1, blurb: 'Makes plenty of mistakes. Great for your first games.', basicDepth: 1, basicNoise: 220 },
  { id: 'easy', name: 'Easy', skill: 4, movetime: 150, depth: 4, blurb: 'Plays sensible moves but misses tactics.', basicDepth: 1, basicNoise: 90 },
  { id: 'intermediate', name: 'Intermediate', skill: 9, movetime: 300, depth: 8, blurb: 'A solid club-level opponent.', basicDepth: 2, basicNoise: 40 },
  { id: 'advanced', name: 'Advanced', skill: 14, movetime: 600, depth: 12, blurb: 'Strong tactically. Expect to be tested.', basicDepth: 3, basicNoise: 10 },
  { id: 'expert', name: 'Expert', skill: 20, movetime: 1200, depth: 18, blurb: 'Full-strength Stockfish.', basicDepth: 3, basicNoise: 0 },
];
