import { Droplets } from 'lucide-react';
import type { WeatherBundle } from '../services/weatherApi';
import { formatDayLabel, formatTempShort, getWmoInfo } from '../utils/weatherUtils';
import { WeatherIcon } from './WeatherIcon';

interface ForecastProps {
  bundle: WeatherBundle;
  unit: 'metric' | 'imperial';
}

export function Forecast({ bundle, unit }: ForecastProps) {
  const days = bundle.daily.slice(0, 7);
  if (days.length === 0) return null;

  const globalMin = Math.min(...days.map((d) => d.temperatureMin));
  const globalMax = Math.max(...days.map((d) => d.temperatureMax));
  const span = Math.max(1, globalMax - globalMin);

  return (
    <section
      aria-labelledby="forecast-heading"
      className="rounded-lg border border-[var(--border)] bg-[var(--surface)] shadow-[var(--shadow-card)] p-5 sm:p-6 enter-surface"
    >
      <div className="flex items-center justify-between gap-2 mb-4">
        <h2 id="forecast-heading" className="text-xl font-bold text-[var(--ink)]">
          7-Day Outlook
        </h2>
        <span className="font-mono text-xs text-[var(--ink-muted)] tabular-nums">
          Range {formatTempShort(globalMin, unit)} – {formatTempShort(globalMax, unit)}
        </span>
      </div>

      <ul className="divide-y divide-[var(--border)]">
        {days.map((day, index) => {
          const { primary, secondary } = formatDayLabel(day.time, index);
          const { label } = getWmoInfo(day.weatherCode);
          const leftPct = Math.max(0, ((day.temperatureMin - globalMin) / span) * 100);
          const widthPct = Math.max(
            6,
            ((day.temperatureMax - day.temperatureMin) / span) * 100
          );

          return (
            <li
              key={day.time}
              className="py-3 first:pt-1 last:pb-1 grid grid-cols-12 items-center gap-2 sm:gap-4"
            >
              <div className="col-span-4 sm:col-span-3 min-w-0">
                <p className="text-sm font-semibold text-[var(--ink)] truncate">{primary}</p>
                <p className="text-xs font-mono text-[var(--ink-muted)] truncate">{secondary}</p>
              </div>

              <div className="col-span-3 sm:col-span-4 flex items-center gap-2 min-w-0">
                <WeatherIcon code={day.weatherCode} isDay className="w-5 h-5 shrink-0" />
                <span className="hidden sm:inline text-sm text-[var(--ink-muted)] truncate">
                  {label}
                </span>
                {day.precipitationProbabilityMax > 0 && (
                  <span className="inline-flex items-center gap-0.5 text-xs font-mono tabular-nums text-[var(--accent)] shrink-0">
                    <Droplets className="w-3 h-3" aria-hidden="true" />
                    {day.precipitationProbabilityMax}%
                  </span>
                )}
              </div>

              <div className="col-span-5 sm:col-span-5 flex items-center gap-2 sm:gap-3">
                <span className="w-9 text-right font-mono text-xs sm:text-sm tabular-nums text-[var(--ink-muted)] shrink-0">
                  {formatTempShort(day.temperatureMin, unit)}
                </span>

                <div
                  aria-hidden="true"
                  className="relative flex-1 h-2 rounded-full bg-[var(--surface-subtle)] overflow-hidden"
                >
                  <div
                    className="absolute inset-y-0 rounded-full bg-gradient-to-r from-[var(--accent)] to-[var(--signal)]"
                    style={{
                      left: `${leftPct}%`,
                      width: `${Math.min(100 - leftPct, widthPct)}%`,
                    }}
                  />
                </div>

                <span className="w-9 text-right font-mono text-xs sm:text-sm font-semibold tabular-nums text-[var(--ink)] shrink-0">
                  {formatTempShort(day.temperatureMax, unit)}
                </span>
              </div>
            </li>
          );
        })}
      </ul>
    </section>
  );
}
