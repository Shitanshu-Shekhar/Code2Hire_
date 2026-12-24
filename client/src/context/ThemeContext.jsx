import { createContext, useCallback, useContext, useEffect, useRef, useState } from 'react';

const ThemeContext = createContext(null);
const THEME_STORAGE_KEY = 'code2hire_theme';

function readStoredTheme() {
  try {
    return typeof window !== 'undefined' && window.localStorage.getItem(THEME_STORAGE_KEY) === 'dark'
      ? 'dark'
      : 'light';
  } catch {
    return 'light';
  }
}

function applyThemeToDocument(nextTheme) {
  if (typeof document === 'undefined') return;
  const root = document.documentElement;
  const isDark = nextTheme === 'dark';

  root.classList.toggle('dark', isDark);
  root.dataset.theme = nextTheme;
  root.style.colorScheme = nextTheme;

  const meta = document.getElementById('theme-color-meta');
  if (meta) {
    meta.setAttribute('content', isDark ? '#101112' : '#ffffff');
  }

  const favicon = document.getElementById('favicon-link');
  if (favicon) {
    favicon.setAttribute('href', isDark ? '/favicon-dark.svg' : '/favicon.svg');
  }
}

export function ThemeProvider({ children }) {
  const [theme, setThemeState] = useState(readStoredTheme);
  const transitionTimerRef = useRef(null);

  useEffect(() => {
    applyThemeToDocument(theme);
    try {
      window.localStorage.setItem(THEME_STORAGE_KEY, theme);
    } catch {
      // ignore storage errors in private mode
    }
  }, [theme]);

  useEffect(() => {
    return () => {
      if (transitionTimerRef.current) {
        clearTimeout(transitionTimerRef.current);
      }
    };
  }, []);

  const triggerSmoothTransition = useCallback(() => {
    if (typeof document === 'undefined') return;
    const root = document.documentElement;
    root.classList.add('theme-transition');
    if (transitionTimerRef.current) {
      clearTimeout(transitionTimerRef.current);
    }
    transitionTimerRef.current = setTimeout(() => {
      root.classList.remove('theme-transition');
    }, 280);
  }, []);

  const setTheme = useCallback(
    (next) => {
      triggerSmoothTransition();
      setThemeState((prev) => {
        const resolved = typeof next === 'function' ? next(prev) : next;
        return resolved === 'dark' ? 'dark' : 'light';
      });
    },
    [triggerSmoothTransition]
  );

  const toggleTheme = useCallback(() => {
    triggerSmoothTransition();
    setThemeState((prev) => (prev === 'dark' ? 'light' : 'dark'));
  }, [triggerSmoothTransition]);

  return (
    <ThemeContext.Provider value={{ theme, isDark: theme === 'dark', setTheme, toggleTheme }}>
      {children}
    </ThemeContext.Provider>
  );
}

export function useTheme() {
  const context = useContext(ThemeContext);
  if (!context) {
    throw new Error('useTheme must be used within a ThemeProvider');
  }
  return context;
}
