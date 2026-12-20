import { Link } from 'react-router';
import { ArrowLeft, CloudSun } from 'lucide-react';
import { ThemeMode } from './ThemeMode';

export function Header() {
  return (
    <header className="border-b border-[var(--border)] bg-[var(--bg)]">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-4">
        <div className="flex items-center gap-4 min-w-0">
          <Link
            to="/"
            className="inline-flex items-center gap-1.5 text-sm font-medium text-[var(--ink-muted)] hover:text-[var(--ink)] transition-colors shrink-0"
          >
            <ArrowLeft className="w-4 h-4" aria-hidden="true" />
            <span>Forecast</span>
          </Link>
          <span aria-hidden="true" className="h-4 w-px bg-[var(--border)]" />
          <Link
            to="/"
            className="inline-flex items-center gap-2 font-display font-semibold text-base sm:text-lg text-[var(--ink)] truncate"
          >
            <CloudSun className="w-5 h-5 text-[var(--accent)] shrink-0" aria-hidden="true" />
            <span className="truncate">WeatherBericht</span>
          </Link>
        </div>

        <ThemeMode />
      </div>
    </header>
  );
}
