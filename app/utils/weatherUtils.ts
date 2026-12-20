export type WeatherCategory =
  | 'clear'
  | 'partly-cloudy'
  | 'cloudy'
  | 'fog'
  | 'drizzle'
  | 'rain'
  | 'snow'
  | 'thunder';

export type WeatherMood = 'clear-day' | 'overcast' | 'rain' | 'dusk' | 'night';

function parseClockMinutes(timeStr?: string): number | null {
  if (!timeStr) return null;
  const match = /T(\d{2}):(\d{2})/.exec(timeStr);
  if (match) {
    return Number(match[1]) * 60 + Number(match[2]);
  }
  const date = new Date(timeStr);
  if (Number.isNaN(date.getTime())) return null;
  return date.getHours() * 60 + date.getMinutes();
}

export function getWeatherMood(
  code: number,
  isDay: boolean,
  options?: { time?: string; sunrise?: string; sunset?: string }
): WeatherMood {
  const nowMin = parseClockMinutes(options?.time);
  const sunriseMin = parseClockMinutes(options?.sunrise);
  const sunsetMin = parseClockMinutes(options?.sunset);

  const isTwilight =
    nowMin !== null &&
    ((sunsetMin !== null && Math.abs(nowMin - sunsetMin) <= 65) ||
      (sunriseMin !== null && Math.abs(nowMin - sunriseMin) <= 50));

  const isPrecipitation =
    (code >= 51 && code <= 67) || (code >= 80 && code <= 82) || (code >= 95 && code <= 99);

  if (isPrecipitation) {
    return isDay ? 'rain' : 'night';
  }

  if (isTwilight) {
    return 'dusk';
  }

  if (!isDay) {
    return 'night';
  }

  if (code === 0 || code === 1 || code === 2) {
    return 'clear-day';
  }

  return 'overcast';
}

export const TEMPERATURE_MIN_DISPLAY = -60;

export function celsiusToFahrenheit(celsius: number): number {
  return (celsius * 9) / 5 + 32;
}

export function kmhToMph(kmh: number): number {
  return kmh * 0.621371;
}

export function kmToMiles(km: number): number {
  return km * 0.621371;
}

export function displayTempValue(
  celsius: number,
  unit: 'metric' | 'imperial'
): number {
  const value = unit === 'metric' ? celsius : celsiusToFahrenheit(celsius);
  return Math.round(value * 10) / 10;
}

export function formatTemp(
  celsius: number,
  unit: 'metric' | 'imperial',
  decimals: 0 | 1 = 1
): string {
  const raw = unit === 'metric' ? celsius : celsiusToFahrenheit(celsius);
  const rounded =
    decimals === 0 ? Math.round(raw) : Math.round(raw * 10) / 10;
  return `${rounded.toFixed(decimals)}°${unit === 'metric' ? 'C' : 'F'}`;
}

export function formatTempShort(
  celsius: number,
  unit: 'metric' | 'imperial'
): string {
  const raw = unit === 'metric' ? celsius : celsiusToFahrenheit(celsius);
  return `${Math.round(raw)}°`;
}

export function formatWindSpeed(
  kmh: number,
  unit: 'metric' | 'imperial'
): string {
  if (unit === 'metric') {
    return `${Math.round(kmh * 10) / 10} km/h`;
  }
  return `${Math.round(kmhToMph(kmh) * 10) / 10} mph`;
}

export function formatVisibility(
  km: number,
  unit: 'metric' | 'imperial'
): string {
  if (unit === 'metric') {
    return `${Math.round(km * 10) / 10} km`;
  }
  return `${Math.round(kmToMiles(km) * 10) / 10} mi`;
}

const COMPASS_POINTS = ['N', 'NE', 'E', 'SE', 'S', 'SW', 'W', 'NW'] as const;

export function formatCompassDirection(degrees: number): string {
  const normalized = ((degrees % 360) + 360) % 360;
  const index = Math.round(normalized / 45) % 8;
  return COMPASS_POINTS[index];
}

export function formatObservationTime(timeStr: string): string {
  const date = new Date(timeStr);
  if (Number.isNaN(date.getTime())) return timeStr;
  return date.toLocaleString('en-US', {
    weekday: 'short',
    month: 'short',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
}

export function formatHourLabel(timeStr: string): string {
  const match = /T(\d{2}:\d{2})/.exec(timeStr);
  if (match) return match[1];
  const date = new Date(timeStr);
  if (Number.isNaN(date.getTime())) return timeStr;
  return date.toLocaleTimeString('en-US', {
    hour: '2-digit',
    minute: '2-digit',
    hour12: false,
  });
}

export function formatDayLabel(dateStr: string, index: number): {
  primary: string;
  secondary: string;
} {
  const parts = dateStr.split('-').map(Number);
  const date =
    parts.length === 3
      ? new Date(parts[0], parts[1] - 1, parts[2])
      : new Date(dateStr);

  if (Number.isNaN(date.getTime())) {
    return { primary: dateStr, secondary: '' };
  }

  const secondary = date.toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
  });

  if (index === 0) {
    return { primary: 'Today', secondary };
  }
  const primary = date.toLocaleDateString('en-US', { weekday: 'short' });
  return { primary, secondary };
}

export function getWmoInfo(code: number): {
  label: string;
  category: WeatherCategory;
} {
  switch (code) {
    case 0:
      return { label: 'Clear sky', category: 'clear' };
    case 1:
      return { label: 'Mainly clear', category: 'clear' };
    case 2:
      return { label: 'Partly cloudy', category: 'partly-cloudy' };
    case 3:
      return { label: 'Overcast', category: 'cloudy' };
    case 45:
    case 48:
      return { label: 'Fog', category: 'fog' };
    case 51:
    case 53:
    case 55:
      return { label: 'Drizzle', category: 'drizzle' };
    case 56:
    case 57:
      return { label: 'Freezing drizzle', category: 'drizzle' };
    case 61:
    case 63:
    case 65:
      return { label: 'Rain', category: 'rain' };
    case 66:
    case 67:
      return { label: 'Freezing rain', category: 'rain' };
    case 71:
    case 73:
    case 75:
    case 77:
      return { label: 'Snow', category: 'snow' };
    case 80:
    case 81:
    case 82:
      return { label: 'Rain showers', category: 'rain' };
    case 85:
    case 86:
      return { label: 'Snow showers', category: 'snow' };
    case 95:
      return { label: 'Thunderstorm', category: 'thunder' };
    case 96:
    case 99:
      return { label: 'Thunderstorm & hail', category: 'thunder' };
    default:
      return { label: 'Variable sky', category: 'cloudy' };
  }
}
