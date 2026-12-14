import React, { useCallback, useEffect, useState } from 'react';
import type { SurfaceMode, ThemePreference } from '../lib/index';
import { ChatShowcasePage } from './ChatShowcasePage';
import { ComponentsPage } from './ComponentsPage';
import { DesignPage } from './DesignPage';
import { HomePage } from './HomePage';

type RouteId = 'home' | 'chat' | 'components' | 'design';

interface ParsedLocation {
  route: RouteId;
  chatSurface: SurfaceMode;
  chatTemp: boolean;
}

function parsePathname(pathname: string, search: string): ParsedLocation {
  const clean = pathname.replace(/\/+$/, '') || '/';
  const params = new URLSearchParams(search);
  const isTempQuery = params.get('temp') === '1' || params.get('temporary') === '1';

  if (clean === '/chat' || clean === '/work') {
    return { route: 'chat', chatSurface: 'work', chatTemp: isTempQuery };
  }
  if (clean === '/temporary' || clean === '/temp') {
    return { route: 'chat', chatSurface: 'work', chatTemp: true };
  }
  if (clean === '/code') {
    return { route: 'chat', chatSurface: 'code', chatTemp: false };
  }
  if (clean === '/components') {
    return { route: 'components', chatSurface: 'work', chatTemp: false };
  }
  if (clean === '/design' || clean === '/tokens' || clean === '/demo') {
    return { route: 'design', chatSurface: 'work', chatTemp: false };
  }
  return { route: 'home', chatSurface: 'work', chatTemp: false };
}

export function App() {
  const [loc, setLoc] = useState<ParsedLocation>(() =>
    parsePathname(window.location.pathname, window.location.search)
  );
  const [theme, setTheme] = useState<ThemePreference>('light');
  const [pendingPrompt, setPendingPrompt] = useState<string | null>(null);

  // Synchronize documentElement .light / .dark classes and color-scheme
  useEffect(() => {
    const root = document.documentElement;
    const apply = (isDark: boolean) => {
      root.classList.toggle('dark', isDark);
      root.classList.toggle('light', !isDark);
      root.style.colorScheme = isDark ? 'dark' : 'light';
    };

    if (theme === 'system') {
      const mql = window.matchMedia('(prefers-color-scheme: dark)');
      apply(mql.matches);
      const handler = (e: MediaQueryListEvent) => apply(e.matches);
      mql.addEventListener('change', handler);
      return () => mql.removeEventListener('change', handler);
    }

    apply(theme === 'dark');
    return undefined;
  }, [theme]);

  // Listen to browser back/forward history events
  useEffect(() => {
    const onPopState = () => {
      setLoc(parsePathname(window.location.pathname, window.location.search));
    };
    window.addEventListener('popstate', onPopState);
    return () => window.removeEventListener('popstate', onPopState);
  }, []);

  const navigate = useCallback((targetPath: string, initialPrompt?: string) => {
    const url = new URL(targetPath, window.location.origin);
    window.history.pushState({}, '', `${url.pathname}${url.search}`);
    setLoc(parsePathname(url.pathname, url.search));
    if (initialPrompt) {
      setPendingPrompt(initialPrompt);
    }
    window.scrollTo({ top: 0 });
  }, []);

  if (loc.route === 'chat') {
    return (
      <ChatShowcasePage
        initialSurface={loc.chatSurface}
        initialTemporary={loc.chatTemp}
        initialPrompt={pendingPrompt}
        onConsumeInitialPrompt={() => setPendingPrompt(null)}
        theme={theme}
        onThemeChange={setTheme}
        onNavigate={(p) => navigate(p)}
      />
    );
  }

  if (loc.route === 'components') {
    return (
      <ComponentsPage
        theme={theme}
        onThemeChange={setTheme}
        onNavigate={(p) => navigate(p)}
      />
    );
  }

  if (loc.route === 'design') {
    return (
      <DesignPage
        theme={theme}
        onThemeChange={setTheme}
        onNavigate={(p) => navigate(p)}
      />
    );
  }

  return (
    <HomePage
      theme={theme}
      onThemeChange={setTheme}
      onNavigate={navigate}
    />
  );
}

export default App;
