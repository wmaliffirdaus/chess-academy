import { Link } from 'react-router-dom';
import { CheckCircle2, ChevronRight } from 'lucide-react';
import { modules, moduleStatus, overallProgress } from '../../curriculum';
import { useProgress } from '../../services/storage';
import { PageHeader } from '../../components/PageHeader';
import { ProgressBar } from '../../components/Progress/ProgressBar';

const LEVEL_CHIP = { beginner: 'chip-success', intermediate: 'chip-gold', advanced: 'chip-danger' } as const;

export default function Learn() {
  const p = useProgress();
  const overall = overallProgress(p);
  return (
    <div>
      <PageHeader title="Learn" eyebrow="12-module curriculum">
        From the first move to strategic planning. Work through the modules in order: each has lessons with interactive boards, exercises and a final assessment.
      </PageHeader>
      <div className="card mb-5 p-4">
        <div className="mb-2 flex items-center justify-between text-sm font-semibold">
          <span>Overall progress</span>
          <span className="muted">{overall.modulesDone}/{modules.length} modules · {overall.lessonsDone}/{overall.lessonsTotal} lessons</span>
        </div>
        <ProgressBar value={overall.fraction} label="Overall curriculum progress" />
      </div>
      <ul className="grid gap-3 md:grid-cols-2" data-testid="module-list">
        {modules.map((m) => {
          const st = moduleStatus(p, m);
          return (
            <li key={m.id}>
              <Link to={`/learn/${m.id}`} className="card block h-full p-4 hover:border-slate" data-testid="module-card">
                <div className="mb-1 flex items-center justify-between gap-2">
                  <span className="eyebrow">Module {m.number}</span>
                  <span className={`chip ${LEVEL_CHIP[m.level]}`}>{m.level}</span>
                </div>
                <h2 className="mb-1 flex items-center gap-2 text-[1.05rem] font-bold">
                  {m.title} {st.complete && <CheckCircle2 size={18} className="text-success" aria-label="Module complete" />}
                </h2>
                <p className="muted mb-3 text-[.9rem]">{m.summary}</p>
                <ProgressBar value={st.fraction} label={`${m.title} progress`} />
                <p className="muted mt-2 flex items-center justify-between text-xs">
                  <span>{st.lessonsDone}/{st.lessonsTotal} lessons · assessment {st.quizPassed ? 'passed' : st.quizBest !== null ? `best ${Math.round(st.quizBest * 100)}%` : 'not taken'}</span>
                  <ChevronRight size={16} aria-hidden="true" />
                </p>
              </Link>
            </li>
          );
        })}
      </ul>
    </div>
  );
}
