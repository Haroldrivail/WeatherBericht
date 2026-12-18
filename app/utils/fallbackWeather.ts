import type { GeoLocation, WeatherBundle } from '../services/weatherApi';

export const FALLBACK_LOCATIONS: GeoLocation[] = [
  {
    id: 2950159,
    name: 'Berlin',
    admin1: 'Berlin',
    country: 'Germany',
    latitude: 52.5244,
    longitude: 13.4105,
  },
  {
    id: 2232593,
    name: 'Douala',
    admin1: 'Littoral',
    country: 'Cameroon',
    latitude: 4.0483,
    longitude: 9.7043,
  },
  {
    id: 1850147,
    name: 'Tokyo',
    admin1: 'Tokyo',
    country: 'Japan',
    latitude: 35.6895,
    longitude: 139.6917,
  },
  {
    id: 2988507,
    name: 'Paris',
    admin1: 'Île-de-France',
    country: 'France',
    latitude: 48.8534,
    longitude: 2.3488,
  },
];

function buildDaySeries(baseMax: number, baseMin: number, codes: number[]) {
  const start = new Date();
  start.setHours(0, 0, 0, 0);

  return Array.from({ length: 7 }, (_, i) => {
    const d = new Date(start);
    d.setDate(start.getDate() + i);
    const isoDate = d.toISOString().slice(0, 10);
    return {
      time: isoDate,
      weatherCode: codes[i % codes.length],
      temperatureMax: Math.round((baseMax + ((i % 3) - 1) * 1.8) * 10) / 10,
      temperatureMin: Math.round((baseMin + ((i % 3) - 1) * 1.2) * 10) / 10,
      apparentTemperatureMax: Math.round((baseMax - 0.5) * 10) / 10,
      apparentTemperatureMin: Math.round((baseMin - 1.5) * 10) / 10,
      sunrise: `${isoDate}T06:52`,
      sunset: `${isoDate}T17:18`,
      precipitationProbabilityMax: [10, 20, 45, 70, 15, 5, 30][i],
      uvIndexMax: [2.4, 3.1, 1.9, 1.4, 3.6, 4.1, 2.8][i],
    };
  });
}

function buildHourlySeries(baseTemp: number, codes: number[]) {
  const now = new Date();
  now.setMinutes(0, 0, 0);

  return Array.from({ length: 12 }, (_, i) => {
    const dt = new Date(now.getTime() + i * 3600_000);
    const isoHour = dt.toISOString().slice(0, 16);
    const hour = dt.getHours();
    const isDay = hour >= 7 && hour < 19;
    return {
      time: isoHour,
      temperature:
        Math.round((baseTemp + Math.sin((i / 12) * Math.PI) * 3.2) * 10) / 10,
      precipitationProbability: [10, 10, 15, 25, 40, 35, 20, 15, 10, 5, 5, 10][i],
      weatherCode: codes[i % codes.length],
      isDay,
    };
  });
}

export function createFallbackWeatherBundle(cityName = 'Berlin'): WeatherBundle {
  const lower = cityName.trim().toLowerCase();

  if (lower.includes('douala')) {
    return {
      location: {
        name: 'Douala',
        admin1: 'Littoral',
        country: 'Cameroon',
        latitude: 4.0483,
        longitude: 9.7043,
        timezone: 'Africa/Douala',
      },
      current: {
        time: new Date().toISOString().slice(0, 16),
        temperature: 29.4,
        apparentTemperature: 33.1,
        humidity: 78,
        pressure: 1011,
        windSpeed: 12.6,
        windDirection: 235,
        visibility: 16.0,
        uvIndex: 7.4,
        cloudCover: 48,
        isDay: true,
        weatherCode: 2,
      },
      hourly: buildHourlySeries(28.5, [2, 2, 80, 3, 2, 1]),
      daily: buildDaySeries(31.2, 24.4, [2, 80, 95, 2, 1, 2, 61]),
      isFallback: true,
    };
  }

  if (lower.includes('tokyo')) {
    return {
      location: {
        name: 'Tokyo',
        admin1: 'Tokyo',
        country: 'Japan',
        latitude: 35.6895,
        longitude: 139.6917,
        timezone: 'Asia/Tokyo',
      },
      current: {
        time: new Date().toISOString().slice(0, 16),
        temperature: 14.8,
        apparentTemperature: 13.4,
        humidity: 54,
        pressure: 1019,
        windSpeed: 16.2,
        windDirection: 42,
        visibility: 24.1,
        uvIndex: 4.2,
        cloudCover: 18,
        isDay: true,
        weatherCode: 1,
      },
      hourly: buildHourlySeries(14.0, [1, 1, 2, 2, 1, 0]),
      daily: buildDaySeries(17.4, 8.9, [1, 2, 61, 3, 1, 0, 2]),
      isFallback: true,
    };
  }

  return {
    location: {
      name: cityName.trim() || 'Berlin',
      admin1: 'Berlin',
      country: 'Germany',
      latitude: 52.5244,
      longitude: 13.4105,
      timezone: 'Europe/Berlin',
    },
    current: {
      time: new Date().toISOString().slice(0, 16),
      temperature: 11.4,
      apparentTemperature: 9.6,
      humidity: 68,
      pressure: 1016,
      windSpeed: 18.4,
      windDirection: 265,
      visibility: 18.5,
      uvIndex: 2.3,
      cloudCover: 35,
      isDay: true,
      weatherCode: 2,
    },
    hourly: buildHourlySeries(10.8, [2, 2, 3, 61, 2, 1]),
    daily: buildDaySeries(13.8, 6.2, [2, 3, 61, 2, 1, 0, 2]),
    isFallback: true,
  };
}
