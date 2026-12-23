import type { Level } from '../../data/types';

const RANK: Record<Level, number> = { beginner: 1, intermediate: 2, advanced: 3 };

/** Difficulty as one, two or three gold bars plus the word. Red and green are reserved for right and wrong. */
export function LevelMark({ level, className = '' }: { level: Level; className?: string }) {
  return (
    <span className={`level ${className}`}>
      <span className="level-bars" aria-hidden="true">{[1, 2, 3].map((n) => <i key={n} className={n <= RANK[level] ? 'on' : ''} />)}</span>
      {level}
    </span>
  );
}
