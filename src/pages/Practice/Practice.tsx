import { Link } from 'react-router-dom';
import { resolveFen } from '../../chess/positions';
import { replay } from '../../chess/rules';
import { MiniBoard } from '../../components/ChessBoard/MiniBoard';
import { PageHeader } from '../../components/PageHeader';
import { ProgressBar } from '../../components/Progress/ProgressBar';
import { puzzles } from '../../data/puzzles';
import { openings } from '../../data/openings';
import { endgames } from '../../data/endgames';
import { calculation } from '../../data/calculation';
import { predictions } from '../../data/prediction';
import { useProgress } from '../../services/storage';

function Tile({ to, fen, title, text, done, total, unit, testid }: { to: string; fen: string; title: string; text: string; done: number; total: number; unit: string; testid: string }) {
  return (
    <li>
      <Link to={to} className="ledger-row" data-testid={testid}>
        <MiniBoard fen={fen} flip={fen.split(' ')[1] === 'b'} className="w-24 sm:w-36" />
        <div className="min-w-0 flex-1">
          <h2 className="mb-1 text-[1.12rem] sm:text-xl">{title}</h2>
          <p className="muted mb-2.5 text-[.9rem]">{text}</p>
          <ProgressBar value={total ? done / total : 0} label={`${title} progress`} />
          <p className="muted mt-1.5 text-xs tabular-nums">{done}/{total} {unit}</p>
        </div>
      </Link>
    </li>
  );
}

/** The next unsolved position in a set, so each row shows what is waiting for you. */
const nextUp = <T,>(items: T[], solved: (item: T) => boolean) => items.find((i) => !solved(i)) ?? items[0];

export default function Practice() {
  const p = useProgress();
  const puzzleNext = nextUp(puzzles, (z) => !!p.puzzles[z.id]?.solved);
  const openingNext = nextUp(openings, (o) => (p.openings[o.id]?.completed ?? 0) > 0);
  const endgameNext = nextUp(endgames, (e) => !!p.endgames[e.id]?.solved);
  const calcNext = nextUp(calculation, (e) => !!p.calculation[e.id]?.solved);
  const predictNext = nextUp(predictions, (e) => !!p.predictions[e.id]);
  return (
    <div>
      <PageHeader title="Practice">
        Short, focused exercises. Every position is a legal chess position and every solution has been verified.
      </PageHeader>
      <ul className="ledger">
        <Tile testid="tile-puzzles" to="/practice/puzzles" fen={resolveFen(puzzleNext)} title="Tactics trainer" text="Forks, pins, skewers, discovered attacks, mates and defence puzzles at three difficulty levels." done={puzzles.filter((z) => p.puzzles[z.id]?.solved).length} total={puzzles.length} unit="puzzles solved" />
        <Tile testid="tile-openings" to="/practice/openings" fen={replay(openingNext.startMoves).fens.at(-1)!} title="Opening trainer" text="Five openings for White and five for Black: explore the ideas, then play the line from memory." done={openings.filter((o) => (p.openings[o.id]?.completed ?? 0) > 0).length} total={openings.length} unit="openings completed" />
        <Tile testid="tile-endgames" to="/practice/endgames" fen={endgameNext.fen} title="Endgame challenges" text="Opposition, key squares, Lucena, Philidor and the queen-versus-king stalemate trap." done={endgames.filter((e) => p.endgames[e.id]?.solved).length} total={endgames.length} unit="endgames solved" />
        <Tile testid="tile-calculation" to="/practice/calculation" fen={resolveFen(calcNext)} title="Calculation training" text="Checks, captures and threats: calculate forcing lines before you move." done={calculation.filter((e) => p.calculation[e.id]?.solved).length} total={calculation.length} unit="exercises solved" />
        <Tile testid="tile-prediction" to="/practice/prediction" fen={resolveFen(predictNext)} title="Think like your opponent" text="Predict threats and replies, compare candidate moves and explore the variation tree." done={predictions.filter((e) => p.predictions[e.id]).length} total={predictions.length} unit="exercises completed" />
      </ul>
      <p className="muted mt-5 text-sm">New to chess? <Link to="/learn" className="font-semibold text-graphite underline underline-offset-4">Start with the lessons</Link>: they teach everything step by step.</p>
    </div>
  );
}
