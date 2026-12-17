const STORAGE_KEY = 'color-scheme';

function getSystemScheme(): 'light' | 'dark' {
  if (typeof window === 'undefined') return 'light';
  return window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
}

export function getStoredColorScheme(): 'light' | 'dark' | null {
  if (typeof window === 'undefined') return null;
  try {
    const val = window.localStorage.getItem(STORAGE_KEY);
    return val === 'light' || val === 'dark' ? val : null;
  } catch {
    return null;
  }
}

export function getResolvedColorScheme(): 'light' | 'dark' {
  if (typeof document === 'undefined') return 'light';
  const meta = document.querySelector<HTMLMetaElement>('meta[name="color-scheme"]');
  const content = meta?.content;
  if (content === 'dark' || content === 'light') {
    return content;
  }
  return getStoredColorScheme() ?? getSystemScheme();
}

export function applyColorSchemeContent(content: 'light dark' | 'light' | 'dark'): void {
  if (typeof document === 'undefined') return;
  const meta = document.querySelector<HTMLMetaElement>('meta[name="color-scheme"]');
  if (meta) {
    meta.content = content;
  }
}

export function toggleColorScheme(): 'light' | 'dark' {
  const current = getResolvedColorScheme();
  const target: 'light' | 'dark' = current === 'dark' ? 'light' : 'dark';
  const system = getSystemScheme();

  try {
    if (target !== system) {
      window.localStorage.setItem(STORAGE_KEY, target);
      applyColorSchemeContent(target);
    } else {
      window.localStorage.removeItem(STORAGE_KEY);
      applyColorSchemeContent('light dark');
    }
  } catch {
    applyColorSchemeContent(target);
  }

  return target;
}

export function subscribeColorScheme(callback: () => void): () => void {
  if (typeof window === 'undefined' || typeof document === 'undefined') {
    return () => {};
  }

  const meta = document.querySelector('meta[name="color-scheme"]');
  const observer = new MutationObserver(callback);
  if (meta) {
    observer.observe(meta, { attributes: true, attributeFilter: ['content'] });
  }

  const mediaQuery = window.matchMedia('(prefers-color-scheme: dark)');
  mediaQuery.addEventListener('change', callback);
  window.addEventListener('storage', callback);

  return () => {
    observer.disconnect();
    mediaQuery.removeEventListener('change', callback);
    window.removeEventListener('storage', callback);
  };
}
