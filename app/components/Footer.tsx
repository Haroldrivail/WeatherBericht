import { Link } from 'react-router';
import { CloudSun, ExternalLink } from 'lucide-react';

export function Footer() {
  const currentYear = new Date().getFullYear();

  return (
    <footer className="border-t border-[var(--border)] bg-[var(--surface)] mt-12">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 py-8 flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
        <div>
          <Link
            to="/"
            className="inline-flex items-center gap-2 font-bold text-base text-[var(--ink)]"
          >
            <span className="inline-flex items-center justify-center w-7 h-7 rounded-md bg-[var(--accent)] text-[var(--accent-ink)]">
              <CloudSun className="w-4 h-4" aria-hidden="true" />
            </span>
            <span>WeatherBericht</span>
          </Link>
          <p className="mt-2 text-xs sm:text-sm text-[var(--ink-muted)]">
            &copy; {currentYear} WeatherBericht · Live meteorological data via Open-Meteo API
          </p>
        </div>

        <nav
          aria-label="Footer navigation"
          className="flex flex-wrap items-center gap-x-5 gap-y-2 text-sm"
        >
          <Link to="/" className="text-[var(--ink-muted)] hover:text-[var(--accent)] transition-colors">
            Dashboard
          </Link>
          <Link to="/about" className="text-[var(--ink-muted)] hover:text-[var(--accent)] transition-colors">
            About
          </Link>
          <Link to="/privacy" className="text-[var(--ink-muted)] hover:text-[var(--accent)] transition-colors">
            Privacy Policy
          </Link>
          <Link to="/terms" className="text-[var(--ink-muted)] hover:text-[var(--accent)] transition-colors">
            Terms of Service
          </Link>
          <a
            href="https://open-meteo.com/"
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1 text-[var(--ink-muted)] hover:text-[var(--accent)] transition-colors"
          >
            <span>Open-Meteo</span>
            <ExternalLink className="w-3.5 h-3.5" aria-hidden="true" />
          </a>
          <a
            href="https://github.com/Haroldrivail/WeatherBericht"
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1 text-[var(--ink-muted)] hover:text-[var(--accent)] transition-colors"
          >
            <span>GitHub</span>
            <ExternalLink className="w-3.5 h-3.5" aria-hidden="true" />
          </a>
        </nav>
      </div>
    </footer>
  );
}
