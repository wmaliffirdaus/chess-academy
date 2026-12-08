import { ChevronsLeft, ChevronLeft, ChevronRight, ChevronsRight, FlipVertical2, RotateCcw, Undo2 } from 'lucide-react';

interface Props {
  onFlip?: () => void;
  onUndo?: () => void;
  onRestart?: () => void;
  onFirst?: () => void;
  onPrev?: () => void;
  onNext?: () => void;
  onLast?: () => void;
  canUndo?: boolean;
  atStart?: boolean;
  atEnd?: boolean;
}

const B = 'btn btn-ghost btn-sm !px-3';

export function BoardControls({ onFlip, onUndo, onRestart, onFirst, onPrev, onNext, onLast, canUndo = true, atStart, atEnd }: Props) {
  return (
    <div className="flex flex-wrap items-center justify-center gap-2" role="toolbar" aria-label="Board controls">
      {onFirst && <button className={B} onClick={onFirst} disabled={atStart} aria-label="First position"><ChevronsLeft size={18} /></button>}
      {onPrev && <button className={B} onClick={onPrev} disabled={atStart} aria-label="Previous move"><ChevronLeft size={18} /></button>}
      {onNext && <button className={B} onClick={onNext} disabled={atEnd} aria-label="Next move"><ChevronRight size={18} /></button>}
      {onLast && <button className={B} onClick={onLast} disabled={atEnd} aria-label="Last position"><ChevronsRight size={18} /></button>}
      {onUndo && <button className={B} onClick={onUndo} disabled={!canUndo} aria-label="Undo move"><Undo2 size={18} /><span className="hidden sm:inline">Undo</span></button>}
      {onRestart && <button className={B} onClick={onRestart} aria-label="Restart"><RotateCcw size={18} /><span className="hidden sm:inline">Restart</span></button>}
      {onFlip && <button className={B} onClick={onFlip} aria-label="Flip board"><FlipVertical2 size={18} /><span className="hidden sm:inline">Flip</span></button>}
    </div>
  );
}
