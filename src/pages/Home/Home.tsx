import { Link } from 'react-router-dom';
import { ArrowRight, Flame, Target, Trophy } from 'lucide-react';
import { nextStep, modules, moduleStatus, overallProgress } from '../../curriculum';
import { computeStreak, todayKey, useProgress } from '../../services/storage';
import { dailyPuzzle } from '../../data/puzzles';
import { achievements } from '../../services/achievements';
import { ProgressBar } from '../../components/Progress/ProgressBar';
import { LogoMark } from '../../components/Logo/Logo';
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

  return (
    <div className="flex flex-col gap-4">
      <section className="card flex items-center gap-4 bg-graphite p-5 !border-graphite text-white">
        <LogoMark size={52} />
        <div className="min-w-0">
          <p className="text-[.72rem] font-bold uppercase tracking-[.1em] text-gold">{started ? 'Welcome back' : 'Welcome to Chess Academy'}</p>
          <h1 className="text-xl font-bold !text-white sm:text-2xl">{started ? 'Pick up where you left off' : 'Learn chess, step by step'}</h1>
          <p className="mt-0.5 text-[.9rem] text-white/80">{overall.lessonsDone} of {overall.lessonsTotal} lessons complete · {overall.modulesDone} of {modules.length} modules finished</p>
        </div>
      </section>

      <section className="card p-4" aria-labelledby="cur-mod">
        <p className="eyebrow mb-1">Current learning module</p>
        <h2 id="cur-mod" className="mb-1 text-lg font-bold">Module {current.number}: {current.title}</h2>
        <p className="muted mb-3 text-[.9rem]">{current.summary}</p>
        <ProgressBar value={cur.fraction} label="Current module progress" />
        <p className="muted mb-3 mt-1 text-xs">{cur.lessonsDone}/{cur.lessonsTotal} lessons · assessment {cur.quizPassed ? 'passed' : 'pending'}</p>
        <Link to={nextTo} className="btn btn-gold w-full sm:w-auto" data-testid="continue-learning">
          {started ? 'Continue learning' : 'Start learning'} <ArrowRight size={18} aria-hidden="true" />
        </Link>
        <p className="muted mt-2 text-[.85rem]">Recommended next: <strong className="text-graphite">{nextLabel}</strong></p>
      </section>

      <div className="grid gap-4 md:grid-cols-2">
        <section className="card p-4" aria-labelledby="goal">
          <p className="eyebrow mb-1">Daily learning goal</p>
          <h2 id="goal" className="mb-2 text-lg font-bold">{Math.min(today, goal)} of {goal} activities today</h2>
          <ProgressBar value={today / goal} label="Daily goal progress" />
          <p className="muted mt-2 text-[.85rem]">A lesson, a solved puzzle, a finished opening line or a prediction exercise each count as one activity.</p>
          <p className="mt-3 flex items-center gap-2 font-semibold"><Flame size={18} className="text-gold" aria-hidden="true" /> {streak}-day learning streak</p>
        </section>

        <section className="card p-4" aria-labelledby="dp">
          <p className="eyebrow mb-1">Daily chess puzzle</p>
          <h2 id="dp" className="mb-1 text-lg font-bold">{puzzle.title}</h2>
          <p className="muted mb-3 text-[.9rem]">{puzzle.level} · {puzzle.category.replace(/-/g, ' ')}</p>
          <Link to={`/practice/puzzles?id=${puzzle.id}`} className="btn btn-primary" data-testid="daily-puzzle">
            <Target size={18} aria-hidden="true" /> {puzzleDone ? 'Solved: review it' : 'Solve today’s puzzle'}
          </Link>
        </section>
      </div>

      <section className="card p-4" aria-labelledby="perf">
        <p className="eyebrow mb-2">Recent performance</p>
        <h2 id="perf" className="sr-only">Recent performance</h2>
        <dl className="grid grid-cols-2 gap-3 sm:grid-cols-4">
          <Stat label="Puzzles solved" value={String(acc.puzzlesSolved)} />
          <Stat label="Puzzle accuracy" value={acc.puzzleAccuracy === null ? '–' : `${acc.puzzleAccuracy}%`} />
          <Stat label="Quiz average" value={acc.quizAverage === null ? '–' : `${acc.quizAverage}%`} />
          <Stat label="Games played" value={String(p.games.length)} />
        </dl>
        <Link to="/profile" className="mt-3 inline-flex items-center gap-1 text-sm font-semibold text-slate-ink hover:text-graphite">
          <Trophy size={15} aria-hidden="true" /> {earned}/6 achievements · open profile <ArrowRight size={14} aria-hidden="true" />
        </Link>
      </section>
    </div>
  );
}

function Stat({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-xl bg-mist p-3">
      <dd className="text-xl font-bold">{value}</dd>
      <dt className="muted text-xs font-semibold">{label}</dt>
    </div>
  );
}
