import { useParams } from 'react-router-dom';
import { getModule } from '../../curriculum';
import { actions, useProgress } from '../../services/storage';
import { PageHeader } from '../../components/PageHeader';
import { QuizRunner } from '../../components/Quiz/Quiz';

export default function AssessmentPage() {
  const { moduleId = '' } = useParams();
  const m = getModule(moduleId);
  const p = useProgress();
  if (!m) return <PageHeader title="Module not found" back={{ to: '/learn', label: 'All modules' }} />;
  const rec = p.quizzes[m.id];
  return (
    <div>
      <PageHeader title={`${m.title}: assessment`} eyebrow={`Module ${m.number}`} back={{ to: `/learn/${m.id}`, label: m.title }}>
        {m.assessment.length} questions. You need {Math.round(m.passMark * 100)}% to pass. {rec ? `Best so far: ${Math.round(rec.best * 100)}%.` : ''}
      </PageHeader>
      <QuizRunner questions={m.assessment} title={`${m.title} assessment`} passMark={m.passMark}
        onFinish={(score) => actions.recordQuiz(m.id, score, m.passMark)} finishLabel="Submit assessment" />
    </div>
  );
}
