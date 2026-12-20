import React, { useCallback, useEffect, useRef, useState } from 'react';
import { MotionConfig } from 'motion/react';
import type { ThemePreference } from '../lib/index';
import { ChatShowcasePage } from './ChatShowcasePage';
import { ComponentsPage } from './ComponentsPage';
import { DesignPage } from './DesignPage';
import { DocsPage } from './DocsPage';
import { HomePage } from './HomePage';

type RouteId = 'home' | 'chat' | 'components' | 'design' | 'docs';

interface ParsedLocation {
  route: RouteId;
  chatTemp: boolean;
}

function parsePathname(pathname: string, search: string): ParsedLocation {
  const clean = pathname.replace(/\/+$/, '') || '/';
  const params = new URLSearchParams(search);
  const isTempQuery = params.get('temp') === '1' || params.get('temporary') === '1';

  if (clean === '/chat' || clean === '/work' || clean === '/code') {
    return { route: 'chat', chatTemp: isTempQuery };
  }
  if (clean === '/temporary' || clean === '/temp') {
    return { route: 'chat', chatTemp: true };
  }
  if (clean === '/components') {
    return { route: 'components', chatTemp: false };
  }
  if (clean === '/design' || clean === '/tokens' || clean === '/demo') {
    return { route: 'design', chatTemp: false };
  }
  if (clean === '/docs' || clean === '/doc' || clean === '/guide') {
    return { route: 'docs', chatTemp: false };
  }
  return { route: 'home', chatTemp: false };
}

export function App() {
  const [loc, setLoc] = useState<ParsedLocation>(() =>
    parsePathname(window.location.pathname, window.location.search)
  );
  const [theme, setTheme] = useState<ThemePreference>('light');
  const [pendingPrompt, setPendingPrompt] = useState<string | null>(null);

  const hasMountedThemeRef = useRef(false);
  const themeTransitionTimerRef = useRef<number | null>(null);

  useEffect(() => {
    const root = document.documentElement;
    const triggerUnifiedTransition = () => {
      if (!hasMountedThemeRef.current) return;
      if (themeTransitionTimerRef.current !== null) {
        window.clearTimeout(themeTransitionTimerRef.current);
      }
      root.classList.add('theme-transitioning');
      themeTransitionTimerRef.current = window.setTimeout(() => {
        root.classList.remove('theme-transitioning');
        themeTransitionTimerRef.current = null;
      }, 140);
    };

    const apply = (isDark: boolean) => {
      const currentlyDark = root.classList.contains('dark');
      if (hasMountedThemeRef.current && currentlyDark !== isDark) {
        triggerUnifiedTransition();
      }
      root.classList.toggle('dark', isDark);
      root.classList.toggle('light', !isDark);
      root.style.colorScheme = isDark ? 'dark' : 'light';
      hasMountedThemeRef.current = true;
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

  useEffect(() => {
    return () => {
      if (themeTransitionTimerRef.current !== null) {
        window.clearTimeout(themeTransitionTimerRef.current);
      }
      document.documentElement.classList.remove('theme-transitioning');
    };
  }, []);

  useEffect(() => {
    const onPopState = (e: PopStateEvent) => {
      const state = e.state as { soodohNav?: boolean } | null;
      if (state?.soodohNav) return;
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

  let page: React.ReactNode;
  if (loc.route === 'chat') {
    page = (
      <ChatShowcasePage
        initialTemporary={loc.chatTemp}
        initialPrompt={pendingPrompt}
        onConsumeInitialPrompt={() => setPendingPrompt(null)}
        theme={theme}
        onThemeChange={setTheme}
        onNavigate={(p) => navigate(p)}
      />
    );
  } else if (loc.route === 'components') {
    page = (
      <ComponentsPage
        theme={theme}
        onThemeChange={setTheme}
        onNavigate={(p) => navigate(p)}
      />
    );
  } else if (loc.route === 'design') {
    page = (
      <DesignPage
        theme={theme}
        onThemeChange={setTheme}
        onNavigate={(p) => navigate(p)}
      />
    );
  } else if (loc.route === 'docs') {
    page = (
      <DocsPage
        theme={theme}
        onThemeChange={setTheme}
        onNavigate={(p) => navigate(p)}
      />
    );
  } else {
    page = (
      <HomePage
        theme={theme}
        onThemeChange={setTheme}
        onNavigate={navigate}
      />
    );
  }

  return <MotionConfig reducedMotion="user">{page}</MotionConfig>;
}

export default App;
