import { Link } from 'react-router-dom';
import { CheckCircle2, Circle, Clock, ChevronRight } from 'lucide-react';
import type { Lesson } from '../../data/types';

export function LessonCard({ to, lesson, index, done }: { to: string; lesson: Lesson; index: number; done: boolean }) {
  return (
    <Link to={to} className="card flex min-h-[64px] items-center gap-3 p-3 hover:border-slate" data-testid="lesson-card">
      <span className={done ? 'text-success' : 'text-slate'} aria-label={done ? 'Completed' : 'Not completed'}>
        {done ? <CheckCircle2 size={22} /> : <Circle size={22} />}
      </span>
      <span className="min-w-0 flex-1">
        <span className="eyebrow block">Lesson {index + 1}</span>
        <span className="block font-semibold leading-snug">{lesson.title}</span>
        <span className="muted block text-[.85rem] leading-snug">{lesson.summary}</span>
      </span>
      <span className="muted hidden items-center gap-1 text-xs sm:flex"><Clock size={13} aria-hidden="true" /> {lesson.minutes} min</span>
      <ChevronRight size={18} className="text-slate" aria-hidden="true" />
    </Link>
  );
}
