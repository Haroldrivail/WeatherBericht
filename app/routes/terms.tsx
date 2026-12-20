import { Link } from 'react-router';
import type { Route } from './+types/terms';

export function meta(_args: Route.MetaArgs) {
  return [
    { title: 'Terms of Service | WeatherBericht' },
    { name: 'description', content: 'Terms of Service for WeatherBericht.' },
  ];
}

export default function Terms() {
  return (
    <article className="max-w-3xl mx-auto px-4 sm:px-6 py-10 sm:py-12 space-y-6 enter-surface">
      <header className="border-b border-[var(--border)] pb-5">
        <h1 className="font-display text-3xl sm:text-4xl font-semibold text-[var(--ink)]">
          Terms of Service
        </h1>
        <p className="mt-2 text-sm text-[var(--ink-muted)]">
          Last updated: December 17, 2026
        </p>
      </header>

      <div className="space-y-6 text-sm sm:text-base text-[var(--ink-muted)] leading-relaxed">
        <section className="space-y-2">
          <h2 className="font-display text-xl font-semibold text-[var(--ink)]">1. Purpose</h2>
          <p>
            WeatherBericht provides public weather reference forecasts retrieved from Open-Meteo for
            general informational use.
          </p>
        </section>

        <section className="space-y-2">
          <h2 className="font-display text-xl font-semibold text-[var(--ink)]">2. Forecast Accuracy &amp; Safety</h2>
          <p>
            Meteorological forecasts are provided &ldquo;as is&rdquo; without warranty. Never rely
            exclusively on informational weather dashboards for aviation, maritime, or severe-weather
            safety decisions; consult official national meteorological warnings.
          </p>
        </section>

        <section className="space-y-2">
          <h2 className="font-display text-xl font-semibold text-[var(--ink)]">3. Open Source Repository</h2>
          <p>
            Source code is hosted at{' '}
            <a
              href="https://github.com/Haroldrivail/WeatherBericht"
              target="_blank"
              rel="noopener noreferrer"
              className="text-[var(--accent)] hover:underline"
            >
              github.com/Haroldrivail/WeatherBericht
            </a>
            .
          </p>
        </section>

        <div className="pt-4 border-t border-[var(--border)]">
          <Link
            to="/"
            className="inline-flex items-center px-5 py-2.5 rounded-full bg-[var(--accent)] text-[var(--accent-ink)] text-sm font-semibold hover:bg-[var(--accent-hover)] transition-colors"
          >
            &larr; Back to Forecast
          </Link>
        </div>
      </div>
    </article>
  );
}
