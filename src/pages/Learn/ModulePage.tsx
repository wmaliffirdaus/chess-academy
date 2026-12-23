import { Link, useParams } from 'react-router-dom';
import { ClipboardCheck, CheckCircle2 } from 'lucide-react';
import { getModule, moduleStatus } from '../../curriculum';
import { useProgress } from '../../services/storage';
import { LevelMark } from '../../components/Level/LevelMark';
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
      <PageHeader title={m.title} eyebrow={`Module ${m.number}`} back={{ to: '/learn', label: 'All modules' }}>{m.summary}</PageHeader>
      <div className="card mb-6 p-4 sm:p-5">
        <div className="mb-2 flex items-center justify-between gap-2"><h2 className="text-[1.05rem]">What you will learn</h2><LevelMark level={m.level} /></div>
        <ul className="prose-ca !mb-0 grid gap-x-6 text-[.93rem] sm:grid-cols-2">{m.objectives.map((o, i) => <li key={i}>{o}</li>)}</ul>
        <div className="mt-3"><ProgressBar value={st.fraction} label="Module progress" /></div>
        <p className="muted mt-1 text-xs">Complete every lesson and pass the assessment ({Math.round(m.passMark * 100)}%) to finish this module.</p>
      </div>
      <div className="ledger">
        {m.lessons.map((l, i) => <LessonCard key={l.id} to={`/learn/${m.id}/${l.id}`} lesson={l} index={i} done={!!p.lessons[l.id]?.done} />)}
        <Link to={`/learn/${m.id}/assessment`} className="ledger-row items-center !bg-ink text-white hover:!bg-graphite" data-testid="assessment-link">
          {st.quizPassed ? <CheckCircle2 size={22} className="text-gold-bright" /> : <ClipboardCheck size={22} className="text-gold-bright" />}
          <span className="flex-1">
            <span className="display block !text-white">Module assessment</span>
            <span className="block text-sm">{m.assessment.length} questions · pass mark {Math.round(m.passMark * 100)}%</span>
            <span className="block text-[.85rem] text-fog">
              {q ? `Best score ${Math.round(q.best * 100)}% · ${q.attempts} attempt${q.attempts > 1 ? 's' : ''}` : unlocked ? 'You have finished the lessons: take the assessment.' : 'You can take it at any time, but finish the lessons first for best results.'}
            </span>
          </span>
        </Link>
      </div>
    </div>
  );
}
