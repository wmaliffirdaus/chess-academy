import { Link } from 'react-router-dom';
import { ArrowRight, ChevronRight, History, LayoutGrid, SearchCheck } from 'lucide-react';
import type { ReactNode } from 'react';
import { MiniBoard } from '../../components/ChessBoard/MiniBoard';
import { replay, START_FEN } from '../../chess/rules';
import { parsePgn } from '../../hooks/useChessGame';
import { PageHeader } from '../../components/PageHeader';
import { useProgress } from '../../services/storage';

function Row({ to, icon, title, text, testid }: { to: string; icon: ReactNode; title: string; text: string; testid: string }) {
  return (
    <li>
      <Link to={to} className="ledger-row items-center" data-testid={testid}>
        <span className="text-slate" aria-hidden="true">{icon}</span>
        <div className="min-w-0 flex-1">
          <h2 className="text-[1.08rem]">{title}</h2>
          <p className="muted text-[.9rem]">{text}</p>
        </div>
        <ChevronRight size={18} className="shrink-0 text-slate" aria-hidden="true" />
      </Link>
    </li>
  );
}

/** Final position of the most recent saved game, or the start position when there is none yet. */
function latestPosition(pgn: string | undefined): string {
  if (!pgn) return START_FEN;
  try { const g = parsePgn(pgn); return replay(g.sans, g.startFen).fens.at(-1) ?? START_FEN; } catch { return START_FEN; }
}

export default function Play() {
  const p = useProgress();
  return (
    <div>
      <PageHeader title="Play">Play a game, then review it with plain-English explanations.</PageHeader>
      <section className="stage mb-6" aria-labelledby="pc">
        <div className="min-w-0">
          <h2 id="pc" className="text-[1.5rem] sm:text-[1.9rem]">Play the computer</h2>
          <p className="mt-2 text-[.93rem] text-fog">Five levels, from Beginner to Expert. Take moves back whenever you like.</p>
        </div>
        <MiniBoard fen={latestPosition(p.games[0]?.pgn)} className="stage-board" />
        <div className="stage-foot">
          <Link to="/play/computer" className="btn btn-gold w-full sm:w-auto" data-testid="tile-computer">Choose your opponent <ArrowRight size={18} aria-hidden="true" /></Link>
        </div>
      </section>
      <ul className="ledger">
        <Row testid="tile-free" to="/play/free" icon={<LayoutGrid size={22} />} title="Free-play board" text="Move both sides, set up positions from a FEN and copy the PGN." />
        <Row testid="tile-history" to="/play/history" icon={<History size={22} />} title="Game history" text={`${p.games.length} saved ${p.games.length === 1 ? 'game' : 'games'}. Import or export PGN files and open any game for review.`} />
        <Row testid="tile-analysis" to="/play/history" icon={<SearchCheck size={22} />} title="Analyse a game" text="Find inaccuracies, mistakes, blunders and missed tactics, with a reason for each." />
      </ul>
    </div>
  );
}
