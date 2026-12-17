import { useSyncExternalStore } from 'react';
import { Moon, Sun } from 'lucide-react';
import {
  getResolvedColorScheme,
  subscribeColorScheme,
  toggleColorScheme,
} from '../utils/themeUtils';

export function ThemeMode() {
  const scheme = useSyncExternalStore(
    subscribeColorScheme,
    getResolvedColorScheme,
    () => 'light' as const
  );

  const isDark = scheme === 'dark';

  return (
    <button
      type="button"
      onClick={toggleColorScheme}
      aria-label={isDark ? 'Switch to light theme' : 'Switch to dark theme'}
      title={isDark ? 'Light theme' : 'Dark theme'}
      className="inline-flex items-center justify-center w-10 h-10 rounded-lg border border-[var(--border)] bg-[var(--surface)] text-[var(--ink-muted)] hover:text-[var(--ink)] hover:bg-[var(--surface-subtle)] transition-colors cursor-pointer active:scale-[0.96]"
    >
      {isDark ? (
        <Sun className="w-4 h-4 text-[var(--signal)]" aria-hidden="true" />
      ) : (
        <Moon className="w-4 h-4" aria-hidden="true" />
      )}
    </button>
  );
}
