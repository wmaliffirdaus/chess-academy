import { useRef, useState } from 'react';
import { Award, Download, Flame, Target, Trash2, Upload } from 'lucide-react';
import { Link } from 'react-router-dom';
import { PageHeader } from '../../components/PageHeader';
import { ProgressBar } from '../../components/Progress/ProgressBar';
import { modules, moduleStatus, overallProgress } from '../../curriculum';
import { achievements } from '../../services/achievements';
import { accuracyStats } from '../../services/stats';
import { actions, computeStreak, todayKey, useProgress } from '../../services/storage';
import { downloadText } from '../../chess/pgn';
import { puzzles } from '../../data/puzzles';
import { openings } from '../../data/openings';
import { endgames } from '../../data/endgames';
import { calculation } from '../../data/calculation';
import { predictions } from '../../data/prediction';

function Stat({ label, value, sub }: { label: string; value: string | number; sub?: string }) {
  return <div className="card p-3"><p className="muted text-xs font-semibold">{label}</p><p className="text-xl font-bold">{value}</p>{sub && <p className="muted text-xs">{sub}</p>}</div>;
}

function Toggle({ label, help, checked, onChange }: { label: string; help: string; checked: boolean; onChange: (v: boolean) => void }) {
  return (
    <label className="flex min-h-11 cursor-pointer items-start gap-3 py-2">
      <input type="checkbox" className="mt-1 h-5 w-5 accent-graphite" checked={checked} onChange={(e) => onChange(e.target.checked)} />
      <span><span className="block font-semibold">{label}</span><span className="muted text-sm">{help}</span></span>
    </label>
  );
}

export default function Profile() {
  const p = useProgress();
  const overall = overallProgress(p);
  const streak = computeStreak(p.daily);
  const today = p.daily[todayKey()] ?? 0;
  const acc = accuracyStats(p);
  const ach = achievements(p);
  const [confirmReset, setConfirmReset] = useState(false);
  const [msg, setMsg] = useState<string | null>(null);
  const file = useRef<HTMLInputElement>(null);
  const activeDays = Object.values(p.daily).filter((n) => n > 0).length;
  const s = p.settings;

  const importData = async (f: File) => {
    try {
      const data = JSON.parse(await f.text());
      if (!data || typeof data !== 'object' || data.v !== 1 || typeof data.lessons !== 'object') throw new Error('not a Chess Academy backup');
      localStorage.setItem('chess-academy:progress', JSON.stringify(data));
      window.location.reload();
    } catch (e) { setMsg(`Could not import that file: ${e instanceof Error ? e.message : 'invalid JSON'}.`); }
  };

  return (
    <div>
      <PageHeader title="Profile" eyebrow="Your progress">Everything is stored on this device. Nothing is uploaded.</PageHeader>

      <div className="mb-5 grid grid-cols-2 gap-3 md:grid-cols-4" data-testid="profile-stats">
        <Stat label="Day streak" value={streak} sub={streak ? 'Keep it going' : 'Do one activity today'} />
        <Stat label="Today" value={`${today}/${s.dailyGoal}`} sub="activities toward your goal" />
        <Stat label="Lessons" value={`${overall.lessonsDone}/${overall.lessonsTotal}`} sub={`${overall.modulesDone} modules complete`} />
        <Stat label="Active days" value={activeDays} />
        <Stat label="Puzzles solved" value={`${acc.puzzlesSolved}/${puzzles.length}`} sub={acc.puzzleAccuracy !== null ? `${acc.puzzleAccuracy}% accuracy` : undefined} />
        <Stat label="Quiz average" value={acc.quizAverage !== null ? `${acc.quizAverage}%` : '–'} sub="best score per module" />
        <Stat label="Openings" value={`${openings.filter((o) => (p.openings[o.id]?.completed ?? 0) > 0).length}/${openings.length}`} sub="trained cleanly" />
        <Stat label="Endgames" value={`${endgames.filter((e) => p.endgames[e.id]?.solved).length}/${endgames.length}`} />
        <Stat label="Calculation" value={`${calculation.filter((e) => p.calculation[e.id]?.solved).length}/${calculation.length}`} />
        <Stat label="Predictions" value={`${predictions.filter((e) => p.predictions[e.id]).length}/${predictions.length}`} />
        <Stat label="Games saved" value={p.games.length} sub={`${p.analysedGames} analysed`} />
      </div>

      <section className="mb-5" aria-labelledby="ach">
        <h2 id="ach" className="mb-2 flex items-center gap-2 text-lg font-bold"><Award size={20} aria-hidden="true" /> Achievements</h2>
        <ul className="grid gap-2 md:grid-cols-2" data-testid="achievements">
          {ach.map((a) => (
            <li key={a.id} className={`card flex items-start gap-3 p-3 ${a.earned ? 'border-gold bg-gold-soft' : ''}`}>
              <span className={`grid h-9 w-9 shrink-0 place-items-center rounded-full ${a.earned ? 'bg-gold text-graphite' : 'bg-mist text-slate'}`} aria-hidden="true">{a.earned ? <Award size={18} /> : <Target size={18} />}</span>
              <span><span className="block font-bold">{a.title} {a.earned && <span className="chip chip-success ml-1">Earned</span>}</span><span className="muted text-sm">{a.description}</span>{!a.earned && <span className="muted block text-xs">Progress {a.progress}</span>}</span>
            </li>
          ))}
        </ul>
      </section>

      <section className="mb-5" aria-labelledby="mods">
        <h2 id="mods" className="mb-2 flex items-center gap-2 text-lg font-bold"><Flame size={20} aria-hidden="true" /> Module progress</h2>
        <ul className="grid gap-2">
          {modules.map((m) => {
            const st = moduleStatus(p, m);
            return (
              <li key={m.id}>
                <Link to={`/learn/${m.id}`} className="card block p-3 hover:border-slate">
                  <div className="mb-1 flex justify-between text-sm"><span className="font-semibold">{m.number}. {m.title}</span><span className="muted">{Math.round(st.fraction * 100)}%</span></div>
                  <ProgressBar value={st.fraction} label={`${m.title} progress`} />
                </Link>
              </li>
            );
          })}
        </ul>
      </section>

      <section className="card mb-5 p-4" aria-labelledby="set">
        <h2 id="set" className="mb-1 text-lg font-bold">Settings</h2>
        <label className="flex min-h-11 items-center justify-between gap-3 py-2"><span className="font-semibold">Daily goal</span>
          <select className="min-h-11 rounded-lg border border-line bg-white px-3" value={s.dailyGoal} onChange={(e) => actions.updateSettings({ dailyGoal: Number(e.target.value) })} aria-label="Daily goal">
            {[1, 2, 3, 5, 8].map((n) => <option key={n} value={n}>{n} {n === 1 ? 'activity' : 'activities'} a day</option>)}
          </select>
        </label>
        <Toggle label="Show board coordinates" help="Rank and file labels on the board edges." checked={s.showCoordinates} onChange={(v) => actions.updateSettings({ showCoordinates: v })} />
        <Toggle label="Highlight legal moves" help="Show dots on squares a selected piece can reach." checked={s.highlightMoves} onChange={(v) => actions.updateSettings({ highlightMoves: v })} />
        <Toggle label="Animate pieces" help="Slide pieces smoothly. Turn off on slow devices." checked={s.boardAnimation} onChange={(v) => actions.updateSettings({ boardAnimation: v })} />
        <Toggle label="Use Stockfish" help="The strong engine runs in your browser using WebAssembly. Turn off to use a lighter, weaker built-in engine." checked={s.engineEnabled} onChange={(v) => actions.updateSettings({ engineEnabled: v })} />
      </section>

      <section className="card p-4" aria-labelledby="data">
        <h2 id="data" className="mb-1 text-lg font-bold">Your data</h2>
        <p className="muted mb-3 text-sm">Progress lives in this browser&apos;s local storage. Export a backup before clearing browser data or switching devices.</p>
        <div className="flex flex-wrap gap-2">
          <button className="btn btn-ghost btn-sm" onClick={() => downloadText('chess-academy-backup.json', actions.exportJson())}><Download size={16} aria-hidden="true" /> Export backup</button>
          <button className="btn btn-ghost btn-sm" onClick={() => file.current?.click()}><Upload size={16} aria-hidden="true" /> Import backup</button>
          <input ref={file} type="file" accept="application/json,.json" className="hidden" aria-label="Backup file" onChange={(e) => { const f = e.target.files?.[0]; if (f) void importData(f); e.target.value = ''; }} />
          {confirmReset ? (
            <>
              <button className="btn btn-sm !bg-danger text-white" onClick={() => { actions.reset(); setConfirmReset(false); setMsg('All progress was reset.'); }} data-testid="confirm-reset">Yes, erase everything</button>
              <button className="btn btn-ghost btn-sm" onClick={() => setConfirmReset(false)}>Cancel</button>
            </>
          ) : (
            <button className="btn btn-ghost btn-sm" onClick={() => setConfirmReset(true)}><Trash2 size={16} aria-hidden="true" /> Reset progress</button>
          )}
        </div>
        {msg && <p className="mt-2 text-sm" role="status">{msg}</p>}
      </section>
    </div>
  );
}
