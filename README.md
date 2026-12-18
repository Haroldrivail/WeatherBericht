# WeatherBericht

Meteorological dashboard built with React 19, React Router, TypeScript, Tailwind CSS v4, Lucide icons, and the Open-Meteo API.

## Features

- **Live Telemetry**: Current temperature, feels-like temperature, humidity, cloud cover, wind speed and compass direction, sea-level pressure, visibility, UV index, and sunrise/sunset times.
- **12-Hour & 7-Day Forecasts**: Scrollable next-12-hours outlook plus 7-day forecast with relative weekly temperature range bars.
- **Smart City Search & Geolocation**: Live Open-Meteo Geocoding autocomplete, persistent `localStorage` recent searches, browser geolocation with HTTPS IP fallback, and built-in offline reference weather.
- **Instant Unit & Theme Switching**: Client-side metric (`°C`, `km/h`, `km`) and imperial (`°F`, `mph`, `mi`) conversion alongside a system-aware light/dark `color-scheme` toggle.
- **Dev QA Dataset**: Pass `?data=worst` in development (`npm run dev`) to inspect extreme station names (`Llanfairpwll...`, `Saint-Rémy...`, `東京`), sub-zero temperatures, and severe-weather telemetry.

## Getting Started

Open-Meteo requires **no API key**.

```bash
git clone https://github.com/Haroldrivail/WeatherBericht.git
cd WeatherBericht
npm install
npm run dev
```

Optional environment variable in `.env` (see `.env.example`):

- `VITE_DEFAULT_CITY=Berlin` — initial city loaded on first visit when no recent search exists.

## Scripts

| Command | Description |
| --- | --- |
| `npm run dev` | Start React Router development server |
| `npm run typecheck` | Generate React Router route types and run `tsc` |
| `npm run build` | Build production client and server bundles into `build/` |
| `npm run start` | Serve the production build (`./build/server/index.js`) |
