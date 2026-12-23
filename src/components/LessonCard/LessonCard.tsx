import { Link } from 'react-router-dom';
import { CheckCircle2, Clock, ChevronRight } from 'lucide-react';
import { MiniBoard } from '../ChessBoard/MiniBoard';
import { lessonPreview } from '../../chess/preview';
import type { Lesson } from '../../data/types';

export function LessonCard({ to, lesson, index, done }: { to: string; lesson: Lesson; index: number; done: boolean }) {
  return (
    <Link to={to} className="ledger-row items-center" data-testid="lesson-card">
      <MiniBoard fen={lessonPreview(lesson)} className="w-16 sm:w-20" />
      <span className="min-w-0 flex-1">
        <span className="muted flex items-center gap-1.5 text-xs font-semibold">
          Lesson {index + 1}
          {done && <span className="flex items-center gap-1 text-[#31574a]"><CheckCircle2 size={14} aria-hidden="true" /> Completed</span>}
        </span>
        <span className="display block leading-snug">{lesson.title}</span>
        <span className="muted block text-[.85rem] leading-snug">{lesson.summary}</span>
      </span>
      <span className="muted hidden items-center gap-1 text-xs sm:flex"><Clock size={13} aria-hidden="true" /> {lesson.minutes} min</span>
      <ChevronRight size={18} className="text-slate" aria-hidden="true" />
    </Link>
  );
}
