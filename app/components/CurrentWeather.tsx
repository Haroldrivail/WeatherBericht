import {
  ArrowDown,
  ArrowUp,
  Cloud,
  Droplets,
  Eye,
  LocateFixed,
  SunMedium,
  Sunrise,
  Sunset,
  Thermometer,
  Wind,
} from 'lucide-react';
import type { WeatherBundle } from '../services/weatherApi';
import {
  celsiusToFahrenheit,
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
  const { location, current, daily } = bundle;
  const condition = getWmoInfo(current.weatherCode);
  const today = daily[0];
  const windCardinal = formatCompassDirection(current.windDirection);
  const locationSubline = [location.admin1, location.country].filter(Boolean).join(', ');

  const rawTemp =
    unit === 'metric' ? current.temperature : celsiusToFahrenheit(current.temperature);
  const tempNumber = (Math.round(rawTemp * 10) / 10).toFixed(1);
  const unitSuffix = unit === 'metric' ? 'C' : 'F';

  const metrics = [
    {
      label: 'Feels like',
      value: formatTemp(current.apparentTemperature, unit, 1),
      Icon: Thermometer,
      borderClass: '',
    },
    {
      label: 'Humidity',
      value: `${current.humidity}%`,
      Icon: Droplets,
      borderClass: 'border-l border-[var(--glass-hairline)]',
    },
    {
      label: 'Wind',
      value: formatWindSpeed(current.windSpeed, unit),
      note: windCardinal,
      Icon: Wind,
      borderClass:
        'border-t border-[var(--glass-hairline)] sm:border-t-0 sm:border-l',
    },
    {
      label: 'UV index',
      value: `${current.uvIndex}`,
      Icon: SunMedium,
      borderClass:
        'border-t border-l border-[var(--glass-hairline)] sm:border-l-0 lg:border-t-0 lg:border-l',
    },
    {
      label: 'Visibility',
      value: formatVisibility(current.visibility, unit),
      Icon: Eye,
      borderClass:
        'border-t border-[var(--glass-hairline)] sm:border-l lg:border-t-0',
    },
    {
      label: 'Cloud cover',
      value: `${current.cloudCover}%`,
      Icon: Cloud,
      borderClass:
        'border-t border-l border-[var(--glass-hairline)] lg:border-t-0',
    },
  ];

  return (
    <section
      aria-label="Current weather conditions"
      className="space-y-6 sm:space-y-8 enter-surface"
    >
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
        <div className="min-w-0 space-y-2">
          <div className="space-y-1">
            <h1
              className="font-display font-semibold text-[var(--canvas-ink)] leading-tight [overflow-wrap:anywhere]"
              style={{ fontSize: 'clamp(1.75rem, 1.35rem + 1.4vw, 2.5rem)' }}
            >
              {location.name}
            </h1>
            <div className="flex flex-col sm:flex-row sm:flex-wrap sm:items-center gap-x-2 gap-y-0.5 text-sm text-[var(--canvas-muted)] [overflow-wrap:anywhere]">
              {locationSubline && (
                <span className="inline-flex items-center gap-1.5 min-w-0">
                  {usingGeolocation && (
                    <LocateFixed
                      className="w-3.5 h-3.5 text-[var(--curve-stroke)] shrink-0"
                      aria-hidden="true"
                    />
                  )}
                  <span>{locationSubline}</span>
                </span>
              )}
              {locationSubline && (
                <span aria-hidden="true" className="hidden sm:inline">
                  ·
                </span>
              )}
              <span className="tabular-nums">{formatObservationTime(current.time)}</span>
            </div>
          </div>

          <div className="pt-1 sm:pt-2 flex items-start gap-2">
            <span
              className="font-display font-light text-[var(--canvas-ink)] tabular-nums leading-none"
              style={{
                fontSize: 'clamp(4rem, 3rem + 5vw, 7.25rem)',
                letterSpacing: '0',
              }}
            >
              {tempNumber}°
              <span className="text-[0.36em] font-normal text-[var(--canvas-muted)] align-top inline-block mt-[0.22em]">
                {unitSuffix}
              </span>
            </span>
          </div>
        </div>

        <div className="flex flex-col md:items-end gap-3 shrink-0 pb-1">
          <div className="flex items-center md:flex-row-reverse gap-3">
            <WeatherIcon
              code={current.weatherCode}
              isDay={current.isDay}
              className="w-11 h-11 sm:w-14 sm:h-14 shrink-0"
            />
            <span className="font-display text-xl sm:text-2xl font-medium text-[var(--canvas-ink)]">
              {condition.label}
            </span>
          </div>

          {today && (
            <div className="flex flex-wrap items-center md:justify-end gap-x-4 gap-y-1 text-sm tabular-nums text-[var(--canvas-muted)]">
              <span className="inline-flex items-center gap-1 text-[var(--canvas-ink)] font-medium">
                <ArrowUp className="w-3.5 h-3.5 text-[var(--canvas-warm)]" aria-hidden="true" />
                <span>High {formatTempShort(today.temperatureMax, unit)}</span>
              </span>
              <span className="inline-flex items-center gap-1 text-[var(--canvas-ink)] font-medium">
                <ArrowDown className="w-3.5 h-3.5 text-[var(--curve-stroke)]" aria-hidden="true" />
                <span>Low {formatTempShort(today.temperatureMin, unit)}</span>
              </span>
              <span className="inline-flex items-center gap-1">
                <Sunrise className="w-3.5 h-3.5 text-[var(--canvas-warm)]" aria-hidden="true" />
                <span>{formatHourLabel(today.sunrise)}</span>
              </span>
              <span className="inline-flex items-center gap-1">
                <Sunset className="w-3.5 h-3.5 text-[var(--curve-stroke)]" aria-hidden="true" />
                <span>{formatHourLabel(today.sunset)}</span>
              </span>
            </div>
          )}
        </div>
      </div>

      <dl className="glass-panel rounded-lg grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 overflow-hidden">
        {metrics.map(({ label, value, note, Icon, borderClass }) => (
          <div key={label} className={`px-4 py-3.5 min-w-0 ${borderClass}`}>
            <dt className="flex items-center gap-1.5 text-xs font-medium text-[var(--canvas-muted)]">
              <Icon className="w-3.5 h-3.5 text-[var(--curve-stroke)] shrink-0" aria-hidden="true" />
              <span className="truncate">{label}</span>
            </dt>
            <dd className="mt-1 font-display text-lg font-medium tabular-nums text-[var(--canvas-ink)] leading-snug">
              {value}
              {note && (
                <span className="ml-1.5 text-xs font-sans font-normal text-[var(--canvas-muted)]">
                  {note}
                </span>
              )}
            </dd>
          </div>
        ))}
      </dl>
    </section>
  );
}
