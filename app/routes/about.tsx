import { Cloud, Code2, Cpu, Globe, Layers, Compass, Palette, Wind } from 'lucide-react';
import type { Route } from './+types/about';

export function meta(_args: Route.MetaArgs) {
  return [
    { title: 'About | WeatherBericht' },
    { name: 'description', content: 'Overview of the WeatherBericht weather dashboard.' },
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
    <article className="max-w-3xl mx-auto px-4 sm:px-6 py-10 sm:py-12 space-y-8 enter-surface">
      <header className="border-b border-[var(--border)] pb-6">
        <h1 className="font-display text-3xl sm:text-4xl font-semibold text-[var(--ink)]">
          About WeatherBericht
        </h1>
        <p className="mt-2 text-sm sm:text-base text-[var(--ink-muted)]">
          Combining English &ldquo;Weather&rdquo; with German &ldquo;Bericht&rdquo; (report) for
          direct, atmospheric weather reading.
        </p>
      </header>

      <section className="space-y-3">
        <h2 className="font-display text-xl font-semibold text-[var(--ink)]">Capabilities</h2>
        <ul className="list-disc pl-5 space-y-1.5 text-sm sm:text-base text-[var(--ink-muted)]">
          <li>Real-time conditions: temperature, feels-like, humidity, wind direction, UV index, visibility, and cloud cover</li>
          <li>Continuous 12-hour temperature curve with precipitation ticks and 7-day thermal range bars</li>
          <li>Condition-driven atmospheric skies across clear, overcast, rain, dusk, and night states</li>
          <li>City autocomplete powered by Open-Meteo Geocoding with local search history and geolocation fallback</li>
          <li>Instant client-side °C / °F and wind/visibility unit conversion without extra API calls</li>
        </ul>
      </section>

      <section className="space-y-4">
        <h2 className="font-display text-xl font-semibold text-[var(--ink)]">Technology Stack</h2>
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
        <h2 className="font-display text-xl font-semibold text-[var(--ink)]">Data Source</h2>
        <p className="text-sm sm:text-base text-[var(--ink-muted)]">
          Forecasts and geocoding coordinates are served by the public Open-Meteo API with no API
          key required.
        </p>
        <a
          href="https://open-meteo.com/"
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center px-5 py-2.5 rounded-full bg-[var(--accent)] text-[var(--accent-ink)] text-sm font-semibold hover:bg-[var(--accent-hover)] transition-colors"
        >
          Visit Open-Meteo &rarr;
        </a>
      </section>
    </article>
  );
}
