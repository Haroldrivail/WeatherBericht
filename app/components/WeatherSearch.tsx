import { useEffect, useRef, useState } from 'react';
import {
  AlertCircle,
  ArrowRight,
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
    if (trimmed.length < 2 || !dropdownOpen || disabled) {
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
  }, [city, dropdownOpen, disabled]);

  useEffect(() => {
    function handleOutsideClick(event: MouseEvent) {
      if (containerRef.current && !containerRef.current.contains(event.target as Node)) {
        setDropdownOpen(false);
      }
    }
    document.addEventListener('mousedown', handleOutsideClick);
    return () => document.removeEventListener('mousedown', handleOutsideClick);
  }, []);

  const showSuggestions =
    !disabled && dropdownOpen && suggestions.length > 0 && city.trim().length >= 2;
  const showRecents =
    !disabled &&
    dropdownOpen &&
    !showSuggestions &&
    recentSearches.length > 0 &&
    city.trim().length < 2;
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
    <div className="relative flex-1 min-w-0" ref={containerRef}>
      <form
        role="search"
        aria-label="Search city weather"
        onSubmit={handleSubmit}
        noValidate
        className="glass-panel flex items-center gap-1 rounded-full pl-3.5 pr-1.5 min-h-[2.75rem] transition-shadow focus-within:ring-2 focus-within:ring-[var(--curve-stroke)] focus-within:ring-offset-1 focus-within:ring-offset-transparent"
      >
        <label htmlFor="weather-city-input" className="sr-only">
          City name
        </label>
        <Search
          className="w-4 h-4 text-[var(--canvas-muted)] shrink-0 pointer-events-none"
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
          placeholder="Search city…"
          className="w-full min-w-0 bg-transparent px-2 py-2 text-sm sm:text-[0.9375rem] text-[var(--canvas-ink)] placeholder:text-[var(--canvas-muted)] focus:outline-none disabled:opacity-70"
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
            title="Clear"
            className="inline-flex items-center justify-center w-8 h-8 rounded-full text-[var(--canvas-muted)] hover:text-[var(--canvas-ink)] hover:bg-[var(--glass-active)] transition-colors cursor-pointer shrink-0"
          >
            <X className="w-3.5 h-3.5" aria-hidden="true" />
          </button>
        )}

        <button
          type="button"
          onClick={onGeolocation}
          disabled={isLoading || disabled}
          aria-label="Use my location"
          title="Use my location"
          className="inline-flex items-center justify-center w-8 h-8 rounded-full text-[var(--canvas-muted)] hover:text-[var(--canvas-ink)] hover:bg-[var(--glass-active)] disabled:opacity-50 transition-colors cursor-pointer shrink-0"
        >
          <LocateFixed className="w-4 h-4" aria-hidden="true" />
        </button>

        <button
          type="submit"
          disabled={isLoading || disabled}
          aria-label="Search weather"
          title="Search"
          className="inline-flex items-center justify-center w-8 h-8 rounded-full bg-[var(--curve-stroke)] text-[var(--canvas-accent-ink)] hover:opacity-90 disabled:opacity-60 transition-opacity cursor-pointer shrink-0 active:scale-[0.95]"
        >
          {isLoading ? (
            <Loader2 className="w-3.5 h-3.5 animate-spin" aria-hidden="true" />
          ) : (
            <ArrowRight className="w-4 h-4" aria-hidden="true" />
          )}
        </button>
      </form>

      {(showSuggestions || showRecents) && (
        <div
          id="city-search-listbox"
          role="listbox"
          aria-label={showSuggestions ? 'Matching cities' : 'Recent searches'}
          className="glass-popover absolute z-40 left-0 right-0 mt-2 rounded-lg overflow-hidden"
        >
          {showSuggestions ? (
            <ul className="divide-y divide-[var(--glass-hairline)] max-h-64 overflow-y-auto">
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
                    className={`w-full text-left px-4 py-2.5 flex items-center justify-between gap-2 text-sm transition-colors cursor-pointer ${
                      activeIndex === idx
                        ? 'bg-[var(--glass-active)] text-[var(--curve-stroke)]'
                        : 'text-[var(--canvas-ink)] hover:bg-[var(--glass-active)]'
                    }`}
                  >
                    <span className="inline-flex items-center gap-2 min-w-0">
                      <MapPin
                        className="w-4 h-4 text-[var(--curve-stroke)] shrink-0"
                        aria-hidden="true"
                      />
                      <span className="font-semibold truncate">{loc.name}</span>
                    </span>
                    <span className="text-xs text-[var(--canvas-muted)] truncate">
                      {[loc.admin1, loc.country].filter(Boolean).join(', ')}
                    </span>
                  </button>
                </li>
              ))}
            </ul>
          ) : (
            <div>
              <div className="px-4 py-2 border-b border-[var(--glass-hairline)] flex items-center justify-between text-xs">
                <span className="font-semibold text-[var(--canvas-muted)]">
                  Recent searches
                </span>
                <button
                  type="button"
                  onClick={handleClearRecents}
                  className="font-semibold text-[var(--canvas-danger)] hover:underline cursor-pointer"
                >
                  Clear all
                </button>
              </div>
              <ul className="divide-y divide-[var(--glass-hairline)]">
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
                      className={`w-full text-left px-4 py-2.5 flex items-center gap-2 text-sm transition-colors cursor-pointer ${
                        activeIndex === idx
                          ? 'bg-[var(--glass-active)] text-[var(--curve-stroke)]'
                          : 'text-[var(--canvas-ink)] hover:bg-[var(--glass-active)]'
                      }`}
                    >
                      <Clock
                        className="w-3.5 h-3.5 text-[var(--canvas-muted)] shrink-0"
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

      {validationError && (
        <p
          role="alert"
          className="absolute left-3 top-full mt-1.5 flex items-center gap-1.5 text-xs font-medium text-[var(--canvas-danger)] bg-[var(--danger-soft)] px-2.5 py-1 rounded-full border border-[var(--canvas-danger)]/30 z-30"
        >
          <AlertCircle className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
          <span>{validationError}</span>
        </p>
      )}
    </div>
  );
}
