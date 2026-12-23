import { lazy, Suspense } from 'react';
import { HashRouter, Route, Routes } from 'react-router-dom';
import { Navigation } from './components/Navigation/Navigation';
import { LogoMark } from './components/Logo/Logo';
import Home from './pages/Home/Home';
import Learn from './pages/Learn/Learn';

const ModulePage = lazy(() => import('./pages/Learn/ModulePage'));
const LessonPage = lazy(() => import('./pages/Lesson/LessonPage'));
const AssessmentPage = lazy(() => import('./pages/Lesson/AssessmentPage'));
const FreePlay = lazy(() => import('./pages/Play/FreePlay'));
const Profile = lazy(() => import('./pages/Profile/Profile'));
const Play = lazy(() => import('./pages/Play/Play'));
const PlayComputer = lazy(() => import('./pages/Play/PlayComputer'));
const GameReview = lazy(() => import('./pages/Play/GameReview'));
const History = lazy(() => import('./pages/Play/History'));
const Practice = lazy(() => import('./pages/Practice/Practice'));
const Puzzles = lazy(() => import('./pages/Practice/Puzzles'));
const Openings = lazy(() => import('./pages/Practice/Openings'));
const OpeningPage = lazy(() => import('./pages/Practice/OpeningPage'));
const Endgames = lazy(() => import('./pages/Practice/Endgames'));
const Calculation = lazy(() => import('./pages/Practice/Calculation'));
const Prediction = lazy(() => import('./pages/Practice/Prediction'));

function NotFound() {
  return <div className="card p-6 text-center"><h1 className="text-xl">Page not found</h1><p className="muted mt-1">Use the navigation to get back on track.</p></div>;
}

export default function App() {
  return (
    <HashRouter>
      <div className="min-h-screen">
        <header className="sticky top-0 z-20 flex items-center gap-2 border-b border-white/10 bg-ink px-4 py-2.5 text-white md:hidden">
          <LogoMark size={30} /> <span className="display text-[1.05rem] !text-white">Chess Academy</span>
        </header>
        <Navigation />
        <main className="mx-auto w-full max-w-5xl px-4 pb-28 pt-5 md:ml-56 md:w-auto md:max-w-none md:px-8 md:pb-10 lg:mx-auto lg:w-full lg:pl-72 lg:pr-8">
          <div className="mx-auto max-w-4xl">
            <Suspense fallback={<p className="muted p-6 text-center">Loading…</p>}>
              <Routes>
                <Route path="/" element={<Home />} />
                <Route path="/learn" element={<Learn />} />
                <Route path="/learn/:moduleId" element={<ModulePage />} />
                <Route path="/learn/:moduleId/assessment" element={<AssessmentPage />} />
                <Route path="/learn/:moduleId/:lessonId" element={<LessonPage />} />
                <Route path="/practice" element={<Practice />} />
                <Route path="/practice/puzzles" element={<Puzzles />} />
                <Route path="/practice/openings" element={<Openings />} />
                <Route path="/practice/openings/:openingId" element={<OpeningPage />} />
                <Route path="/practice/endgames" element={<Endgames />} />
                <Route path="/practice/calculation" element={<Calculation />} />
                <Route path="/practice/prediction" element={<Prediction />} />
                <Route path="/profile" element={<Profile />} />
                <Route path="/play" element={<Play />} />
                <Route path="/play/computer" element={<PlayComputer />} />
                <Route path="/play/free" element={<FreePlay />} />
                <Route path="/play/history" element={<History />} />
                <Route path="/play/review/:gameId" element={<GameReview />} />
                <Route path="*" element={<NotFound />} />
              </Routes>
            </Suspense>
          </div>
        </main>
      </div>
    </HashRouter>
  );
}
