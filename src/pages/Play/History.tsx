import { useRef, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Download, FileUp, Trash2, Search } from 'lucide-react';
import { PageHeader } from '../../components/PageHeader';
import { parsePgn } from '../../hooks/useChessGame';
import { downloadText } from '../../chess/pgn';
import { actions, useProgress } from '../../services/storage';

const SOURCE = { computer: 'vs computer', free: 'free play', import: 'imported' } as const;

export default function History() {
  const p = useProgress();
  const nav = useNavigate();
  const [text, setText] = useState('');
  const [err, setErr] = useState<string | null>(null);
  const [confirm, setConfirm] = useState<string | null>(null);
  const file = useRef<HTMLInputElement>(null);

  const importPgn = (pgn: string) => {
    const trimmed = pgn.trim();
    if (!trimmed) { setErr('Paste a PGN first, or choose a .pgn file.'); return; }
    try {
      const g = parsePgn(trimmed);
      if (g.sans.length === 0) { setErr('That PGN has no moves.'); return; }
      const id = `g${Date.now()}`;
      actions.saveGame({ id, pgn: trimmed, white: g.headers.White ?? 'White', black: g.headers.Black ?? 'Black', result: g.headers.Result ?? '*', source: 'import', date: Date.now() });
      setText(''); setErr(null); nav(`/play/review/${id}`);
    } catch (e) { setErr(`That PGN could not be read: ${e instanceof Error ? e.message.split('\n')[0] : 'invalid format'}. Check that the moves are legal and the notation is standard.`); }
  };

  return (
    <div>
      <PageHeader title="Game history" eyebrow="Play" back={{ to: '/play', label: 'Play' }}>
        Every game you finish is saved on this device. Import a PGN from another site to review it here.
      </PageHeader>
      <section className="card mb-5 p-4" aria-labelledby="imp">
        <h2 id="imp" className="mb-2 font-bold">Import a game (PGN)</h2>
        <textarea aria-label="PGN text" className="min-h-28 w-full rounded-lg border border-line p-2 font-mono text-xs" placeholder={'[Event "My game"]\n\n1. e4 e5 2. Nf3 Nc6 3. Bb5 a6 *'} value={text} onChange={(e) => setText(e.target.value)} />
        {err && <p className="feedback-bad mt-2 rounded-lg p-2 text-sm" role="alert">{err}</p>}
        <div className="mt-2 flex flex-wrap gap-2">
          <button className="btn btn-primary btn-sm" onClick={() => importPgn(text)} data-testid="import-pgn">Import and review</button>
          <button className="btn btn-ghost btn-sm" onClick={() => file.current?.click()}><FileUp size={16} aria-hidden="true" /> Choose .pgn file</button>
          <input ref={file} type="file" accept=".pgn,text/plain" className="hidden" aria-label="PGN file" onChange={async (e) => { const f = e.target.files?.[0]; if (f) importPgn(await f.text()); e.target.value = ''; }} />
        </div>
      </section>
      {p.games.length === 0 ? (
        <div className="card muted p-6 text-center" data-testid="no-games">No saved games yet. <Link to="/play/computer" className="font-semibold underline">Play the computer</Link> or import a PGN above.</div>
      ) : (
        <ul className="grid gap-2" data-testid="game-list">
          {p.games.map((g) => (
            <li key={g.id} className="card flex flex-wrap items-center gap-2 p-3">
              <div className="min-w-0 flex-1">
                <p className="truncate font-semibold">{g.white} vs {g.black}</p>
                <p className="muted text-xs">{new Date(g.date).toLocaleDateString()} · {SOURCE[g.source]} · result {g.result}{g.analysed ? ' · analysed' : ''}</p>
              </div>
              <Link to={`/play/review/${g.id}`} className="btn btn-primary btn-sm"><Search size={16} aria-hidden="true" /> Review</Link>
              <button className="btn btn-ghost btn-sm !px-3" aria-label={`Export ${g.white} vs ${g.black} as PGN`} onClick={() => downloadText(`chess-academy-${g.id}.pgn`, g.pgn)}><Download size={16} /></button>
              {confirm === g.id
                ? <button className="btn btn-sm !bg-danger text-white" onClick={() => { actions.deleteGame(g.id); setConfirm(null); }}>Confirm delete</button>
                : <button className="btn btn-ghost btn-sm !px-3" aria-label={`Delete ${g.white} vs ${g.black}`} onClick={() => setConfirm(g.id)}><Trash2 size={16} /></button>}
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
