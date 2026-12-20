import { useId } from 'react';
import { Droplets } from 'lucide-react';
import type { WeatherBundle } from '../services/weatherApi';
import {
  formatDayLabel,
  formatHourLabel,
  formatTempShort,
  getWmoInfo,
} from '../utils/weatherUtils';
import { WeatherIcon } from './WeatherIcon';

interface ForecastProps {
  bundle: WeatherBundle;
  unit: 'metric' | 'imperial';
}

interface CurvePoint {
  x: number;
  y: number;
  label: string;
  tempLabel: string;
  precip: number;
  conditionLabel: string;
}

/**
 * Generates a monotone cubic Hermite spline (SVG path `d`) so the hourly curve
 * stays smooth without overshooting temperature peaks or valleys.
 */
function buildMonotoneCubicPath(points: Array<{ x: number; y: number }>): string {
  const n = points.length;
  if (n === 0) return '';
  if (n === 1) return `M ${points[0].x.toFixed(1)} ${points[0].y.toFixed(1)}`;
  if (n === 2) {
    return `M ${points[0].x.toFixed(1)} ${points[0].y.toFixed(1)} L ${points[1].x.toFixed(1)} ${points[1].y.toFixed(1)}`;
  }

  const dx: number[] = [];
  const dy: number[] = [];
  const slopes: number[] = [];
  for (let i = 0; i < n - 1; i += 1) {
    const dxi = points[i + 1].x - points[i].x;
    const dyi = points[i + 1].y - points[i].y;
    dx.push(dxi);
    dy.push(dyi);
    slopes.push(dyi / (dxi || 1));
  }

  const tangents: number[] = [slopes[0]];
  for (let i = 1; i < n - 1; i += 1) {
    const sPrev = slopes[i - 1];
    const sNext = slopes[i];
    if (sPrev * sNext <= 0) {
      tangents.push(0);
    } else {
      const common = dx[i - 1] + dx[i];
      tangents.push(
        (3 * common) / ((common + dx[i]) / sPrev + (common + dx[i - 1]) / sNext)
      );
    }
  }
  tangents.push(slopes[n - 2]);

  let d = `M ${points[0].x.toFixed(1)} ${points[0].y.toFixed(1)}`;
  for (let i = 0; i < n - 1; i += 1) {
    const p0 = points[i];
    const p1 = points[i + 1];
    const seg = dx[i] / 3;
    const cp1x = p0.x + seg;
    const cp1y = p0.y + tangents[i] * seg;
    const cp2x = p1.x - seg;
    const cp2y = p1.y - tangents[i + 1] * seg;
    d += ` C ${cp1x.toFixed(1)} ${cp1y.toFixed(1)}, ${cp2x.toFixed(1)} ${cp2y.toFixed(1)}, ${p1.x.toFixed(1)} ${p1.y.toFixed(1)}`;
  }
  return d;
}

const CHART_WIDTH = 840;
const CHART_HEIGHT = 208;
const PAD_X = 40;
const CURVE_TOP = 46;
const CURVE_BOTTOM = 118;
const BASELINE_Y = 132;
const BAR_TOP = 144;
const BAR_MAX_H = 18;

export function Forecast({ bundle, unit }: ForecastProps) {
  const gradientId = useId().replace(/:/g, '');
  const titleId = useId().replace(/:/g, '');

  const hours = bundle.hourly.slice(0, 12);
  const days = bundle.daily.slice(0, 7);

  let hourlySection = null;
  if (hours.length > 0) {
    const temps = hours.map((h) => h.temperature);
    const minHour = Math.min(...temps);
    const maxHour = Math.max(...temps);
    const tempRange = maxHour - minHour;
    const maxPrecip = Math.max(...hours.map((h) => h.precipitationProbability));
    const stepX =
      hours.length > 1 ? (CHART_WIDTH - PAD_X * 2) / (hours.length - 1) : 0;

    const points: CurvePoint[] = hours.map((h, index) => {
      const x = PAD_X + index * stepX;
      const ratio = tempRange === 0 ? 0.5 : (h.temperature - minHour) / tempRange;
      const y = CURVE_BOTTOM - ratio * (CURVE_BOTTOM - CURVE_TOP);
      return {
        x,
        y,
        label: index === 0 ? 'Now' : formatHourLabel(h.time),
        tempLabel: formatTempShort(h.temperature, unit),
        precip: h.precipitationProbability,
        conditionLabel: getWmoInfo(h.weatherCode).label,
      };
    });

    const linePath = buildMonotoneCubicPath(points);
    const first = points[0];
    const last = points[points.length - 1];
    const areaPath = `${linePath} L ${last.x.toFixed(1)} ${BASELINE_Y} L ${first.x.toFixed(1)} ${BASELINE_Y} Z`;

    const summaryAria = `Next ${hours.length} hours temperature curve from ${formatTempShort(minHour, unit)} to ${formatTempShort(maxHour, unit)}, peak precipitation probability ${maxPrecip} percent.`;

    hourlySection = (
      <section
        aria-labelledby="hourly-heading"
        className="glass-panel rounded-lg p-5 sm:p-6 enter-surface"
      >
        <div className="flex flex-wrap items-baseline justify-between gap-2 mb-4">
          <h2
            id="hourly-heading"
            className="font-display text-lg sm:text-xl font-semibold text-[var(--canvas-ink)]"
          >
            Next 12 hours
          </h2>
          <p className="text-xs sm:text-sm tabular-nums text-[var(--canvas-muted)]">
            {formatTempShort(minHour, unit)} – {formatTempShort(maxHour, unit)}
            {maxPrecip > 0 && (
              <>
                <span aria-hidden="true"> · </span>
                <span>Peak rain {maxPrecip}%</span>
              </>
            )}
          </p>
        </div>

        <div className="overflow-x-auto overscroll-x-contain pb-1 -mx-1 px-1">
          <svg
            role="img"
            aria-labelledby={titleId}
            aria-label={summaryAria}
            viewBox={`0 0 ${CHART_WIDTH} ${CHART_HEIGHT}`}
            className="block w-full min-w-[560px] h-auto"
          >
            <title id={titleId}>{summaryAria}</title>
            <defs>
              <linearGradient id={gradientId} x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="var(--curve-fill-top)" stopOpacity="1" />
                <stop offset="100%" stopColor="var(--curve-fill-top)" stopOpacity="0" />
              </linearGradient>
            </defs>

            <line
              x1={PAD_X - 18}
              y1={CURVE_TOP}
              x2={CHART_WIDTH - PAD_X + 18}
              y2={CURVE_TOP}
              stroke="var(--glass-hairline)"
              strokeWidth="1"
            />
            <line
              x1={PAD_X - 18}
              y1={BASELINE_Y}
              x2={CHART_WIDTH - PAD_X + 18}
              y2={BASELINE_Y}
              stroke="var(--glass-hairline)"
              strokeWidth="1"
            />

            <path d={areaPath} fill={`url(#${gradientId})`} />

            <path
              d={linePath}
              fill="none"
              stroke="var(--curve-stroke)"
              strokeWidth="2.5"
              strokeLinecap="round"
              strokeLinejoin="round"
            />

            {points.map((pt, index) => {
              const barH = Math.max(0, Math.round((pt.precip / 100) * BAR_MAX_H));
              const isCurrent = index === 0;
              return (
                <g key={`${pt.label}-${index}`}>
                  <circle
                    cx={pt.x}
                    cy={pt.y}
                    r={isCurrent ? 5 : 3.5}
                    fill={isCurrent ? 'var(--curve-stroke)' : 'var(--curve-node-fill)'}
                    stroke="var(--curve-stroke)"
                    strokeWidth="2"
                  />

                  <text
                    x={pt.x}
                    y={pt.y - 14}
                    textAnchor="middle"
                    fontSize="13.5"
                    fontWeight={isCurrent ? 600 : 500}
                    fill="var(--canvas-ink)"
                    style={{
                      fontFamily: 'var(--font-display)',
                      fontVariantNumeric: 'tabular-nums',
                    }}
                  >
                    {pt.tempLabel}
                  </text>

                  <rect
                    x={pt.x - 5}
                    y={BAR_TOP}
                    width="10"
                    height={BAR_MAX_H}
                    rx="3"
                    fill="var(--bar-track)"
                  />
                  {barH > 0 && (
                    <rect
                      x={pt.x - 5}
                      y={BAR_TOP + BAR_MAX_H - barH}
                      width="10"
                      height={barH}
                      rx="3"
                      fill="var(--curve-stroke)"
                    />
                  )}

                  {pt.precip > 0 && (
                    <text
                      x={pt.x}
                      y={175}
                      textAnchor="middle"
                      fontSize="11"
                      fill="var(--canvas-muted)"
                      style={{
                        fontFamily: 'var(--font-sans)',
                        fontVariantNumeric: 'tabular-nums',
                      }}
                    >
                      {pt.precip}%
                    </text>
                  )}

                  <text
                    x={pt.x}
                    y={197}
                    textAnchor="middle"
                    fontSize="12"
                    fontWeight={isCurrent ? 600 : 400}
                    fill={isCurrent ? 'var(--canvas-ink)' : 'var(--canvas-muted)'}
                    style={{
                      fontFamily: 'var(--font-sans)',
                      fontVariantNumeric: 'tabular-nums',
                    }}
                  >
                    {pt.label}
                  </text>
                </g>
              );
            })}
          </svg>
        </div>

        <ul className="sr-only">
          {points.map((pt, index) => (
            <li key={`${pt.label}-sr-${index}`}>
              {pt.label}: {pt.tempLabel}, {pt.conditionLabel}, precipitation {pt.precip}%
            </li>
          ))}
        </ul>
      </section>
    );
  }

  let dailySection = null;
  if (days.length > 0) {
    const globalMin = Math.min(...days.map((d) => d.temperatureMin));
    const globalMax = Math.max(...days.map((d) => d.temperatureMax));
    const span = Math.max(1, globalMax - globalMin);

    dailySection = (
      <section
        aria-labelledby="forecast-heading"
        className="glass-panel rounded-lg p-5 sm:p-6 enter-surface"
      >
        <div className="flex flex-wrap items-baseline justify-between gap-2 mb-3">
          <h2
            id="forecast-heading"
            className="font-display text-lg sm:text-xl font-semibold text-[var(--canvas-ink)]"
          >
            7-day forecast
          </h2>
          <p className="text-xs sm:text-sm tabular-nums text-[var(--canvas-muted)]">
            {formatTempShort(globalMin, unit)} – {formatTempShort(globalMax, unit)}
          </p>
        </div>

        <ul className="divide-y divide-[var(--glass-hairline)]">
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
                className="py-3.5 first:pt-2 last:pb-1 grid grid-cols-[4rem_3.75rem_1fr] sm:grid-cols-[6rem_1fr_1.45fr] items-center gap-2 sm:gap-4"
              >
                <div className="min-w-0">
                  <p className="text-sm font-semibold text-[var(--canvas-ink)] truncate">
                    {primary}
                  </p>
                  <p className="text-xs text-[var(--canvas-muted)] truncate tabular-nums">
                    {secondary}
                  </p>
                </div>

                <div className="flex items-center gap-1.5 sm:gap-2 min-w-0">
                  <WeatherIcon
                    code={day.weatherCode}
                    isDay
                    className="w-5 h-5 shrink-0"
                  />
                  <span className="hidden sm:inline text-sm text-[var(--canvas-muted)] truncate">
                    {label}
                  </span>
                  {day.precipitationProbabilityMax > 0 && (
                    <span className="inline-flex items-center gap-0.5 text-xs tabular-nums text-[var(--curve-stroke)] font-medium shrink-0">
                      <Droplets className="hidden sm:inline w-3 h-3" aria-hidden="true" />
                      {day.precipitationProbabilityMax}%
                    </span>
                  )}
                </div>

                <div className="flex items-center gap-2 sm:gap-3 min-w-0">
                  <span className="w-9 text-right text-xs sm:text-sm tabular-nums text-[var(--canvas-muted)] shrink-0">
                    {formatTempShort(day.temperatureMin, unit)}
                  </span>

                  <div
                    aria-hidden="true"
                    className="relative flex-1 min-w-[3.5rem] h-2 rounded-full bg-[var(--bar-track)] overflow-hidden"
                  >
                    <div
                      className="absolute inset-y-0 rounded-full"
                      style={{
                        left: `${leftPct}%`,
                        width: `${Math.min(100 - leftPct, widthPct)}%`,
                        background:
                          'linear-gradient(to right var(--in-oklab), var(--bar-fill), var(--bar-warm))',
                      }}
                    />
                  </div>

                  <span className="w-9 text-right text-xs sm:text-sm font-semibold tabular-nums text-[var(--canvas-ink)] shrink-0">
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

  return (
    <div className="space-y-5 sm:space-y-6">
      {hourlySection}
      {dailySection}
    </div>
  );
}
