import { NavLink } from 'react-router-dom';
import { BookOpen, Dumbbell, Home, Swords, User } from 'lucide-react';
import { Logo } from '../Logo/Logo';

const ITEMS = [
  { to: '/', label: 'Home', icon: Home, end: true },
  { to: '/learn', label: 'Learn', icon: BookOpen },
  { to: '/practice', label: 'Practice', icon: Dumbbell },
  { to: '/play', label: 'Play', icon: Swords },
  { to: '/profile', label: 'Profile', icon: User },
] as const;

export function Navigation() {
  return (
    <>
      {/* Desktop / tablet side rail */}
      <aside className="fixed inset-y-0 left-0 z-30 hidden w-56 flex-col bg-ink p-4 md:flex">
        <NavLink to="/" className="mb-8 mt-1 block" aria-label="Chess Academy home"><Logo /></NavLink>
        <nav aria-label="Main" className="flex flex-col gap-1">
          {ITEMS.map(({ to, label, icon: Icon, ...rest }) => (
            <NavLink key={to} to={to} {...rest}
              className={({ isActive }) => `flex min-h-11 items-center gap-3 rounded-lg px-3 text-[.95rem] font-semibold ${isActive ? 'bg-graphite-soft text-white [&>svg]:text-gold-bright' : 'text-fog hover:bg-graphite hover:text-white'}`}>
              <Icon size={19} aria-hidden="true" /> {label}
            </NavLink>
          ))}
        </nav>
      </aside>

      {/* Mobile bottom tab bar */}
      <nav aria-label="Main" className="fixed inset-x-0 bottom-0 z-30 grid grid-cols-5 border-t border-white/10 bg-ink pb-[env(safe-area-inset-bottom)] md:hidden">
        {ITEMS.map(({ to, label, icon: Icon, ...rest }) => (
          <NavLink key={to} to={to} {...rest}
            className={({ isActive }) => `flex min-h-[58px] flex-col items-center justify-center gap-0.5 text-[.7rem] font-semibold ${isActive ? 'text-white' : 'text-fog'}`}>
            {({ isActive }) => (
              <>
                <span className={`flex h-7 w-12 items-center justify-center rounded-full ${isActive ? 'bg-graphite-soft text-gold-bright' : ''}`}><Icon size={20} aria-hidden="true" /></span>
                {label}
              </>
            )}
          </NavLink>
        ))}
      </nav>
    </>
  );
}
