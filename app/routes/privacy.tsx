import { Link } from 'react-router';
import type { Route } from './+types/privacy';

export function meta(_args: Route.MetaArgs) {
  return [
    { title: 'Privacy Policy | WeatherBericht' },
    { name: 'description', content: 'Privacy policy for the WeatherBericht weather dashboard.' },
  ];
}

export default function Privacy() {
  return (
    <article className="max-w-3xl mx-auto px-4 sm:px-6 py-10 sm:py-12 space-y-6 enter-surface">
      <header className="border-b border-[var(--border)] pb-5">
        <h1 className="font-display text-3xl sm:text-4xl font-semibold text-[var(--ink)]">
          Privacy Policy
        </h1>
        <p className="mt-2 text-sm text-[var(--ink-muted)]">
          Last updated: December 17, 2026
        </p>
      </header>

      <div className="space-y-6 text-sm sm:text-base text-[var(--ink-muted)] leading-relaxed">
        <section className="space-y-2">
          <h2 className="font-display text-xl font-semibold text-[var(--ink)]">1. Location Data</h2>
          <p>
            When you use location lookup, WeatherBericht requests browser coordinates solely to fetch
            current conditions and forecasts for those coordinates. Coordinates are never persisted
            to a proprietary backend.
          </p>
        </section>

        <section className="space-y-2">
          <h2 className="font-display text-xl font-semibold text-[var(--ink)]">2. Local Browser Storage</h2>
          <p>
            Recent city searches and your light/dark color-scheme override are stored locally in your
            browser&apos;s <strong className="font-semibold text-[var(--ink)]">localStorage</strong>.
            You can clear recent searches directly from the search dropdown at any time.
          </p>
        </section>

        <section className="space-y-2">
          <h2 className="font-display text-xl font-semibold text-[var(--ink)]">3. Upstream Weather Providers</h2>
          <p>
            City queries and coordinate lookups are sent directly to{' '}
            <a
              href="https://open-meteo.com/"
              target="_blank"
              rel="noopener noreferrer"
              className="text-[var(--accent)] hover:underline"
            >
              Open-Meteo
            </a>{' '}
            and, during reverse geolocation, BigDataCloud / ipapi.co according to their respective
            privacy policies.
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
