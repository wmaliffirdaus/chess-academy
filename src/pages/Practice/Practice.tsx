import { Link } from 'react-router-dom';
import { BookOpen, Brain, Calculator, Crown, Eye, Target, ChevronRight } from 'lucide-react';
import type { ReactNode } from 'react';
import { PageHeader } from '../../components/PageHeader';
import { ProgressBar } from '../../components/Progress/ProgressBar';
import { puzzles } from '../../data/puzzles';
import { openings } from '../../data/openings';
import { endgames } from '../../data/endgames';
import { calculation } from '../../data/calculation';
import { predictions } from '../../data/prediction';
import { useProgress } from '../../services/storage';

function Tile({ to, icon, title, text, done, total, unit, testid }: { to: string; icon: ReactNode; title: string; text: string; done: number; total: number; unit: string; testid: string }) {
  return (
    <li>
      <Link to={to} className="card block h-full p-4 hover:border-slate" data-testid={testid}>
        <div className="mb-2 flex items-center gap-3">
          <span className="grid h-10 w-10 place-items-center rounded-xl bg-mist text-graphite" aria-hidden="true">{icon}</span>
          <h2 className="flex-1 text-[1.05rem] font-bold">{title}</h2><ChevronRight size={18} className="text-slate" aria-hidden="true" />
        </div>
        <p className="muted mb-3 text-[.9rem]">{text}</p>
        <ProgressBar value={total ? done / total : 0} label={`${title} progress`} />
        <p className="muted mt-1.5 text-xs">{done}/{total} {unit}</p>
      </Link>
    </li>
  );
}

export default function Practice() {
  const p = useProgress();
  return (
    <div>
      <PageHeader title="Practice" eyebrow="Train your skills">
        Short, focused exercises. Every position is a legal chess position and every solution has been verified.
      </PageHeader>
      <ul className="grid gap-3 md:grid-cols-2">
        <Tile testid="tile-puzzles" to="/practice/puzzles" icon={<Target size={22} />} title="Tactics trainer" text="Forks, pins, skewers, discovered attacks, mates and defence puzzles at three difficulty levels." done={puzzles.filter((z) => p.puzzles[z.id]?.solved).length} total={puzzles.length} unit="puzzles solved" />
        <Tile testid="tile-openings" to="/practice/openings" icon={<BookOpen size={22} />} title="Opening trainer" text="Five openings for White and five for Black: explore the ideas, then play the line from memory." done={openings.filter((o) => (p.openings[o.id]?.completed ?? 0) > 0).length} total={openings.length} unit="openings completed" />
        <Tile testid="tile-endgames" to="/practice/endgames" icon={<Crown size={22} />} title="Endgame challenges" text="Opposition, key squares, Lucena, Philidor and the queen-versus-king stalemate trap." done={endgames.filter((e) => p.endgames[e.id]?.solved).length} total={endgames.length} unit="endgames solved" />
        <Tile testid="tile-calculation" to="/practice/calculation" icon={<Calculator size={22} />} title="Calculation training" text="Checks, captures and threats: calculate forcing lines before you move." done={calculation.filter((e) => p.calculation[e.id]?.solved).length} total={calculation.length} unit="exercises solved" />
        <Tile testid="tile-prediction" to="/practice/prediction" icon={<Brain size={22} />} title="Think like your opponent" text="Predict threats and replies, compare candidate moves and explore the variation tree." done={predictions.filter((e) => p.predictions[e.id]).length} total={predictions.length} unit="exercises completed" />
        <li>
          <Link to="/learn" className="card block h-full border-dashed p-4 hover:border-slate">
            <div className="mb-2 flex items-center gap-3"><span className="grid h-10 w-10 place-items-center rounded-xl bg-mist" aria-hidden="true"><Eye size={22} /></span><h2 className="text-[1.05rem] font-bold">New to chess?</h2></div>
            <p className="muted text-[.9rem]">The Learn section teaches everything step by step, with a quiz at the end of every module.</p>
          </Link>
        </li>
      </ul>
    </div>
  );
}
