import { Link } from 'react-router-dom';
import { Cpu, History, LayoutGrid, SearchCheck, ChevronRight } from 'lucide-react';
import type { ReactNode } from 'react';
import { PageHeader } from '../../components/PageHeader';
import { useProgress } from '../../services/storage';

function Tile({ to, icon, title, text, testid }: { to: string; icon: ReactNode; title: string; text: string; testid: string }) {
  return (
    <li>
      <Link to={to} className="card block h-full p-4 hover:border-slate" data-testid={testid}>
        <div className="mb-2 flex items-center gap-3"><span className="grid h-10 w-10 place-items-center rounded-xl bg-mist" aria-hidden="true">{icon}</span><h2 className="flex-1 text-[1.05rem] font-bold">{title}</h2><ChevronRight size={18} className="text-slate" aria-hidden="true" /></div>
        <p className="muted text-[.9rem]">{text}</p>
      </Link>
    </li>
  );
}

export default function Play() {
  const p = useProgress();
  return (
    <div>
      <PageHeader title="Play" eyebrow="Put it into practice">Play games, review them with beginner-friendly explanations, and keep a history of everything you play.</PageHeader>
      <ul className="grid gap-3 md:grid-cols-2">
        <Tile testid="tile-computer" to="/play/computer" icon={<Cpu size={22} />} title="Play the computer" text="Five levels from Beginner to Expert, powered by Stockfish where your browser supports it. Take moves back whenever you like." />
        <Tile testid="tile-free" to="/play/free" icon={<LayoutGrid size={22} />} title="Free-play board" text="Move both sides, set up positions from a FEN and copy the PGN." />
        <Tile testid="tile-history" to="/play/history" icon={<History size={22} />} title="Game history" text={`${p.games.length} saved ${p.games.length === 1 ? 'game' : 'games'}. Import or export PGN files and open any game for review.`} />
        <Tile testid="tile-analysis" to="/play/history" icon={<SearchCheck size={22} />} title="Analyse a game" text="Find inaccuracies, mistakes, blunders and missed tactics, with a plain-English reason for each." />
      </ul>
    </div>
  );
}
