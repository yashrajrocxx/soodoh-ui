import React from 'react';
import { Moon, Sun } from 'lucide-react';
import {
  Button,
  SiteNavbar,
  TemporaryChatIcon,
  type SiteNavLink,
  type ThemePreference,
} from '../lib/index';

export type DemoRoute = 'home' | 'chat' | 'components' | 'design';

interface DemoHeaderProps {
  currentRoute: DemoRoute;
  onNavigate: (path: string) => void;
  theme: ThemePreference;
  onToggleTheme: () => void;
}

const NAV_LINKS: SiteNavLink[] = [
  { id: 'home', label: 'Home', href: '/' },
  { id: 'chat', label: 'Chat', href: '/chat' },
  { id: 'components', label: 'Components', href: '/components' },
  { id: 'design', label: 'Design System', href: '/design' },
];

export function DemoHeader({
  currentRoute,
  onNavigate,
  theme,
  onToggleTheme,
}: DemoHeaderProps) {
  const isDark = theme === 'dark';

  return (
    <SiteNavbar
      links={NAV_LINKS}
      activeId={currentRoute}
      onNavigate={onNavigate}
      actions={
        <>
          <button
            type="button"
            aria-label={isDark ? 'Switch to light theme' : 'Switch to dark theme'}
            title={isDark ? 'Light theme' : 'Dark theme'}
            onClick={onToggleTheme}
            className="flex size-8 items-center justify-center rounded-md text-[var(--text-subtle)] transition-colors hover:bg-[var(--state-ghost-hover)] hover:text-[var(--text-default)] cursor-pointer"
          >
            {isDark ? <Sun className="size-4" /> : <Moon className="size-4" />}
          </button>

          <a
            href="/temporary"
            onClick={(e) => {
              e.preventDefault();
              onNavigate('/temporary');
            }}
            title="Start a temporary chat session"
            className="hidden sm:inline-flex h-8 items-center gap-1.5 rounded-md border border-[var(--border-default)] bg-[var(--bg-default)] px-2.5 text-xs font-medium text-[var(--text-default)] transition-colors hover:border-[var(--border-darker)] hover:bg-[var(--state-ghost-hover)]"
          >
            <TemporaryChatIcon className="size-3.5 text-[#fa500f]" />
            <span>Temporary chat</span>
          </a>

          <Button
            size="sm"
            variant="primary"
            className="hidden sm:inline-flex"
            onClick={() => onNavigate('/chat')}
          >
            Open Soodoh
          </Button>
        </>
      }
      mobileActions={
        <>
          <a
            href="/temporary"
            onClick={(e) => {
              e.preventDefault();
              onNavigate('/temporary');
            }}
            className="flex h-9 flex-1 items-center justify-center gap-1.5 rounded-lg border border-[var(--border-default)] bg-[var(--bg-default)] text-xs font-medium text-[var(--text-default)]"
          >
            <TemporaryChatIcon className="size-3.5 text-[#fa500f]" />
            <span>Temporary Chat</span>
          </a>
          <Button size="sm" variant="primary" className="h-9 flex-1" onClick={() => onNavigate('/chat')}>
            Open Soodoh
          </Button>
        </>
      }
    />
  );
}
