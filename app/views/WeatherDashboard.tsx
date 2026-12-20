import { useCallback, useEffect, useRef, useState } from 'react';
import { Link, useSearchParams } from 'react-router';
import { CloudSun, Info } from 'lucide-react';
import { CurrentWeather } from '../components/CurrentWeather';
import { Footer } from '../components/Footer';
import { Forecast } from '../components/Forecast';
import { ThemeMode } from '../components/ThemeMode';
import { WeatherSearch } from '../components/WeatherSearch';
import {
  fetchIpLocation,
  fetchWeatherByCity,
  fetchWeatherByCoords,
  type GeoLocation,
  type WeatherBundle,
} from '../services/weatherApi';
import { createFallbackWeatherBundle } from '../utils/fallbackWeather';
import { addToRecentSearches, loadRecentSearches } from '../utils/localStorageService';
import { getWeatherMood, type WeatherMood } from '../utils/weatherUtils';
import { WORST_CASE_PRESETS } from '../utils/worstCaseFixture';

function WeatherSkeleton() {
  return (
    <div aria-hidden="true" className="space-y-6 sm:space-y-8 animate-pulse">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
        <div className="space-y-3">
          <div className="h-9 w-48 rounded-lg bg-[var(--glass-bg)]" />
          <div className="h-4 w-56 rounded bg-[var(--glass-bg)]" />
          <div className="h-24 w-44 rounded-lg bg-[var(--glass-bg)] mt-2" />
        </div>
        <div className="h-12 w-40 rounded-lg bg-[var(--glass-bg)]" />
      </div>
      <div className="glass-panel rounded-lg h-20" />
      <div className="glass-panel rounded-lg h-64" />
      <div className="glass-panel rounded-lg h-72" />
    </div>
  );
}

const DEFAULT_CITY = import.meta.env.VITE_DEFAULT_CITY || 'Berlin';

export function WeatherDashboard() {
  const [searchParams] = useSearchParams();
  const useWorstCase = import.meta.env.DEV && searchParams.get('data') === 'worst';

  const [city, setCity] = useState<string>('');
  const [bundle, setBundle] = useState<WeatherBundle | null>(null);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);
  const [validationError, setValidationError] = useState<string | null>(null);
  const [usingGeolocation, setUsingGeolocation] = useState<boolean>(false);
  const [unit, setUnit] = useState<'metric' | 'imperial'>('metric');
  const [recentVersion, setRecentVersion] = useState<number>(0);
  const [worstIndex, setWorstIndex] = useState<number>(0);

  const abortRef = useRef<AbortController | null>(null);

  const nextSignal = useCallback(() => {
    abortRef.current?.abort();
    const controller = new AbortController();
    abortRef.current = controller;
    return controller.signal;
  }, []);

  const loadByCity = useCallback(
    async (cityName: string, recordRecent = true) => {
      const trimmed = cityName.trim();
      if (!trimmed) {
        setValidationError('Enter a city name to look up weather.');
        return;
      }

      setValidationError(null);
      setError(null);
      setLoading(true);
      const signal = nextSignal();

      try {
        const result = await fetchWeatherByCity(trimmed, { signal });
        setBundle(result);
        setCity(result.location.name);
        setUsingGeolocation(false);
        if (recordRecent) {
          addToRecentSearches(result.location.name);
          setRecentVersion((v) => v + 1);
        }
      } catch (err) {
        if ((err as Error)?.name !== 'AbortError') {
          setError((err as Error)?.message || 'Unable to load weather for that location.');
        }
      } finally {
        if (!signal.aborted) {
          setLoading(false);
        }
      }
    },
    [nextSignal]
  );

  const handleSelectLocation = useCallback(
    async (location: GeoLocation) => {
      setValidationError(null);
      setError(null);
      setLoading(true);
      const signal = nextSignal();

      try {
        const result = await fetchWeatherByCoords(location.latitude, location.longitude, {
          locationOverride: {
            name: location.name,
            admin1: location.admin1,
            country: location.country,
          },
          signal,
        });
        setBundle(result);
        setCity(result.location.name);
        setUsingGeolocation(false);
        addToRecentSearches(result.location.name);
        setRecentVersion((v) => v + 1);
      } catch (err) {
        if ((err as Error)?.name !== 'AbortError') {
          setError((err as Error)?.message || 'Unable to load weather for that city.');
        }
      } finally {
        if (!signal.aborted) {
          setLoading(false);
        }
      }
    },
    [nextSignal]
  );

  const handleGeolocation = useCallback(async () => {
    setValidationError(null);
    setError(null);
    setLoading(true);
    const signal = nextSignal();

    const loadCoords = async (
      lat: number,
      lon: number,
      label?: { name: string; country: string }
    ) => {
      const result = await fetchWeatherByCoords(lat, lon, {
        locationOverride: label,
        signal,
      });
      setBundle(result);
      setCity(result.location.name);
      setUsingGeolocation(true);
      addToRecentSearches(result.location.name);
      setRecentVersion((v) => v + 1);
    };

    const fallbackToIpOrMessage = async (fallbackMsg: string) => {
      try {
        const ipLoc = await fetchIpLocation({ signal });
        if (ipLoc) {
          await loadCoords(
            ipLoc.latitude,
            ipLoc.longitude,
            ipLoc.city ? { name: ipLoc.city, country: ipLoc.country || '' } : undefined
          );
          if (!signal.aborted) setLoading(false);
          return;
        }
      } catch {
        // Fall through to error message.
      }
      if (!signal.aborted) {
        setError(fallbackMsg);
        setLoading(false);
      }
    };

    if (typeof navigator === 'undefined' || !navigator.geolocation) {
      await fallbackToIpOrMessage(
        'Browser geolocation is unavailable. Search for a city by name instead.'
      );
      return;
    }

    navigator.geolocation.getCurrentPosition(
      async (pos) => {
        try {
          await loadCoords(pos.coords.latitude, pos.coords.longitude);
        } catch (err) {
          if ((err as Error)?.name !== 'AbortError') {
            setError('Failed to fetch local forecast.');
          }
        } finally {
          if (!signal.aborted) {
            setLoading(false);
          }
        }
      },
      async (geoError) => {
        const msg =
          geoError.code === geoError.PERMISSION_DENIED
            ? 'Location access denied. Search for any city above.'
            : 'Unable to determine your coordinates. Search for any city above.';
        await fallbackToIpOrMessage(msg);
      },
      { timeout: 6000 }
    );
  }, [nextSignal]);

  useEffect(() => {
    if (useWorstCase) {
      return undefined;
    }

    const recent = loadRecentSearches();
    const initialCity = recent[0] || DEFAULT_CITY;
    const signal = nextSignal();

    fetchWeatherByCity(initialCity, { signal })
      .then((result) => {
        setBundle(result);
        setCity(result.location.name);
        setUsingGeolocation(false);
        setError(null);
      })
      .catch((err) => {
        if ((err as Error)?.name !== 'AbortError') {
          setBundle(createFallbackWeatherBundle(initialCity));
        }
      })
      .finally(() => {
        if (!signal.aborted) {
          setLoading(false);
        }
      });

    return () => {
      abortRef.current?.abort();
    };
  }, [useWorstCase, nextSignal]);

  const activeBundle = useWorstCase
    ? WORST_CASE_PRESETS[worstIndex]?.bundle ?? WORST_CASE_PRESETS[0].bundle
    : bundle;

  const mood: WeatherMood = activeBundle
    ? getWeatherMood(activeBundle.current.weatherCode, activeBundle.current.isDay, {
        time: activeBundle.current.time,
        sunrise: activeBundle.daily[0]?.sunrise,
        sunset: activeBundle.daily[0]?.sunset,
      })
    : 'clear-day';

  return (
    <div data-weather-mood={mood} className="min-h-dvh w-full flex flex-col">
      <header className="w-full max-w-5xl mx-auto px-4 sm:px-6 pt-5 pb-2">
        <div className="flex flex-wrap sm:flex-nowrap items-center justify-between gap-3">
          <Link
            to="/"
            className="inline-flex items-center gap-2 font-display font-semibold text-lg text-[var(--canvas-ink)] hover:opacity-80 transition-opacity shrink-0"
          >
            <CloudSun className="w-5 h-5 text-[var(--curve-stroke)] shrink-0" aria-hidden="true" />
            <span>WeatherBericht</span>
          </Link>

          <div className="order-last sm:order-2 basis-full sm:basis-auto sm:flex-1 min-w-0 sm:max-w-lg sm:mx-auto">
            <WeatherSearch
              city={useWorstCase ? activeBundle?.location.name ?? '' : city}
              onCityChange={setCity}
              onSearch={(query) => loadByCity(query, true)}
              onSelectLocation={handleSelectLocation}
              onGeolocation={handleGeolocation}
              isLoading={!useWorstCase && loading}
              validationError={validationError}
              onClearValidation={() => setValidationError(null)}
              recentVersion={recentVersion}
              disabled={useWorstCase}
            />
          </div>

          <div className="sm:order-3 flex items-center gap-2 shrink-0">
            <div
              role="group"
              aria-label="Temperature unit"
              className="glass-panel inline-flex items-center rounded-full p-0.5 shrink-0"
            >
              <button
                type="button"
                onClick={() => setUnit('metric')}
                aria-pressed={unit === 'metric'}
                className={`min-w-[2.5rem] min-h-[2.125rem] px-2.5 rounded-full text-sm font-semibold tabular-nums transition-colors cursor-pointer ${
                  unit === 'metric'
                    ? 'bg-[var(--glass-active)] text-[var(--canvas-ink)] shadow-xs'
                    : 'text-[var(--canvas-muted)] hover:text-[var(--canvas-ink)]'
                }`}
              >
                °C
              </button>
              <button
                type="button"
                onClick={() => setUnit('imperial')}
                aria-pressed={unit === 'imperial'}
                className={`min-w-[2.5rem] min-h-[2.125rem] px-2.5 rounded-full text-sm font-semibold tabular-nums transition-colors cursor-pointer ${
                  unit === 'imperial'
                    ? 'bg-[var(--glass-active)] text-[var(--canvas-ink)] shadow-xs'
                    : 'text-[var(--canvas-muted)] hover:text-[var(--canvas-ink)]'
                }`}
              >
                °F
              </button>
            </div>

            <ThemeMode variant="glass" />
          </div>
        </div>

        {useWorstCase && (
          <div
            role="group"
            aria-label="Worst-case station presets"
            className="flex flex-wrap items-center gap-2 pt-3"
          >
            {WORST_CASE_PRESETS.map((preset, index) => (
              <button
                key={preset.id}
                type="button"
                onClick={() => setWorstIndex(index)}
                aria-pressed={worstIndex === index}
                className={`px-3 py-1.5 rounded-full text-xs font-semibold transition-colors cursor-pointer ${
                  worstIndex === index
                    ? 'bg-[var(--curve-stroke)] text-[var(--canvas-accent-ink)]'
                    : 'glass-panel text-[var(--canvas-ink)] hover:bg-[var(--glass-active)]'
                }`}
              >
                {preset.label}
              </button>
            ))}
          </div>
        )}
      </header>

      <div className="w-full max-w-5xl mx-auto px-4 sm:px-6 pt-6 sm:pt-10 pb-12 space-y-6 sm:space-y-8 flex-1">
        {!useWorstCase && activeBundle?.isFallback && (
          <div
            role="status"
            className="glass-panel flex items-start gap-2.5 rounded-lg px-4 py-3 text-sm text-[var(--canvas-ink)]"
          >
            <Info
              className="w-4 h-4 text-[var(--curve-stroke)] shrink-0 mt-0.5"
              aria-hidden="true"
            />
            <span>
              Upstream Open-Meteo service unavailable — showing offline reference conditions.
            </span>
          </div>
        )}

        {error && (
          <div
            role="alert"
            className="rounded-lg border border-[var(--canvas-danger)]/40 bg-[var(--danger-soft)] px-4 py-3 text-sm font-medium text-[var(--canvas-danger)]"
          >
            {error}
          </div>
        )}

        {!useWorstCase && loading && !activeBundle ? (
          <WeatherSkeleton />
        ) : activeBundle ? (
          <>
            <CurrentWeather
              bundle={activeBundle}
              unit={unit}
              usingGeolocation={!useWorstCase && usingGeolocation}
            />
            <Forecast bundle={activeBundle} unit={unit} />
          </>
        ) : null}
      </div>

      <Footer
        atmospheric
        devQaHref={import.meta.env.DEV ? (useWorstCase ? '/' : '/?data=worst') : undefined}
        devQaLabel={
          import.meta.env.DEV ? (useWorstCase ? 'Live API' : 'Worst-case') : undefined
        }
      />
    </div>
  );
}
