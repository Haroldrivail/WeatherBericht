import { Cloud, Code2, Cpu, Globe, Layers, Compass, Palette, Wind } from 'lucide-react';
import type { Route } from './+types/about';

export function meta(_args: Route.MetaArgs) {
  return [
    { title: 'About | WeatherBericht' },
    { name: 'description', content: 'Overview of the WeatherBericht meteorological dashboard.' },
  ];
}

const STACK_ITEMS = [
  { name: 'React 19', Icon: Cpu },
  { name: 'TypeScript', Icon: Code2 },
  { name: 'React Router 8', Icon: Compass },
  { name: 'Tailwind CSS v4', Icon: Palette },
  { name: 'Vite', Icon: Layers },
  { name: 'Open-Meteo API', Icon: Globe },
  { name: 'Lucide Icons', Icon: Cloud },
  { name: 'Native Fetch', Icon: Wind },
];

export default function About() {
  return (
    <article className="max-w-3xl mx-auto px-4 sm:px-6 py-8 sm:py-10 space-y-8 enter-surface">
      <header className="border-b border-[var(--border)] pb-5">
        <p className="text-xs font-mono uppercase tracking-wider text-[var(--accent)] mb-1">
          Documentation
        </p>
        <h1 className="text-3xl sm:text-4xl font-bold text-[var(--ink)]">
          About WeatherBericht
        </h1>
        <p className="mt-2 text-sm sm:text-base text-[var(--ink-muted)]">
          Combining English &ldquo;Weather&rdquo; with German &ldquo;Bericht&rdquo; (report) for
          direct, readable atmospheric telemetry.
        </p>
      </header>

      <section className="space-y-3">
        <h2 className="text-xl font-bold text-[var(--ink)]">Capabilities</h2>
        <ul className="list-disc pl-5 space-y-1.5 text-sm sm:text-base text-[var(--ink-muted)]">
          <li>Real-time conditions: temperature, feels-like, humidity, wind direction, pressure, visibility, and UV index</li>
          <li>12-hour forecast strip and 7-day temperature range visualization</li>
          <li>Interactive city autocomplete powered by Open-Meteo Geocoding with local search history</li>
          <li>Browser geolocation with HTTPS IP fallback and offline reference weather mode</li>
          <li>Instant client-side °C / °F and wind/visibility unit conversion without extra API calls</li>
        </ul>
      </section>

      <section className="space-y-4">
        <h2 className="text-xl font-bold text-[var(--ink)]">Technology Stack</h2>
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
          {STACK_ITEMS.map(({ name, Icon }) => (
            <div
              key={name}
              className="rounded-lg border border-[var(--border)] bg-[var(--surface)] p-4 flex flex-col items-center text-center gap-2"
            >
              <span className="inline-flex items-center justify-center w-10 h-10 rounded-lg bg-[var(--accent-soft)] text-[var(--accent)]">
                <Icon className="w-5 h-5" aria-hidden="true" />
              </span>
              <span className="text-sm font-semibold text-[var(--ink)]">{name}</span>
            </div>
          ))}
        </div>
      </section>

      <section className="space-y-3 border-t border-[var(--border)] pt-6">
        <h2 className="text-xl font-bold text-[var(--ink)]">Data Source</h2>
        <p className="text-sm sm:text-base text-[var(--ink-muted)]">
          Forecasts and geocoding coordinates are served by the public Open-Meteo API with no API
          key required.
        </p>
        <a
          href="https://open-meteo.com/"
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center px-4 py-2 rounded-lg bg-[var(--accent)] text-[var(--accent-ink)] text-sm font-semibold hover:bg-[var(--accent-hover)] transition-colors"
        >
          Visit Open-Meteo &rarr;
        </a>
      </section>
    </article>
  );
}
