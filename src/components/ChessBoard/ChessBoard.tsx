import { useCallback, useMemo, useState } from 'react';
import { Chessboard, type ChessboardOptions } from 'react-chessboard';
import { Chess, type Square } from 'chess.js';
import { inCheckSquare, isPromotionMove, tryMove, legalTargets, type Move } from '../../chess/rules';
import { useProgress } from '../../services/storage';
import { DARK_SQUARE, LIGHT_SQUARE, pieces } from './pieces';

export type BoardArrow = [string, string] | [string, string, string];
export interface BoardMove { from: string; to: string; promotion?: string; san: string; fenAfter: string; move: Move }

export interface ChessBoardProps {
  fen: string;
  orientation?: 'white' | 'black';
  /** Which side the user may move. 'none' makes the board display-only. */
  canMove?: 'w' | 'b' | 'both' | 'none';
  /** Called after chess.js has validated the move. Return false to refuse it (the board will not change). */
  onMove?: (m: BoardMove) => boolean | void;
  arrows?: BoardArrow[];
  highlights?: string[];
  /** Squares highlighted as selected by the host (e.g. the prediction trainer's multi-select). */
  marked?: string[];
  lastMove?: [string, string] | null;
  /** Overrides the gold last-move tint, e.g. to colour a move by its quality in game review. */
  lastMoveColor?: string;
  /** Click on any square (called in addition to normal move handling). */
  onSquareTap?: (square: string) => void;
  /** Overrides default move handling entirely for square selection exercises. */
  selectOnly?: boolean;
  maxWidth?: number;
  label?: string;
  className?: string;
}

const NOTATION: React.CSSProperties = { fontSize: 10, fontWeight: 700, lineHeight: 1 };
const GOLD_ARROW = 'rgba(185,154,98,0.9)';

export function ChessBoard({
  fen, orientation = 'white', canMove = 'none', onMove, arrows = [], highlights = [], marked = [], lastMove, lastMoveColor,
  onSquareTap, selectOnly = false, maxWidth = 560, label, className,
}: ChessBoardProps) {
  const settings = useProgress().settings;
  const [selected, setSelected] = useState<string | null>(null);
  const [pendingPromo, setPendingPromo] = useState<{ from: string; to: string } | null>(null);

  const turn = fen.split(' ')[1] as 'w' | 'b';
  const mayMove = !selectOnly && (canMove === 'both' || canMove === turn);

  // Clear a stale selection when the position changes (state-during-render pattern).
  const [seenFen, setSeenFen] = useState(fen);
  if (seenFen !== fen) { setSeenFen(fen); setSelected(null); setPendingPromo(null); }

  const targets = useMemo(() => (selected && mayMove ? legalTargets(fen, selected) : []), [selected, fen, mayMove]);
  const checkSq = useMemo(() => inCheckSquare(fen), [fen]);

  const attempt = useCallback(
    (from: string, to: string, promotion?: string): boolean => {
      if (!mayMove) return false;
      if (!promotion && isPromotionMove(fen, from, to) && tryMove(fen, from, to, 'q')) {
        setPendingPromo({ from, to });
        return true; // piece stays until promotion is chosen
      }
      const m = tryMove(fen, from, to, promotion);
      if (!m) return false;
      const res = onMove?.({ from, to, promotion, san: m.san, fenAfter: m.after, move: m });
      setSelected(null);
      setPendingPromo(null);
      return res !== false;
    },
    [fen, mayMove, onMove],
  );

  const squareStyles = useMemo(() => {
    const s: Record<string, React.CSSProperties> = {};
    const tint = (sq: string, css: React.CSSProperties) => { s[sq] = { ...(s[sq] ?? {}), ...css }; };
    if (settings.highlightMoves && lastMove) lastMove.forEach((sq) => tint(sq, { backgroundColor: lastMoveColor ?? 'rgba(185,154,98,0.45)' }));
    highlights.forEach((sq) => tint(sq, { backgroundColor: 'rgba(86,132,111,0.55)' }));
    marked.forEach((sq) => tint(sq, { backgroundColor: 'rgba(185,154,98,0.75)', boxShadow: 'inset 0 0 0 3px #303b43' }));
    if (checkSq) tint(checkSq, { background: 'radial-gradient(circle, rgba(185,104,104,0.95) 0%, rgba(185,104,104,0.55) 55%, transparent 75%)' });
    if (selected && mayMove) tint(selected, { backgroundColor: 'rgba(185,154,98,0.7)' });
    if (settings.highlightMoves) {
      targets.forEach(({ to, capture }) =>
        tint(to, capture
          ? { background: 'radial-gradient(circle, transparent 58%, rgba(48,59,67,0.55) 60%)' }
          : { background: 'radial-gradient(circle, rgba(48,59,67,0.45) 20%, transparent 22%)' }),
      );
    }
    return s;
  }, [settings.highlightMoves, lastMove, lastMoveColor, highlights, marked, checkSq, selected, mayMove, targets]);

  const onSquareClick: ChessboardOptions['onSquareClick'] = ({ square, piece }) => {
    onSquareTap?.(square);
    if (selectOnly || !mayMove) return;
    if (selected && targets.some((t) => t.to === square)) { attempt(selected, square); return; }
    if (piece && new Chess(fen).get(square as Square)?.color === turn) {
      setSelected((cur) => (cur === square ? null : square));
    } else {
      setSelected(null);
    }
  };

  const options: ChessboardOptions = {
    id: 'ca-board',
    position: fen,
    boardOrientation: orientation,
    allowDragging: mayMove,
    showAnimations: settings.boardAnimation,
    animationDurationInMs: 180,
    showNotation: settings.showCoordinates,
    squareStyles,
    pieces,
    lightSquareStyle: { backgroundColor: LIGHT_SQUARE },
    darkSquareStyle: { backgroundColor: DARK_SQUARE },
    lightSquareNotationStyle: { color: '#4a5f6d' },
    darkSquareNotationStyle: { color: '#ffffff' },
    alphaNotationStyle: { ...NOTATION, position: 'absolute', bottom: 2, right: 3, userSelect: 'none' },
    numericNotationStyle: { ...NOTATION, position: 'absolute', top: 2, left: 3, userSelect: 'none' },
    // The frame is a shadow, so it sits outside the squares and never covers them.
    boardStyle: { borderRadius: 2, overflow: 'hidden', boxShadow: 'var(--board-frame)' },
    arrows: arrows.map(([startSquare, endSquare, color]) => ({ startSquare, endSquare, color: color ?? GOLD_ARROW })),
    allowDrawingArrows: false,
    clearArrowsOnPositionChange: false,
    dragActivationDistance: 6,
    canDragPiece: ({ piece }) => mayMove && piece.pieceType[0] === turn,
    onPieceDrag: ({ square }) => { if (mayMove && square) setSelected(square); },
    onPieceDrop: ({ sourceSquare, targetSquare }) => {
      if (!targetSquare || sourceSquare === targetSquare) return false;
      return attempt(sourceSquare, targetSquare);
    },
    onSquareClick,
  };

  return (
    <div className={className} style={{ width: '100%', maxWidth, margin: '0 auto', position: 'relative' }}
      role="group" aria-label={label ?? 'Chessboard'} data-testid="chessboard" data-fen={fen}>
      <Chessboard options={options} />
      {pendingPromo && (
        <div className="absolute inset-0 z-20 flex items-center justify-center rounded-sm bg-ink/70" role="dialog" aria-label="Choose promotion piece">
          <div className="card flex gap-2 p-3">
            {(['q', 'r', 'b', 'n'] as const).map((p) => {
              const key = `${turn}${p.toUpperCase()}` as keyof typeof pieces;
              return (
                <button key={p} type="button" aria-label={`Promote to ${{ q: 'queen', r: 'rook', b: 'bishop', n: 'knight' }[p]}`}
                  data-testid={`promo-${p}`}
                  className="h-16 w-16 rounded-lg border border-line bg-mist hover:border-gold"
                  onClick={() => attempt(pendingPromo.from, pendingPromo.to, p)}>
                  {pieces[key]({ svgStyle: { width: '100%', height: '100%' } })}
                </button>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}
