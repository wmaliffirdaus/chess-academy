/** Shared content types. Every FEN / SAN line in these structures is machine-verified by tests/content.test.ts. */

export type Arrow = [string, string];
export type Level = 'beginner' | 'intermediate' | 'advanced';

/** A position is either a FEN or "these SAN moves played from `from` (default: start position)". */
export interface PositionSpec { fen?: string; moves?: string[]; from?: string }

export interface DemoMove { san: string; note: string }

export type Block =
  | { type: 'text'; heading?: string; paragraphs?: string[]; bullets?: string[]; callout?: string }
  | ({ type: 'position'; title?: string; caption: string; arrows?: Arrow[]; highlights?: string[]; flip?: boolean } & PositionSpec)
  | ({ type: 'demo'; title: string; intro?: string; moves: DemoMove[]; flip?: boolean; start?: PositionSpec } )
  | ({ type: 'exercise'; id: string; /** true = a strategic/rules exercise that is not an engine-best tactic */ noEngine?: boolean; prompt: string; solutions: string[]; hint: string; explanation: string; wrong?: Record<string, string>; arrows?: Arrow[]; flip?: boolean } & PositionSpec);

export interface Lesson {
  id: string;
  title: string;
  summary: string;
  minutes: number;
  objectives: string[];
  blocks: Block[];
  /** Short self-check shown at the end of the lesson. */
  check?: Question[];
}

export type QuestionType = 'multiple-choice' | 'true-false' | 'best-move' | 'tactical-pattern' | 'predict-opponent' | 'evaluate-position';

export interface Question {
  id: string;
  type: QuestionType;
  prompt: string;
  /** Optional board to show with the question. */
  fen?: string;
  moves?: string[]; from?: string;
  flip?: boolean;
  arrows?: Arrow[];
  options?: string[];
  /** Index of the correct option (not used by best-move). */
  answer?: number;
  /** best-move: accepted SAN moves played directly on the board. */
  bestMoves?: string[];
  explanation: string;
  misconception?: string;
}

export interface Module {
  id: string;
  number: number;
  title: string;
  level: Level;
  summary: string;
  objectives: string[];
  lessons: Lesson[];
  assessment: Question[];
  passMark: number;
}

/** Opening repertoire. `line` is the main demonstration; the trainer plays the opponent's side from it. */
export interface Opening {
  id: string;
  name: string;
  side: 'white' | 'black';
  eco: string;
  level: Level;
  summary: string;
  /** Moves defining the opening (shown as "starting moves"). */
  startMoves: string[];
  line: DemoMove[];
  /** For Black repertoires: the White move(s) that precede `line[0]` are included in `line` (white moves first). */
  ideas: string[];
  structures: string[];
  tactics: string[];
  mistakes: { title: string; text: string; moves?: string[] }[];
  responses: { when: string; reply: string }[];
  practice: { id: string; prompt: string; moves: string[]; solutions: string[]; hint: string; explanation: string; wrong?: Record<string, string> }[];
  /** When the student plays a plausible wrong move in the trainer, explain why it is strategically worse. */
  whyNot?: Record<string, string>;
}

export type PuzzleCategory =
  | 'fork' | 'pin' | 'skewer' | 'discovered' | 'double-attack'
  | 'mate-in-1' | 'mate-in-2' | 'mate-in-3' | 'defence' | 'win-material';

export interface Puzzle {
  id: string;
  category: PuzzleCategory;
  level: Level;
  title: string;
  fen?: string; moves?: string[]; from?: string;
  /** Full solution in SAN, alternating: solver move, opponent reply, solver move... */
  solution: string[];
  instruction: string;
  explanation: string;
  /** For mate puzzles: any first move that forces mate in this many moves is accepted. */
  mateIn?: number;
  /** Extra accepted first moves (SAN). */
  alternatives?: string[];
}

export interface CalculationExercise {
  id: string;
  level: Level;
  title: string;
  fen?: string; moves?: string[]; from?: string;
  question: string;
  /** Forced line (solver, reply, solver, ...). */
  line: string[];
  explanation: string;
}

export interface EndgameChallenge {
  id: string;
  title: string;
  level: Level;
  fen: string;
  goal: 'win' | 'draw';
  /** Side the student plays. */
  side: 'white' | 'black';
  theme: string;
  idea: string;
  /** Principal line: student move, reply, student move... */
  line: string[];
  explanation: string;
  hints: string[];
  wrong?: Record<string, string>;
  /** Alternative accepted first moves (SAN) with the same idea. */
  alternatives?: string[];
}

export interface PredictionCandidate {
  san: string;
  verdict: 'best' | 'playable' | 'weak';
  /** Opponent's best reply to this candidate and a continuation. */
  line: string[];
  why: string;
  counterattack: boolean;
}

export interface PredictionExercise {
  id: string;
  level: Level;
  title: string;
  fen?: string; moves?: string[]; from?: string;
  /** What is my opponent threatening? (the student is the side to move) */
  threat: { options: string[]; answer: number; explanation: string };
  /** The opponent's strongest move if it were their turn (SAN, played from the null-move position). */
  opponentBest: { moves: string[]; explanation: string };
  candidates: PredictionCandidate[];
  summary: string;
}
