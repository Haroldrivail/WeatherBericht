import { Link } from 'react-router';
import { CloudSun, ExternalLink } from 'lucide-react';

interface FooterProps {
  atmospheric?: boolean;
  devQaHref?: string;
  devQaLabel?: string;
}

export function Footer({ atmospheric = false, devQaHref, devQaLabel }: FooterProps) {
  const currentYear = new Date().getFullYear();

  return (
    <footer
      className={
        atmospheric
          ? 'mt-auto border-t border-[var(--glass-hairline)]'
          : 'border-t border-[var(--border)] bg-[var(--bg)] mt-12'
      }
    >
      <div
        className={`${
          atmospheric ? 'max-w-5xl' : 'max-w-4xl'
        } mx-auto px-4 sm:px-6 py-6 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4`}
      >
        <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs sm:text-sm text-[var(--ink-muted)]">
          <Link
            to="/"
            className="inline-flex items-center gap-1.5 font-display font-semibold text-[var(--ink)] hover:opacity-80 transition-opacity"
          >
            <CloudSun className="w-4 h-4 text-[var(--accent)]" aria-hidden="true" />
            <span>WeatherBericht</span>
          </Link>
          <span aria-hidden="true">·</span>
          <span>&copy; {currentYear} · Open-Meteo</span>
        </div>

        <nav
          aria-label="Footer navigation"
          className="flex flex-wrap items-center gap-x-4 gap-y-1.5 text-xs sm:text-sm"
        >
          {atmospheric ? (
            <Link to="/about" className="text-[var(--ink-muted)] hover:text-[var(--ink)] transition-colors">
              About
            </Link>
          ) : (
            <Link to="/" className="text-[var(--ink-muted)] hover:text-[var(--ink)] transition-colors">
              Forecast
            </Link>
          )}
          <Link to="/privacy" className="text-[var(--ink-muted)] hover:text-[var(--ink)] transition-colors">
            Privacy
          </Link>
          <Link to="/terms" className="text-[var(--ink-muted)] hover:text-[var(--ink)] transition-colors">
            Terms
          </Link>
          <a
            href="https://open-meteo.com/"
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1 text-[var(--ink-muted)] hover:text-[var(--ink)] transition-colors"
          >
            <span>Open-Meteo</span>
            <ExternalLink className="w-3 h-3" aria-hidden="true" />
          </a>
          <a
            href="https://github.com/Haroldrivail/WeatherBericht"
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1 text-[var(--ink-muted)] hover:text-[var(--ink)] transition-colors"
          >
            <span>GitHub</span>
            <ExternalLink className="w-3 h-3" aria-hidden="true" />
          </a>
          {devQaHref && devQaLabel && (
            <Link
              to={devQaHref}
              className="text-[var(--ink-muted)] hover:text-[var(--ink)] underline underline-offset-2 transition-colors"
            >
              {devQaLabel}
            </Link>
          )}
        </nav>
      </div>
    </footer>
  );
}
