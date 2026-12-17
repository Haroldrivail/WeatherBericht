import type { WeatherBundle } from '../services/weatherApi';

function buildWorstHours(baseTemp: number, code: number) {
  const start = new Date();
  start.setMinutes(0, 0, 0);
  return Array.from({ length: 12 }, (_, i) => {
    const dt = new Date(start.getTime() + i * 3600_000);
    return {
      time: dt.toISOString().slice(0, 16),
      temperature: Math.round((baseTemp + (i % 4) * 1.4) * 10) / 10,
      precipitationProbability: i % 2 === 0 ? 100 : 85,
      weatherCode: code,
      isDay: i < 7,
    };
  });
}

function buildWorstDays(maxTemp: number, minTemp: number, code: number) {
  const start = new Date();
  start.setHours(0, 0, 0, 0);
  return Array.from({ length: 7 }, (_, i) => {
    const dt = new Date(start);
    dt.setDate(start.getDate() + i);
    const isoDate = dt.toISOString().slice(0, 10);
    return {
      time: isoDate,
      weatherCode: [code, 95, 75, 82, 3, 0, 99][i],
      temperatureMax: Math.round((maxTemp - i * 0.9) * 10) / 10,
      temperatureMin: Math.round((minTemp - i * 0.7) * 10) / 10,
      apparentTemperatureMax: Math.round((maxTemp - 2.1) * 10) / 10,
      apparentTemperatureMin: Math.round((minTemp - 4.3) * 10) / 10,
      sunrise: `${isoDate}T08:42`,
      sunset: `${isoDate}T15:56`,
      precipitationProbabilityMax: i % 2 === 0 ? 100 : 65,
      uvIndexMax: i === 2 ? 11.4 : 2.0,
    };
  });
}

export const WORST_CASE_PRESETS: Array<{ id: string; label: string; bundle: WeatherBundle }> = [
  {
    id: 'wales-storm',
    label: 'Llanfairpwll… Storm',
    bundle: {
      location: {
        name: 'Llanfairpwllgwyngyllgogerychwyrndrobwllllantysiliogogogoch',
        admin1: 'Isle of Anglesey North Atlantic Coastal Observatory',
        country: 'United Kingdom',
        latitude: 53.2249,
        longitude: -4.2035,
        timezone: 'Europe/London',
      },
      current: {
        time: '2026-12-17T22:15',
        temperature: -18.4,
        apparentTemperature: -29.8,
        humidity: 98,
        pressure: 974,
        windSpeed: 118.4,
        windDirection: 315,
        visibility: 0.4,
        uvIndex: 0.2,
        cloudCover: 100,
        isDay: false,
        weatherCode: 99,
      },
      hourly: buildWorstHours(-18.4, 99),
      daily: buildWorstDays(-14.2, -26.5, 99),
    },
  },
  {
    id: 'french-freeze',
    label: 'Saint-Rémy-en… Freeze',
    bundle: {
      location: {
        name: 'Saint-Rémy-en-Bouzemont-Saint-Genest-et-Isson',
        admin1: 'Marne Champagne-Ardenne Alpine Monitoring Sector',
        country: 'France',
        latitude: 48.6297,
        longitude: 4.6442,
        timezone: 'Europe/Paris',
      },
      current: {
        time: '2026-12-17T06:45',
        temperature: -42.8,
        apparentTemperature: -51.2,
        humidity: 92,
        pressure: 1042,
        windSpeed: 84.5,
        windDirection: 15,
        visibility: 1.2,
        uvIndex: 1.0,
        cloudCover: 95,
        isDay: false,
        weatherCode: 75,
      },
      hourly: buildWorstHours(-42.8, 75),
      daily: buildWorstDays(-34.0, -48.6, 75),
    },
  },
  {
    id: 'tokyo-heat',
    label: '東京 (Tokyo-to) Heat',
    bundle: {
      location: {
        name: '東京 (Tokyo-to, Chiyoda-ku Special Ward)',
        admin1: 'Kanto Metropolitan Telemetry District',
        country: 'Japan',
        latitude: 35.6895,
        longitude: 139.6917,
        timezone: 'Asia/Tokyo',
      },
      current: {
        time: '2026-08-14T14:30',
        temperature: 41.6,
        apparentTemperature: 46.9,
        humidity: 81,
        pressure: 1004,
        windSpeed: 24.8,
        windDirection: 170,
        visibility: 24.0,
        uvIndex: 11.4,
        cloudCover: 12,
        isDay: true,
        weatherCode: 0,
      },
      hourly: buildWorstHours(39.4, 0),
      daily: buildWorstDays(42.3, 29.8, 0),
    },
  },
];
