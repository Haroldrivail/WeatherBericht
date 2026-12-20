import { useSyncExternalStore } from 'react';
import { Moon, Sun } from 'lucide-react';
import {
  getResolvedColorScheme,
  subscribeColorScheme,
  toggleColorScheme,
} from '../utils/themeUtils';

interface ThemeModeProps {
  variant?: 'standard' | 'glass';
}

export function ThemeMode({ variant = 'standard' }: ThemeModeProps) {
  const scheme = useSyncExternalStore(
    subscribeColorScheme,
    getResolvedColorScheme,
    () => 'light' as const
  );

  const isDark = scheme === 'dark';

  const classes =
    variant === 'glass'
      ? 'glass-panel inline-flex items-center justify-center w-10 h-10 rounded-full text-[var(--canvas-ink)] hover:bg-[var(--glass-active)] transition-colors cursor-pointer active:scale-[0.96] shrink-0'
      : 'inline-flex items-center justify-center w-10 h-10 rounded-full border border-[var(--border)] bg-[var(--surface)] text-[var(--ink-muted)] hover:text-[var(--ink)] hover:bg-[var(--surface-subtle)] transition-colors cursor-pointer active:scale-[0.96] shrink-0';

  return (
    <button
      type="button"
      onClick={toggleColorScheme}
      aria-label={isDark ? 'Switch to light theme' : 'Switch to dark theme'}
      title={isDark ? 'Light theme' : 'Dark theme'}
      className={classes}
    >
      {isDark ? (
        <Sun className="w-4 h-4 text-[var(--signal)]" aria-hidden="true" />
      ) : (
        <Moon className="w-4 h-4" aria-hidden="true" />
      )}
    </button>
  );
}
