import { useCallback, useEffect, useRef, useState } from 'react';
import { Link, useSearchParams } from 'react-router';
import { Info, SlidersHorizontal } from 'lucide-react';
import { CurrentWeather } from '../components/CurrentWeather';
import { Forecast } from '../components/Forecast';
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
import { WORST_CASE_PRESETS } from '../utils/worstCaseFixture';

function WeatherSkeleton() {
  return (
    <div aria-hidden="true" className="space-y-6 animate-pulse">
      <div className="rounded-lg border border-[var(--border)] bg-[var(--surface)] p-5 sm:p-6 space-y-6">
        <div className="flex justify-between gap-4 border-b border-[var(--border)] pb-5">
          <div className="space-y-2">
            <div className="h-5 w-32 rounded bg-[var(--surface-subtle)]" />
            <div className="h-8 w-52 rounded bg-[var(--surface-subtle)]" />
            <div className="h-4 w-36 rounded bg-[var(--surface-subtle)]" />
          </div>
          <div className="h-4 w-36 rounded bg-[var(--surface-subtle)]" />
        </div>
        <div className="flex items-center gap-4">
          <div className="w-20 h-20 rounded-lg bg-[var(--surface-subtle)]" />
          <div className="space-y-2">
            <div className="h-10 w-36 rounded bg-[var(--surface-subtle)]" />
            <div className="h-5 w-28 rounded bg-[var(--surface-subtle)]" />
          </div>
        </div>
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 pt-4 border-t border-[var(--border)]">
          {Array.from({ length: 4 }, (_, i) => (
            <div key={i} className="h-24 rounded-lg bg-[var(--surface-subtle)]" />
          ))}
        </div>
      </div>

      <div className="rounded-lg border border-[var(--border)] bg-[var(--surface)] p-5 sm:p-6 space-y-3">
        <div className="h-6 w-36 rounded bg-[var(--surface-subtle)] mb-4" />
        {Array.from({ length: 5 }, (_, i) => (
          <div key={i} className="h-11 rounded bg-[var(--surface-subtle)]" />
        ))}
      </div>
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

  return (
    <div>
      <section className="border-b border-[var(--border)] bg-[var(--surface)]">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 py-6 sm:py-7 space-y-5">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
            <div>
              <p className="text-xs font-mono uppercase tracking-wider text-[var(--accent)] mb-1">
                Meteorological Telemetry
              </p>
              <h1 className="text-3xl sm:text-4xl font-bold text-[var(--ink)]">
                Weather Dashboard
              </h1>
              <p className="mt-1 text-sm sm:text-base text-[var(--ink-muted)]">
                Live atmospheric conditions, 12-hour outlook, and 7-day forecast for any city.
              </p>
            </div>

            {import.meta.env.DEV && (
              <div className="flex flex-wrap items-center gap-2 shrink-0">
                <SlidersHorizontal
                  className="w-4 h-4 text-[var(--ink-muted)]"
                  aria-hidden="true"
                />
                <span className="text-xs font-mono text-[var(--ink-muted)]">QA dataset:</span>
                <Link
                  to={useWorstCase ? '/' : '/?data=worst'}
                  className="inline-flex items-center px-2.5 py-1 rounded-lg border border-[var(--border)] bg-[var(--surface-subtle)] text-xs font-semibold text-[var(--ink)] hover:border-[var(--accent)] transition-colors"
                >
                  {useWorstCase ? 'Live API' : 'Worst-case'}
                </Link>
              </div>
            )}
          </div>

          <WeatherSearch
            city={useWorstCase ? activeBundle?.location.name ?? '' : city}
            onCityChange={setCity}
            onSearch={(query) => loadByCity(query, true)}
            onSelectLocation={handleSelectLocation}
            onGeolocation={handleGeolocation}
            onUnitChange={setUnit}
            unit={unit}
            isLoading={!useWorstCase && loading}
            validationError={validationError}
            onClearValidation={() => setValidationError(null)}
            recentVersion={recentVersion}
            disabled={useWorstCase}
          />

          {useWorstCase && (
            <div
              role="group"
              aria-label="Worst-case station presets"
              className="flex flex-wrap items-center gap-2 pt-1"
            >
              <span className="text-xs font-mono text-[var(--ink-muted)]">Stress station:</span>
              {WORST_CASE_PRESETS.map((preset, index) => (
                <button
                  key={preset.id}
                  type="button"
                  onClick={() => setWorstIndex(index)}
                  aria-pressed={worstIndex === index}
                  className={`px-3 py-1.5 rounded-lg text-xs font-semibold border transition-colors cursor-pointer ${
                    worstIndex === index
                      ? 'bg-[var(--accent)] text-[var(--accent-ink)] border-[var(--accent)]'
                      : 'bg-[var(--surface)] text-[var(--ink-muted)] border-[var(--border)] hover:text-[var(--ink)]'
                  }`}
                >
                  {preset.label}
                </button>
              ))}
            </div>
          )}
        </div>
      </section>

      <section className="max-w-6xl mx-auto px-4 sm:px-6 py-7 space-y-6">
        {!useWorstCase && activeBundle?.isFallback && (
          <div
            role="status"
            className="flex items-start gap-2.5 rounded-lg border border-[var(--border)] bg-[var(--surface-subtle)] px-4 py-3 text-sm text-[var(--ink)]"
          >
            <Info
              className="w-4 h-4 text-[var(--accent)] shrink-0 mt-0.5"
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
            className="rounded-lg border border-[var(--danger)]/40 bg-[var(--danger-soft)] px-4 py-3 text-sm font-medium text-[var(--danger)]"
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
      </section>
    </div>
  );
}
