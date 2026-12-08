import { useMemo, useState } from 'react';
import { CheckCircle2, XCircle } from 'lucide-react';
import type { Question } from '../../data/types';
import { ChessBoard, type BoardMove } from '../ChessBoard';
import { Inline } from '../Markdownish';
import { resolveFen } from '../../chess/positions';
import { sameMove, sideToMove } from '../../chess/rules';

const TYPE_LABEL: Record<Question['type'], string> = {
  'multiple-choice': 'Multiple choice', 'true-false': 'True or false', 'best-move': 'Find the best move',
  'tactical-pattern': 'Identify the tactic', 'predict-opponent': 'Predict the opponent', 'evaluate-position': 'Evaluate the position',
};

export function QuestionView({ q, onAnswered }: { q: Question; onAnswered: (correct: boolean) => void }) {
  const fen = useMemo(() => (q.fen || q.moves ? resolveFen(q) : null), [q]);
  const [picked, setPicked] = useState<number | null>(null);
  const [played, setPlayed] = useState<string | null>(null);
  const [correct, setCorrect] = useState<boolean | null>(null);

  const isBest = q.type === 'best-move';
  const options = q.type === 'true-false' ? ['True', 'False'] : q.options ?? [];

  const choose = (i: number) => {
    if (correct !== null) return;
    setPicked(i);
    const ok = i === q.answer;
    setCorrect(ok);
    onAnswered(ok);
  };
  const handleMove = (m: BoardMove): boolean => {
    if (correct !== null) return false;
    const ok = (q.bestMoves ?? []).some((b) => sameMove(b, m.san));
    setPlayed(m.san); setCorrect(ok);
    onAnswered(ok);
    return ok; // wrong moves snap back, correct ones stay
  };

  return (
    <div className="grid gap-4 md:grid-cols-[minmax(0,1fr)_minmax(0,24rem)] md:items-start" data-testid="question">
      {fen && (
        <ChessBoard fen={fen} orientation={q.flip ? 'black' : 'white'} arrows={q.arrows}
          canMove={isBest && correct === null ? sideToMove(fen) : 'none'} onMove={handleMove} maxWidth={420} label="Question position" />
      )}
      <div className={`flex flex-col gap-3 ${fen ? '' : 'md:col-span-2 md:max-w-2xl'}`}>
        <div>
          <span className="chip chip-gold mb-2">{TYPE_LABEL[q.type]}</span>
          <p className="text-[1.02rem] font-semibold"><Inline text={q.prompt} /></p>
          {isBest && correct === null && <p className="muted mt-1 text-sm">Make the move on the board.</p>}
        </div>
        {!isBest && (
          <div className="flex flex-col gap-2" role="group" aria-label="Answer options">
            {options.map((o, i) => {
              const show = correct !== null;
              const isAnswer = i === q.answer;
              const cls = !show ? 'border-line bg-surface hover:border-slate' : isAnswer ? 'border-success bg-success-soft' : picked === i ? 'border-danger bg-danger-soft' : 'border-line bg-surface opacity-70';
              return (
                <button key={i} type="button" onClick={() => choose(i)} disabled={show} data-testid={`option-${i}`}
                  className={`min-h-12 rounded-xl border-2 px-3 py-2 text-left text-[.97rem] font-medium ${cls}`}>
                  <Inline text={o} />
                </button>
              );
            })}
          </div>
        )}
        {correct !== null && (
          <div className={`${correct ? 'feedback-ok' : 'feedback-bad'} rounded-xl p-3 text-[.95rem]`} role="status" data-testid="answer-feedback">
            <p className="mb-1 flex items-center gap-2 font-bold">
              {correct ? <CheckCircle2 size={18} aria-hidden="true" /> : <XCircle size={18} aria-hidden="true" />}
              {correct ? 'Correct' : isBest && played ? `${played} is not the best move` : 'Not quite'}
            </p>
            {!correct && isBest && <p className="mb-1">The best move was <span className="san">{q.bestMoves?.[0]}</span>.</p>}
            <p><Inline text={q.explanation} /></p>
            {q.misconception && <p className="mt-2 opacity-90"><strong>Common misconception:</strong> <Inline text={q.misconception} /></p>}
          </div>
        )}
      </div>
    </div>
  );
}

export function QuizRunner({ questions, title, passMark = 0.7, onFinish, finishLabel = 'Finish' }: {
  questions: Question[]; title: string; passMark?: number; onFinish: (score: number, correct: number) => void; finishLabel?: string;
}) {
  const [idx, setIdx] = useState(0);
  const [answered, setAnswered] = useState<boolean | null>(null);
  const [score, setScore] = useState(0);
  const [done, setDone] = useState(false);

  if (done) {
    const frac = score / questions.length;
    return (
      <div className="card p-5 text-center" data-testid="quiz-result">
        <p className="eyebrow">{title}</p>
        <p className="my-2 text-4xl font-bold">{score}/{questions.length}</p>
        <p className={frac >= passMark ? 'font-semibold text-success' : 'font-semibold text-danger'}>
          {frac >= passMark ? 'Passed' : `Not yet: you need ${Math.ceil(passMark * 100)}% to pass`}
        </p>
        <button className="btn btn-primary mt-4" onClick={() => { setIdx(0); setScore(0); setAnswered(null); setDone(false); }}>Take it again</button>
      </div>
    );
  }
  const q = questions[idx];
  return (
    <div>
      <div className="mb-3 flex items-center justify-between text-sm">
        <span className="eyebrow">{title}</span>
        <span className="muted font-semibold">Question {idx + 1} of {questions.length}</span>
      </div>
      <div className="progress-track mb-4"><div className="progress-fill" style={{ width: `${(idx / questions.length) * 100}%` }} /></div>
      <QuestionView key={q.id} q={q} onAnswered={(ok) => { setAnswered(ok); if (ok) setScore((s) => s + 1); }} />
      <div className="mt-4 flex justify-end">
        <button className="btn btn-primary" disabled={answered === null} data-testid="quiz-next"
          onClick={() => {
            if (idx + 1 >= questions.length) {
              const finalScore = score; // score already includes the latest answer
              setDone(true); onFinish(finalScore / questions.length, finalScore);
            } else { setIdx(idx + 1); setAnswered(null); }
          }}>
          {idx + 1 >= questions.length ? finishLabel : 'Next question'}
        </button>
      </div>
    </div>
  );
}
