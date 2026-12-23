import { Link } from 'react-router-dom';
import { CheckCircle2 } from 'lucide-react';
import { modules, moduleStatus, nextStep, overallProgress } from '../../curriculum';
import { modulePreview } from '../../chess/preview';
import { useProgress } from '../../services/storage';
import { MiniBoard } from '../../components/ChessBoard/MiniBoard';
import { LevelMark } from '../../components/Level/LevelMark';
import { PageHeader } from '../../components/PageHeader';
import { ProgressBar } from '../../components/Progress/ProgressBar';

const LEVELS = ['beginner', 'intermediate', 'advanced'] as const;

export default function Learn() {
  const p = useProgress();
  const overall = overallProgress(p);
  const currentId = nextStep(p)?.module.id;
  return (
    <div>
      <PageHeader title="Learn">
        From the first move to strategic planning. Work through the modules in order: each has lessons with interactive boards, exercises and a final assessment.
      </PageHeader>
      <div className="mb-8">
        <ProgressBar value={overall.fraction} label="Overall curriculum progress" />
        <p className="muted mt-2 text-sm tabular-nums">{overall.lessonsDone} of {overall.lessonsTotal} lessons complete, {overall.modulesDone} of {modules.length} modules finished</p>
      </div>
      <div className="flex flex-col gap-9" data-testid="module-list">
        {LEVELS.map((level) => (
          <section key={level} aria-labelledby={`lv-${level}`}>
            <h2 id={`lv-${level}`} className="mb-3 flex items-center text-xl capitalize"><LevelMark level={level} className="level-heading" /></h2>
            <ul className="ledger">
              {modules.filter((m) => m.level === level).map((m) => {
                const st = moduleStatus(p, m);
                return (
                  <li key={m.id}>
                    <Link to={`/learn/${m.id}`} className="ledger-row" data-testid="module-card">
                      <MiniBoard fen={modulePreview(m)} className="w-24 sm:w-32" />
                      <div className="min-w-0 flex-1">
                        <p className="muted mb-0.5 flex items-center gap-2 text-xs font-semibold">
                          Module {m.number}
                          {st.complete ? <CheckCircle2 size={15} className="text-success" aria-label="Module complete" /> : m.id === currentId && <span className="chip chip-gold">Up next</span>}
                        </p>
                        <h3 className="mb-1 text-[1.08rem] sm:text-xl">{m.title}</h3>
                        <p className="muted mb-2.5 text-[.9rem]">{m.summary}</p>
                        <ProgressBar value={st.fraction} label={`${m.title} progress`} />
                        <p className="muted mt-1.5 text-xs tabular-nums">{st.lessonsDone}/{st.lessonsTotal} lessons, assessment {st.quizPassed ? 'passed' : st.quizBest !== null ? `best ${Math.round(st.quizBest * 100)}%` : 'not taken'}</p>
                      </div>
                    </Link>
                  </li>
                );
              })}
            </ul>
          </section>
        ))}
      </div>
    </div>
  );
}
