import { ChevronLeft } from 'lucide-react';
import { Link } from 'react-router-dom';
import type { ReactNode } from 'react';

export function PageHeader({ title, eyebrow, back, children }: { title: string; eyebrow?: string; back?: { to: string; label: string }; children?: ReactNode }) {
  return (
    <header className="mb-6">
      {back && (
        <Link to={back.to} className="muted mb-2 inline-flex min-h-9 items-center gap-1 text-sm font-semibold hover:text-graphite">
          <ChevronLeft size={16} aria-hidden="true" /> {back.label}
        </Link>
      )}
      {eyebrow && eyebrow !== back?.label && <p className="eyebrow mb-1">{eyebrow}</p>}
      <h1 className="text-[1.7rem] sm:text-[2.1rem]">{title}</h1>
      {children && <div className="muted mt-2 max-w-2xl text-[.95rem]">{children}</div>}
    </header>
  );
}
