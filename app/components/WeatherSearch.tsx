import { useEffect, useRef, useState } from 'react';
import {
  AlertCircle,
  Clock,
  Loader2,
  LocateFixed,
  MapPin,
  Search,
  X,
} from 'lucide-react';
import { searchLocations, type GeoLocation } from '../services/weatherApi';
import { clearRecentSearches, loadRecentSearches } from '../utils/localStorageService';

interface WeatherSearchProps {
  city: string;
  onCityChange: (city: string) => void;
  onSearch: (city: string) => void;
  onSelectLocation: (location: GeoLocation) => void;
  onGeolocation: () => void;
  onUnitChange: (unit: 'metric' | 'imperial') => void;
  unit: 'metric' | 'imperial';
  isLoading: boolean;
  validationError: string | null;
  onClearValidation: () => void;
  recentVersion: number;
  disabled?: boolean;
}

export function WeatherSearch({
  city,
  onCityChange,
  onSearch,
  onSelectLocation,
  onGeolocation,
  onUnitChange,
  unit,
  isLoading,
  validationError,
  onClearValidation,
  recentVersion,
  disabled = false,
}: WeatherSearchProps) {
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const [recentSearches, setRecentSearches] = useState<string[]>([]);
  const [suggestions, setSuggestions] = useState<GeoLocation[]>([]);
  const [activeIndex, setActiveIndex] = useState(-1);
  const containerRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    setRecentSearches(loadRecentSearches());
  }, [recentVersion]);

  useEffect(() => {
    const trimmed = city.trim();
    if (trimmed.length < 2 || !dropdownOpen) {
      setSuggestions([]);
      return undefined;
    }

    const controller = new AbortController();
    const timer = setTimeout(() => {
      searchLocations(trimmed, { signal: controller.signal })
        .then((results) => {
          setSuggestions(results);
          setActiveIndex(-1);
        })
        .catch(() => {
          // Aborted or offline; keep current state.
        });
    }, 220);

    return () => {
      clearTimeout(timer);
      controller.abort();
    };
  }, [city, dropdownOpen]);

  useEffect(() => {
    function handleOutsideClick(event: MouseEvent) {
      if (containerRef.current && !containerRef.current.contains(event.target as Node)) {
        setDropdownOpen(false);
      }
    }
    document.addEventListener('mousedown', handleOutsideClick);
    return () => document.removeEventListener('mousedown', handleOutsideClick);
  }, []);

  const showSuggestions = dropdownOpen && suggestions.length > 0 && city.trim().length >= 2;
  const showRecents =
    dropdownOpen && !showSuggestions && recentSearches.length > 0 && city.trim().length < 2;
  const totalOptions = showSuggestions
    ? suggestions.length
    : showRecents
      ? recentSearches.length
      : 0;

  const handleSubmit = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setDropdownOpen(false);
    onSearch(city);
  };

  const handleKeyDown = (event: React.KeyboardEvent<HTMLInputElement>) => {
    if (event.key === 'Escape') {
      setDropdownOpen(false);
      setActiveIndex(-1);
      return;
    }

    if (!totalOptions) return;

    if (event.key === 'ArrowDown') {
      event.preventDefault();
      setActiveIndex((prev) => (prev + 1) % totalOptions);
    } else if (event.key === 'ArrowUp') {
      event.preventDefault();
      setActiveIndex((prev) => (prev <= 0 ? totalOptions - 1 : prev - 1));
    } else if (event.key === 'Enter' && activeIndex >= 0) {
      event.preventDefault();
      if (showSuggestions && suggestions[activeIndex]) {
        const picked = suggestions[activeIndex];
        setDropdownOpen(false);
        onSelectLocation(picked);
      } else if (showRecents && recentSearches[activeIndex]) {
        const pickedCity = recentSearches[activeIndex];
        setDropdownOpen(false);
        onCityChange(pickedCity);
        onSearch(pickedCity);
      }
    }
  };

  const handleClearRecents = () => {
    setRecentSearches(clearRecentSearches());
  };

  return (
    <div className="space-y-2">
      <div className="flex flex-col lg:flex-row lg:items-center gap-2.5" ref={containerRef}>
        <form
          role="search"
          aria-label="Search city weather"
          onSubmit={handleSubmit}
          noValidate
          className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2 flex-1 min-w-0"
        >
          <div className="relative flex-1 min-w-0">
            <label htmlFor="weather-city-input" className="sr-only">
              City name
            </label>
            <Search
              className="w-4 h-4 text-[var(--ink-muted)] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
              aria-hidden="true"
            />
            <input
              ref={inputRef}
              id="weather-city-input"
              type="search"
              enterKeyHint="search"
              autoComplete="off"
              role="combobox"
              aria-expanded={showSuggestions || showRecents}
              aria-controls="city-search-listbox"
              aria-autocomplete="list"
              value={city}
              onChange={(e) => {
                onCityChange(e.target.value);
                if (validationError) onClearValidation();
                setDropdownOpen(true);
              }}
              onFocus={() => setDropdownOpen(true)}
              onKeyDown={handleKeyDown}
              disabled={disabled}
              placeholder="Search city (e.g., Berlin, Douala)…"
              className="w-full min-h-[2.75rem] pl-10 pr-10 py-2 rounded-lg border border-[var(--border)] bg-[var(--surface)] text-[var(--ink)] placeholder:text-[var(--ink-muted)] focus:outline-none focus:border-[var(--accent)] focus:ring-2 focus:ring-[var(--accent)]/20 disabled:opacity-60"
            />
            {city && !disabled && (
              <button
                type="button"
                onClick={() => {
                  onCityChange('');
                  onClearValidation();
                  setSuggestions([]);
                  inputRef.current?.focus();
                }}
                aria-label="Clear city input"
                className="inline-flex items-center justify-center w-8 h-8 rounded text-[var(--ink-muted)] hover:text-[var(--ink)] hover:bg-[var(--surface-subtle)] absolute right-1.5 top-1/2 -translate-y-1/2 cursor-pointer"
              >
                <X className="w-4 h-4" aria-hidden="true" />
              </button>
            )}

            {(showSuggestions || showRecents) && (
              <div
                id="city-search-listbox"
                role="listbox"
                aria-label={showSuggestions ? 'Matching cities' : 'Recent searches'}
                className="absolute z-40 left-0 right-0 mt-1.5 rounded-lg border border-[var(--border)] bg-[var(--surface)] shadow-[var(--shadow-elevated)] overflow-hidden"
              >
                {showSuggestions ? (
                  <ul className="divide-y divide-[var(--border)] max-h-64 overflow-y-auto">
                    {suggestions.map((loc, idx) => (
                      <li key={loc.id}>
                        <button
                          type="button"
                          role="option"
                          aria-selected={activeIndex === idx}
                          onClick={() => {
                            setDropdownOpen(false);
                            onSelectLocation(loc);
                          }}
                          className={`w-full text-left px-3.5 py-2.5 flex items-center justify-between gap-2 text-sm transition-colors cursor-pointer ${
                            activeIndex === idx
                              ? 'bg-[var(--accent-soft)] text-[var(--accent)]'
                              : 'text-[var(--ink)] hover:bg-[var(--surface-subtle)]'
                          }`}
                        >
                          <span className="inline-flex items-center gap-2 min-w-0">
                            <MapPin
                              className="w-4 h-4 text-[var(--accent)] shrink-0"
                              aria-hidden="true"
                            />
                            <span className="font-semibold truncate">{loc.name}</span>
                          </span>
                          <span className="text-xs text-[var(--ink-muted)] truncate">
                            {[loc.admin1, loc.country].filter(Boolean).join(', ')}
                          </span>
                        </button>
                      </li>
                    ))}
                  </ul>
                ) : (
                  <div>
                    <div className="px-3.5 py-2 border-b border-[var(--border)] bg-[var(--surface-subtle)] flex items-center justify-between text-xs">
                      <span className="font-mono uppercase tracking-wider text-[var(--ink-muted)]">
                        Recent Searches
                      </span>
                      <button
                        type="button"
                        onClick={handleClearRecents}
                        className="font-semibold text-[var(--danger)] hover:underline cursor-pointer"
                      >
                        Clear all
                      </button>
                    </div>
                    <ul className="divide-y divide-[var(--border)]">
                      {recentSearches.map((item, idx) => (
                        <li key={item}>
                          <button
                            type="button"
                            role="option"
                            aria-selected={activeIndex === idx}
                            onClick={() => {
                              setDropdownOpen(false);
                              onCityChange(item);
                              onSearch(item);
                            }}
                            className={`w-full text-left px-3.5 py-2.5 flex items-center gap-2 text-sm transition-colors cursor-pointer ${
                              activeIndex === idx
                                ? 'bg-[var(--accent-soft)] text-[var(--accent)]'
                                : 'text-[var(--ink)] hover:bg-[var(--surface-subtle)]'
                            }`}
                          >
                            <Clock
                              className="w-3.5 h-3.5 text-[var(--ink-muted)] shrink-0"
                              aria-hidden="true"
                            />
                            <span className="truncate">{item}</span>
                          </button>
                        </li>
                      ))}
                    </ul>
                  </div>
                )}
              </div>
            )}
          </div>

          <button
            type="submit"
            disabled={isLoading || disabled}
            className="inline-flex items-center justify-center gap-2 min-w-[7rem] min-h-[2.75rem] px-4 py-2 rounded-lg bg-[var(--accent)] text-[var(--accent-ink)] text-sm font-semibold hover:bg-[var(--accent-hover)] disabled:opacity-70 transition-colors cursor-pointer active:scale-[0.98] shrink-0"
          >
            {isLoading ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin" aria-hidden="true" />
                <span>Searching</span>
              </>
            ) : (
              <span>Search</span>
            )}
          </button>
        </form>

        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={onGeolocation}
            disabled={isLoading || disabled}
            className="flex-1 sm:flex-none inline-flex items-center justify-center gap-2 min-w-[8.25rem] min-h-[2.75rem] px-3.5 py-2 rounded-lg border border-[var(--border)] bg-[var(--surface)] text-sm font-semibold text-[var(--ink)] hover:border-[var(--accent)] hover:text-[var(--accent)] disabled:opacity-60 transition-colors cursor-pointer active:scale-[0.98]"
          >
            <LocateFixed className="w-4 h-4" aria-hidden="true" />
            <span>My Location</span>
          </button>

          <div
            role="group"
            aria-label="Temperature unit"
            className="inline-flex rounded-lg border border-[var(--border)] bg-[var(--surface-subtle)] p-0.5 shrink-0"
          >
            <button
              type="button"
              onClick={() => onUnitChange('metric')}
              aria-pressed={unit === 'metric'}
              className={`min-w-[2.75rem] min-h-[2.375rem] px-2.5 rounded-md font-mono text-sm font-semibold transition-colors cursor-pointer ${
                unit === 'metric'
                  ? 'bg-[var(--surface)] text-[var(--accent)] shadow-xs'
                  : 'text-[var(--ink-muted)] hover:text-[var(--ink)]'
              }`}
            >
              °C
            </button>
            <button
              type="button"
              onClick={() => onUnitChange('imperial')}
              aria-pressed={unit === 'imperial'}
              className={`min-w-[2.75rem] min-h-[2.375rem] px-2.5 rounded-md font-mono text-sm font-semibold transition-colors cursor-pointer ${
                unit === 'imperial'
                  ? 'bg-[var(--surface)] text-[var(--accent)] shadow-xs'
                  : 'text-[var(--ink-muted)] hover:text-[var(--ink)]'
              }`}
            >
              °F
            </button>
          </div>
        </div>
      </div>

      {/* Reserved fixed height slot guarantees 0px vertical layout shift on input validation errors */}
      <div className="min-h-[1.5rem] flex items-center" aria-live="polite">
        {validationError && (
          <p
            role="alert"
            className="flex items-center gap-1.5 text-xs sm:text-sm font-medium text-[var(--danger)]"
          >
            <AlertCircle className="w-4 h-4 shrink-0" aria-hidden="true" />
            <span>{validationError}</span>
          </p>
        )}
      </div>
    </div>
  );
}
