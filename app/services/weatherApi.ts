import { createFallbackWeatherBundle, FALLBACK_LOCATIONS } from '../utils/fallbackWeather';

const WEATHER_BASE_URL = 'https://api.open-meteo.com/v1/forecast';
const GEOCODING_BASE_URL = 'https://geocoding-api.open-meteo.com/v1/search';
const CACHE_TTL_MS = 10 * 60 * 1000;

export interface GeoLocation {
  id: number;
  name: string;
  admin1?: string;
  country: string;
  latitude: number;
  longitude: number;
}

export interface CurrentConditions {
  time: string;
  temperature: number;
  apparentTemperature: number;
  humidity: number;
  pressure: number;
  windSpeed: number;
  windDirection: number;
  visibility: number;
  uvIndex: number;
  cloudCover: number;
  isDay: boolean;
  weatherCode: number;
}

export interface HourlyPoint {
  time: string;
  temperature: number;
  precipitationProbability: number;
  weatherCode: number;
  isDay: boolean;
}

export interface DailyForecast {
  time: string;
  weatherCode: number;
  temperatureMax: number;
  temperatureMin: number;
  apparentTemperatureMax: number;
  apparentTemperatureMin: number;
  sunrise: string;
  sunset: string;
  precipitationProbabilityMax: number;
  uvIndexMax: number;
}

export interface WeatherBundle {
  location: {
    name: string;
    admin1?: string;
    country: string;
    latitude: number;
    longitude: number;
    timezone?: string;
  };
  current: CurrentConditions;
  hourly: HourlyPoint[];
  daily: DailyForecast[];
  isFallback?: boolean;
}

export class LocationNotFoundError extends Error {
  constructor(city: string) {
    super(`No city found matching "${city}".`);
    this.name = 'LocationNotFoundError';
  }
}

const responseCache = new Map<string, { data: unknown; timestamp: number }>();

async function fetchJson<T>(url: string, signal?: AbortSignal): Promise<T> {
  const now = Date.now();
  const cached = responseCache.get(url);
  if (cached && now - cached.timestamp < CACHE_TTL_MS) {
    return cached.data as T;
  }

  const response = await fetch(url, { signal });
  if (!response.ok) {
    throw new Error(`HTTP ${response.status} from upstream weather API`);
  }
  const payload = (await response.json()) as T;
  responseCache.set(url, { data: payload, timestamp: now });
  return payload;
}

interface GeocodingResponse {
  results?: Array<{
    id: number;
    name: string;
    admin1?: string;
    country?: string;
    latitude: number;
    longitude: number;
  }>;
}

export async function searchLocations(
  query: string,
  { signal }: { signal?: AbortSignal } = {}
): Promise<GeoLocation[]> {
  const trimmed = query.trim();
  if (trimmed.length < 2) return [];

  const url = `${GEOCODING_BASE_URL}?name=${encodeURIComponent(trimmed)}&count=5&format=json`;
  try {
    const data = await fetchJson<GeocodingResponse>(url, signal);
    return (data.results ?? []).map((item) => ({
      id: item.id,
      name: item.name,
      admin1: item.admin1,
      country: item.country || '',
      latitude: item.latitude,
      longitude: item.longitude,
    }));
  } catch (error) {
    if ((error as Error)?.name === 'AbortError') throw error;
    const lower = trimmed.toLowerCase();
    return FALLBACK_LOCATIONS.filter((loc) => loc.name.toLowerCase().includes(lower));
  }
}

interface OpenMeteoForecastResponse {
  timezone?: string;
  current: {
    time: string;
    temperature_2m: number;
    apparent_temperature: number;
    relative_humidity_2m: number;
    pressure_msl: number;
    wind_speed_10m: number;
    wind_direction_10m: number;
    visibility: number;
    uv_index: number;
    cloud_cover: number;
    is_day: number;
    weather_code: number;
  };
  hourly: {
    time: string[];
    temperature_2m: number[];
    precipitation_probability: number[];
    weather_code: number[];
    is_day: number[];
  };
  daily: {
    time: string[];
    weather_code: number[];
    temperature_2m_max: number[];
    temperature_2m_min: number[];
    apparent_temperature_max: number[];
    apparent_temperature_min: number[];
    sunrise: string[];
    sunset: string[];
    precipitation_probability_max: number[];
    uv_index_max: number[];
  };
}

interface ReverseGeoResponse {
  city?: string;
  locality?: string;
  principalSubdivision?: string;
  countryName?: string;
}

async function resolveLocationLabel(
  lat: number,
  lon: number,
  signal?: AbortSignal
): Promise<{ name: string; admin1?: string; country: string }> {
  try {
    const geo = await fetchJson<ReverseGeoResponse>(
      `https://api.bigdatacloud.net/data/reverse-geocode-client?latitude=${lat}&longitude=${lon}&localityLanguage=en`,
      signal
    );
    return {
      name: geo.city || geo.locality || 'Local Station',
      admin1: geo.principalSubdivision,
      country: geo.countryName || '',
    };
  } catch (error) {
    if ((error as Error)?.name === 'AbortError') throw error;
    return {
      name: `Coordinates (${lat.toFixed(2)}, ${lon.toFixed(2)})`,
      country: '',
    };
  }
}

function buildHourlySlice(
  hourly: OpenMeteoForecastResponse['hourly'],
  currentTime: string
): HourlyPoint[] {
  const currentHourPrefix = currentTime.slice(0, 13);
  const startIndex = Math.max(
    0,
    hourly.time.findIndex((t) => t.slice(0, 13) >= currentHourPrefix)
  );

  return hourly.time.slice(startIndex, startIndex + 12).map((time, offset) => {
    const i = startIndex + offset;
    return {
      time,
      temperature: hourly.temperature_2m[i] ?? 0,
      precipitationProbability: hourly.precipitation_probability[i] ?? 0,
      weatherCode: hourly.weather_code[i] ?? 0,
      isDay: hourly.is_day[i] === 1,
    };
  });
}

export async function fetchWeatherByCoords(
  lat: number,
  lon: number,
  {
    locationOverride,
    signal,
  }: {
    locationOverride?: { name: string; admin1?: string; country: string };
    signal?: AbortSignal;
  } = {}
): Promise<WeatherBundle> {
  const params = new URLSearchParams({
    latitude: String(lat),
    longitude: String(lon),
    current:
      'temperature_2m,apparent_temperature,relative_humidity_2m,pressure_msl,wind_speed_10m,wind_direction_10m,visibility,uv_index,cloud_cover,is_day,weather_code',
    hourly: 'temperature_2m,precipitation_probability,weather_code,is_day',
    daily:
      'weather_code,temperature_2m_max,temperature_2m_min,apparent_temperature_max,apparent_temperature_min,sunrise,sunset,precipitation_probability_max,uv_index_max',
    temperature_unit: 'celsius',
    wind_speed_unit: 'kmh',
    forecast_days: '7',
    timezone: 'auto',
  });

  try {
    const [forecast, resolvedLabel] = await Promise.all([
      fetchJson<OpenMeteoForecastResponse>(`${WEATHER_BASE_URL}?${params.toString()}`, signal),
      locationOverride
        ? Promise.resolve(locationOverride)
        : resolveLocationLabel(lat, lon, signal),
    ]);

    const c = forecast.current;
    const d = forecast.daily;

    return {
      location: {
        name: resolvedLabel.name,
        admin1: resolvedLabel.admin1,
        country: resolvedLabel.country,
        latitude: lat,
        longitude: lon,
        timezone: forecast.timezone,
      },
      current: {
        time: c.time,
        temperature: c.temperature_2m,
        apparentTemperature: c.apparent_temperature,
        humidity: c.relative_humidity_2m,
        pressure: Math.round(c.pressure_msl),
        windSpeed: c.wind_speed_10m,
        windDirection: c.wind_direction_10m,
        visibility: Math.round((c.visibility / 1000) * 10) / 10,
        uvIndex: Math.round((c.uv_index ?? 0) * 10) / 10,
        cloudCover: c.cloud_cover ?? 0,
        isDay: c.is_day === 1,
        weatherCode: c.weather_code,
      },
      hourly: buildHourlySlice(forecast.hourly, c.time),
      daily: d.time.map((time, i) => ({
        time,
        weatherCode: d.weather_code[i] ?? 0,
        temperatureMax: d.temperature_2m_max[i] ?? 0,
        temperatureMin: d.temperature_2m_min[i] ?? 0,
        apparentTemperatureMax: d.apparent_temperature_max[i] ?? 0,
        apparentTemperatureMin: d.apparent_temperature_min[i] ?? 0,
        sunrise: d.sunrise[i] ?? '',
        sunset: d.sunset[i] ?? '',
        precipitationProbabilityMax: d.precipitation_probability_max[i] ?? 0,
        uvIndexMax: d.uv_index_max[i] ?? 0,
      })),
      isFallback: false,
    };
  } catch (error) {
    if ((error as Error)?.name === 'AbortError') throw error;
    return createFallbackWeatherBundle(locationOverride?.name || 'Berlin');
  }
}

export async function fetchWeatherByCity(
  city: string,
  { signal }: { signal?: AbortSignal } = {}
): Promise<WeatherBundle> {
  const trimmed = city.trim();
  if (!trimmed) {
    throw new LocationNotFoundError(city);
  }

  const geocodeUrl = `${GEOCODING_BASE_URL}?name=${encodeURIComponent(trimmed)}&count=1&format=json`;
  try {
    const data = await fetchJson<GeocodingResponse>(geocodeUrl, signal);
    const match = data.results?.[0];
    if (!match) {
      throw new LocationNotFoundError(trimmed);
    }

    return await fetchWeatherByCoords(match.latitude, match.longitude, {
      locationOverride: {
        name: match.name,
        admin1: match.admin1,
        country: match.country || '',
      },
      signal,
    });
  } catch (error) {
    if ((error as Error)?.name === 'AbortError' || error instanceof LocationNotFoundError) {
      throw error;
    }
    return createFallbackWeatherBundle(trimmed);
  }
}

export async function fetchIpLocation({
  signal,
}: { signal?: AbortSignal } = {}): Promise<{ latitude: number; longitude: number; city?: string; country?: string } | null> {
  try {
    const response = await fetch('https://ipapi.co/json/', { signal });
    if (!response.ok) return null;
    const data = (await response.json()) as {
      latitude?: number;
      longitude?: number;
      city?: string;
      country_name?: string;
    };
    if (typeof data.latitude === 'number' && typeof data.longitude === 'number') {
      return {
        latitude: data.latitude,
        longitude: data.longitude,
        city: data.city,
        country: data.country_name,
      };
    }
    return null;
  } catch (error) {
    if ((error as Error)?.name === 'AbortError') throw error;
    return null;
  }
}
