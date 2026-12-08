import { useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { CheckCircle2 } from 'lucide-react';
import { getLesson } from '../../curriculum';
import { actions, useProgress } from '../../services/storage';
import { PageHeader } from '../../components/PageHeader';
import { renderBlock } from '../../components/Lesson/LessonBlocks';
import { QuizRunner } from '../../components/Quiz/Quiz';

export default function LessonPage() {
  const { moduleId = '', lessonId = '' } = useParams();
  const nav = useNavigate();
  const found = getLesson(moduleId, lessonId);
  const p = useProgress();
  const [checked, setChecked] = useState(false);
  if (!found) return <PageHeader title="Lesson not found" back={{ to: '/learn', label: 'All modules' }} />;
  const { module, lesson } = found;
  const idx = module.lessons.findIndex((l) => l.id === lesson.id);
  const next = module.lessons[idx + 1];
  const done = !!p.lessons[lesson.id]?.done;

  const finish = () => {
    actions.completeLesson(lesson.id);
    nav(next ? `/learn/${module.id}/${next.id}` : `/learn/${module.id}`);
  };

  return (
    <article>
      <PageHeader title={lesson.title} eyebrow={`Module ${module.number} · Lesson ${idx + 1} of ${module.lessons.length}`} back={{ to: `/learn/${module.id}`, label: module.title }}>
        {lesson.summary}
      </PageHeader>
      <div className="card mb-5 p-4">
        <p className="mb-1 text-sm font-semibold">By the end of this lesson you will be able to:</p>
        <ul className="prose-ca !mb-0 text-[.93rem]">{lesson.objectives.map((o, i) => <li key={i}>{o}</li>)}</ul>
      </div>
      <div className="flex flex-col gap-5">
        {lesson.blocks.map((b, i) => renderBlock(b, `${lesson.id}-${i}`))}
        {lesson.check && lesson.check.length > 0 && (
          <section className="card p-4">
            <h2 className="mb-3 text-lg font-bold">Knowledge check</h2>
            <QuizRunner questions={lesson.check} title="Check your understanding" onFinish={() => setChecked(true)} finishLabel="Done" />
          </section>
        )}
        <div className="card flex flex-col items-start gap-3 p-4 sm:flex-row sm:items-center sm:justify-between">
          <p className="text-[.95rem]">
            {done ? <span className="flex items-center gap-2 font-semibold text-success"><CheckCircle2 size={18} aria-hidden="true" /> Lesson completed</span>
              : lesson.check?.length && !checked ? 'Finish the knowledge check, then mark this lesson complete.' : 'Ready to move on?'}
          </p>
          <div className="flex gap-2">
            {next && <Link className="btn btn-ghost" to={`/learn/${module.id}/${next.id}`}>Skip to next</Link>}
            <button className="btn btn-primary" onClick={finish} data-testid="complete-lesson">
              {done ? (next ? 'Next lesson' : 'Back to module') : next ? 'Complete & continue' : 'Complete lesson'}
            </button>
          </div>
        </div>
      </div>
    </article>
  );
}
