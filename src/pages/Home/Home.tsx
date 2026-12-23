import { Link } from 'react-router-dom';
import { ArrowRight, Flame } from 'lucide-react';
import { nextStep, modules, moduleStatus, overallProgress } from '../../curriculum';
import { computeStreak, todayKey, useProgress } from '../../services/storage';
import { resolveFen } from '../../chess/positions';
import { dailyPuzzle } from '../../data/puzzles';
import { achievements } from '../../services/achievements';
import { ProgressBar } from '../../components/Progress/ProgressBar';
import { MiniBoard } from '../../components/ChessBoard/MiniBoard';
import { LevelMark } from '../../components/Level/LevelMark';
import { featuredPosition, lessonPreview, modulePreview } from '../../chess/preview';
import { accuracyStats } from '../../services/stats';

export default function Home() {
  const p = useProgress();
  const step = nextStep(p);
  const overall = overallProgress(p);
  const streak = computeStreak(p.daily);
  const today = p.daily[todayKey()] ?? 0;
  const goal = p.settings.dailyGoal;
  const puzzle = dailyPuzzle();
  const puzzleDone = !!p.puzzles[puzzle.id]?.solved;
  const acc = accuracyStats(p);
  const current = step ? step.module : modules[modules.length - 1];
  const cur = moduleStatus(p, current);
  const earned = achievements(p).filter((a) => a.earned).length;
  const started = overall.lessonsDone > 0;

  const nextTo = step ? (step.kind === 'lesson' ? `/learn/${step.module.id}/${step.lesson.id}` : `/learn/${step.module.id}/assessment`) : '/practice';
  const nextLabel = step ? (step.kind === 'lesson' ? step.lesson.title : `${step.module.title}: assessment`) : 'Curriculum complete: keep practising';

  const heroFen = featuredPosition(step?.kind === 'lesson' ? lessonPreview(step.lesson) : modulePreview(current));
  const puzzleFen = resolveFen(puzzle);

  return (
    <div className="flex flex-col gap-8">
      <section className="stage" aria-labelledby="hero">
        <div className="min-w-0">
          <h1 id="hero" className="text-[1.75rem] sm:text-[2.4rem]">{started ? 'Pick up where you left off' : 'Learn chess, step by step'}</h1>
          <p className="mt-3 text-sm font-semibold text-gold-bright">Module {current.number}: {current.title}</p>
          <p className="mt-0.5 text-[1.02rem] text-white">{nextLabel}</p>
        </div>
        <MiniBoard fen={heroFen} className="stage-board" />
        <div className="stage-foot">
          <Link to={nextTo} className="btn btn-gold w-full sm:w-auto" data-testid="continue-learning">
            {started ? 'Continue learning' : 'Start learning'} <ArrowRight size={18} aria-hidden="true" />
          </Link>
          <div className="mt-4 max-w-md">
            <ProgressBar value={cur.fraction} label="Current module progress" />
            <p className="mt-2 text-xs tabular-nums text-fog">{cur.lessonsDone} of {cur.lessonsTotal} lessons in this module, {overall.lessonsDone} of {overall.lessonsTotal} overall</p>
          </div>
        </div>
      </section>

      <section aria-labelledby="dp">
        <h2 id="dp" className="mb-3 text-xl">Today’s puzzle</h2>
        <Link to={`/practice/puzzles?id=${puzzle.id}`} className="card lift flex items-center gap-4 p-3 sm:gap-6 sm:p-4" data-testid="daily-puzzle">
          <MiniBoard fen={puzzleFen} flip={puzzleFen.split(' ')[1] === 'b'} className="w-36 sm:w-52" />
          <span className="min-w-0 flex-1">
            <LevelMark level={puzzle.level} />
            <span className="display mt-1 block text-lg leading-snug sm:text-2xl">{puzzle.title}</span>
            <span className="muted mt-0.5 block text-sm">{puzzleFen.split(' ')[1] === 'b' ? 'Black' : 'White'} to move</span>
            <span className="mt-3 inline-flex items-center gap-1.5 text-sm font-semibold">
              {puzzleDone ? 'Solved: review it' : 'Solve it'} <ArrowRight size={16} aria-hidden="true" />
            </span>
          </span>
        </Link>
      </section>

      <section aria-labelledby="goal">
        <div className="mb-3 flex items-baseline justify-between gap-3">
          <h2 id="goal" className="text-xl">Daily goal</h2>
          <p className="flex items-center gap-1.5 text-sm font-semibold"><Flame size={16} className="text-gold" aria-hidden="true" /> {streak ? `${streak}-day streak` : 'No streak yet'}</p>
        </div>
        <div className="flex gap-1.5" role="progressbar" aria-label="Daily goal progress" aria-valuemin={0} aria-valuemax={goal} aria-valuenow={Math.min(today, goal)}>
          {Array.from({ length: goal }, (_, i) => <span key={i} className={`h-2 flex-1 rounded-full ${i < today ? 'bg-gold' : 'bg-line'}`} />)}
        </div>
        <p className="muted mt-2 text-sm">{Math.min(today, goal)} of {goal} activities done today. Lessons, puzzles, opening lines and prediction exercises all count.</p>
      </section>

      <section aria-labelledby="perf">
        <h2 id="perf" className="mb-3 text-xl">Your results</h2>
        <dl className="stats sm:grid-cols-4">
          <Stat label="Puzzles solved" value={String(acc.puzzlesSolved)} />
          <Stat label="Puzzle accuracy" value={acc.puzzleAccuracy === null ? '–' : `${acc.puzzleAccuracy}%`} />
          <Stat label="Quiz average" value={acc.quizAverage === null ? '–' : `${acc.quizAverage}%`} />
          <Stat label="Games played" value={String(p.games.length)} />
        </dl>
        <Link to="/profile" className="mt-2 inline-flex min-h-11 items-center gap-1.5 text-sm font-semibold text-slate-ink hover:text-graphite">
          {earned} of 6 achievements earned <ArrowRight size={14} aria-hidden="true" />
        </Link>
      </section>
    </div>
  );
}

function Stat({ label, value }: { label: string; value: string }) {
  return <div><dt>{label}</dt><dd>{value}</dd></div>;
}
