export const MAX_RECENT_SEARCHES = 5;
const STORAGE_KEY = 'weatherbericht:recentSearches';
const LEGACY_STORAGE_KEY = 'recentSearches';

export function loadRecentSearches(): string[] {
  if (typeof window === 'undefined') return [];
  try {
    const raw =
      window.localStorage.getItem(STORAGE_KEY) ??
      window.localStorage.getItem(LEGACY_STORAGE_KEY);
    if (!raw) return [];
    const parsed: unknown = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed
      .filter((item): item is string => typeof item === 'string' && item.trim().length > 0)
      .slice(0, MAX_RECENT_SEARCHES);
  } catch {
    return [];
  }
}

export function addToRecentSearches(
  cityName: string,
  maxItems: number = MAX_RECENT_SEARCHES
): string[] {
  const cleaned = cityName.trim();
  const current = loadRecentSearches();
  if (typeof window === 'undefined' || !cleaned) {
    return current;
  }

  const next = [
    cleaned,
    ...current.filter((item) => item.toLowerCase() !== cleaned.toLowerCase()),
  ].slice(0, maxItems);

  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
  } catch {
    // Ignore quota or storage restriction errors.
  }

  return next;
}

export function clearRecentSearches(): string[] {
  if (typeof window === 'undefined') return [];
  try {
    window.localStorage.removeItem(STORAGE_KEY);
    window.localStorage.removeItem(LEGACY_STORAGE_KEY);
  } catch {
    // Ignore storage errors.
  }
  return [];
}
