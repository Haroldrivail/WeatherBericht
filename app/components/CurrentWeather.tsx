import { ArrowDown, ArrowUp, Droplets, Eye, Gauge, Sunrise, Sunset, Wind } from 'lucide-react';
import type { WeatherBundle } from '../services/weatherApi';
import {
  formatCompassDirection,
  formatHourLabel,
  formatObservationTime,
  formatTemp,
  formatTempShort,
  formatVisibility,
  formatWindSpeed,
  getWmoInfo,
} from '../utils/weatherUtils';
import { WeatherIcon } from './WeatherIcon';

interface CurrentWeatherProps {
  bundle: WeatherBundle;
  unit: 'metric' | 'imperial';
  usingGeolocation: boolean;
}

export function CurrentWeather({ bundle, unit, usingGeolocation }: CurrentWeatherProps) {
  const { location, current, hourly, daily } = bundle;
  const condition = getWmoInfo(current.weatherCode);
  const today = daily[0];
  const windCardinal = formatCompassDirection(current.windDirection);

  const locationSubline = [location.admin1, location.country].filter(Boolean).join(', ');

  return (
    <section
      aria-label="Current weather conditions"
      className="rounded-lg border border-[var(--border)] bg-[var(--surface)] shadow-[var(--shadow-card)] overflow-hidden enter-surface"
    >
      <div className="p-5 sm:p-6 border-b border-[var(--border)] flex flex-col md:flex-row md:items-start justify-between gap-4">
        <div className="min-w-0">
          <div className="flex flex-wrap items-center gap-2 mb-1">
            <span className="inline-flex items-center px-2 py-0.5 rounded font-mono text-xs font-medium bg-[var(--accent-soft)] text-[var(--accent)]">
              {usingGeolocation ? 'Local Station' : 'Active Station'}
            </span>
            <span className="font-mono text-xs tabular-nums text-[var(--ink-muted)]">
              {location.latitude.toFixed(2)}°, {location.longitude.toFixed(2)}°
            </span>
          </div>

          <h2 className="text-2xl sm:text-3xl font-bold text-[var(--ink)] [overflow-wrap:anywhere]">
            {location.name}
          </h2>

          {locationSubline && (
            <p className="mt-0.5 text-sm text-[var(--ink-muted)] [overflow-wrap:anywhere]">
              {locationSubline}
            </p>
          )}
        </div>

        <div className="flex flex-col md:items-end gap-1 text-xs font-mono text-[var(--ink-muted)] shrink-0">
          <span className="tabular-nums">Updated {formatObservationTime(current.time)}</span>
          {today && (
            <span className="inline-flex items-center gap-3 tabular-nums">
              <span className="inline-flex items-center gap-1">
                <Sunrise className="w-3.5 h-3.5 text-[var(--signal)]" aria-hidden="true" />
                {formatHourLabel(today.sunrise)}
              </span>
              <span className="inline-flex items-center gap-1">
                <Sunset className="w-3.5 h-3.5 text-[var(--accent)]" aria-hidden="true" />
                {formatHourLabel(today.sunset)}
              </span>
            </span>
          )}
        </div>
      </div>

      <div className="p-5 sm:p-6 space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-5">
          <div className="flex items-center gap-4">
            <div className="inline-flex items-center justify-center w-16 h-16 sm:w-20 sm:h-20 rounded-lg bg-[var(--surface-subtle)] border border-[var(--border)] shrink-0">
              <WeatherIcon
                code={current.weatherCode}
                isDay={current.isDay}
                className="w-10 h-10 sm:w-12 sm:h-12"
              />
            </div>

            <div>
              <div
                className="font-bold text-[var(--ink)] font-mono tabular-nums leading-none"
                style={{ fontSize: 'clamp(2.25rem, 1.8rem + 2vw, 3.5rem)' }}
              >
                {formatTemp(current.temperature, unit)}
              </div>
              <p className="mt-1.5 text-base sm:text-lg font-medium text-[var(--ink-muted)]">
                {condition.label}
              </p>
            </div>
          </div>

          <div className="flex flex-wrap sm:flex-col sm:items-end gap-x-5 gap-y-1.5 text-sm font-mono tabular-nums">
            <div className="text-[var(--ink)]">
              <span className="text-[var(--ink-muted)] font-sans mr-1.5">Feels like</span>
              <span className="font-semibold">
                {formatTemp(current.apparentTemperature, unit)}
              </span>
            </div>
            {today && (
              <div className="flex items-center gap-3 text-[var(--ink-muted)]">
                <span className="inline-flex items-center gap-1">
                  <ArrowUp className="w-3.5 h-3.5 text-[var(--signal)]" aria-hidden="true" />
                  High {formatTempShort(today.temperatureMax, unit)}
                </span>
                <span className="inline-flex items-center gap-1">
                  <ArrowDown className="w-3.5 h-3.5 text-[var(--accent)]" aria-hidden="true" />
                  Low {formatTempShort(today.temperatureMin, unit)}
                </span>
              </div>
            )}
          </div>
        </div>

        <dl className="grid grid-cols-2 lg:grid-cols-4 gap-3 pt-4 border-t border-[var(--border)]">
          <div className="rounded-lg bg-[var(--surface-subtle)]/70 border border-[var(--border)] p-3.5">
            <dt className="flex items-center gap-1.5 text-xs font-medium text-[var(--ink-muted)]">
              <Droplets className="w-4 h-4 text-[var(--accent)]" aria-hidden="true" />
              <span>Humidity</span>
            </dt>
            <dd className="mt-1.5 font-mono text-lg sm:text-xl font-semibold tabular-nums text-[var(--ink)]">
              {current.humidity}%
            </dd>
            <p className="mt-0.5 text-xs font-mono text-[var(--ink-muted)] tabular-nums">
              Cloud cover {current.cloudCover}%
            </p>
          </div>

          <div className="rounded-lg bg-[var(--surface-subtle)]/70 border border-[var(--border)] p-3.5">
            <dt className="flex items-center gap-1.5 text-xs font-medium text-[var(--ink-muted)]">
              <Wind className="w-4 h-4 text-[var(--accent)]" aria-hidden="true" />
              <span>Wind</span>
            </dt>
            <dd className="mt-1.5 font-mono text-lg sm:text-xl font-semibold tabular-nums text-[var(--ink)]">
              {formatWindSpeed(current.windSpeed, unit)}
            </dd>
            <p className="mt-0.5 text-xs font-mono text-[var(--ink-muted)] tabular-nums">
              Direction {windCardinal} ({Math.round(current.windDirection)}°)
            </p>
          </div>

          <div className="rounded-lg bg-[var(--surface-subtle)]/70 border border-[var(--border)] p-3.5">
            <dt className="flex items-center gap-1.5 text-xs font-medium text-[var(--ink-muted)]">
              <Gauge className="w-4 h-4 text-[var(--accent)]" aria-hidden="true" />
              <span>Pressure</span>
            </dt>
            <dd className="mt-1.5 font-mono text-lg sm:text-xl font-semibold tabular-nums text-[var(--ink)]">
              {current.pressure} hPa
            </dd>
            <p className="mt-0.5 text-xs font-mono text-[var(--ink-muted)] tabular-nums">
              Sea level MSL
            </p>
          </div>

          <div className="rounded-lg bg-[var(--surface-subtle)]/70 border border-[var(--border)] p-3.5">
            <dt className="flex items-center gap-1.5 text-xs font-medium text-[var(--ink-muted)]">
              <Eye className="w-4 h-4 text-[var(--accent)]" aria-hidden="true" />
              <span>Visibility</span>
            </dt>
            <dd className="mt-1.5 font-mono text-lg sm:text-xl font-semibold tabular-nums text-[var(--ink)]">
              {formatVisibility(current.visibility, unit)}
            </dd>
            <p className="mt-0.5 text-xs font-mono text-[var(--ink-muted)] tabular-nums">
              UV Index {current.uvIndex}
            </p>
          </div>
        </dl>

        {hourly.length > 0 && (
          <div className="pt-4 border-t border-[var(--border)]">
            <h3 className="text-xs font-mono uppercase tracking-wider text-[var(--ink-muted)] mb-3">
              Next 12 Hours
            </h3>
            <div className="flex gap-2.5 overflow-x-auto pb-1">
              {hourly.map((point, index) => (
                <div
                  key={point.time}
                  className="min-w-[4.75rem] flex-1 rounded-lg border border-[var(--border)] bg-[var(--surface-subtle)]/50 px-2.5 py-2.5 flex flex-col items-center gap-1.5 text-center shrink-0"
                >
                  <span className="font-mono text-xs tabular-nums text-[var(--ink-muted)]">
                    {index === 0 ? 'Now' : formatHourLabel(point.time)}
                  </span>
                  <WeatherIcon
                    code={point.weatherCode}
                    isDay={point.isDay}
                    className="w-5 h-5"
                  />
                  <span className="font-mono text-sm font-semibold tabular-nums text-[var(--ink)]">
                    {formatTempShort(point.temperature, unit)}
                  </span>
                  <span className="font-mono text-[11px] tabular-nums text-[var(--accent)]">
                    {point.precipitationProbability}% rain
                  </span>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </section>
  );
}
