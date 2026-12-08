import { Link, useParams } from 'react-router-dom';
import { ClipboardCheck, CheckCircle2 } from 'lucide-react';
import { getModule, moduleStatus } from '../../curriculum';
import { useProgress } from '../../services/storage';
import { PageHeader } from '../../components/PageHeader';
import { LessonCard } from '../../components/LessonCard/LessonCard';
import { ProgressBar } from '../../components/Progress/ProgressBar';

export default function ModulePage() {
  const { moduleId = '' } = useParams();
  const m = getModule(moduleId);
  const p = useProgress();
  if (!m) return <PageHeader title="Module not found" back={{ to: '/learn', label: 'All modules' }} />;
  const st = moduleStatus(p, m);
  const q = p.quizzes[m.id];
  const unlocked = st.lessonsDone === st.lessonsTotal;
  return (
    <div>
      <PageHeader title={m.title} eyebrow={`Module ${m.number} · ${m.level}`} back={{ to: '/learn', label: 'All modules' }}>{m.summary}</PageHeader>
      <div className="card mb-5 p-4">
        <p className="mb-2 text-sm font-semibold">What you will learn</p>
        <ul className="prose-ca !mb-0 grid gap-x-6 text-[.93rem] sm:grid-cols-2">{m.objectives.map((o, i) => <li key={i}>{o}</li>)}</ul>
        <div className="mt-3"><ProgressBar value={st.fraction} label="Module progress" /></div>
        <p className="muted mt-1 text-xs">Complete every lesson and pass the assessment ({Math.round(m.passMark * 100)}%) to finish this module.</p>
      </div>
      <div className="flex flex-col gap-2.5">
        {m.lessons.map((l, i) => <LessonCard key={l.id} to={`/learn/${m.id}/${l.id}`} lesson={l} index={i} done={!!p.lessons[l.id]?.done} />)}
        <Link to={`/learn/${m.id}/assessment`} className="card flex min-h-[64px] items-center gap-3 border-gold p-3 hover:border-graphite" data-testid="assessment-link">
          {st.quizPassed ? <CheckCircle2 size={22} className="text-success" /> : <ClipboardCheck size={22} className="text-gold" />}
          <span className="flex-1">
            <span className="eyebrow block">Module assessment</span>
            <span className="block font-semibold">{m.assessment.length} questions · pass mark {Math.round(m.passMark * 100)}%</span>
            <span className="muted block text-[.85rem]">
              {q ? `Best score ${Math.round(q.best * 100)}% · ${q.attempts} attempt${q.attempts > 1 ? 's' : ''}` : unlocked ? 'You have finished the lessons: take the assessment.' : 'You can take it at any time, but finish the lessons first for best results.'}
            </span>
          </span>
        </Link>
      </div>
    </div>
  );
}
