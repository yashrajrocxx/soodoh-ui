import React, { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import {
  APPLE_SNAPPY_SPRING,
  CHECK_POP_MOTION,
  DropdownMenu,
  DropdownMenuDivider,
  DropdownMenuItem,
  PixelIcons,
  SoodohLogo,
  SoodohMark,
  TactileButton,
  TemporaryChatIcon,
  type ThemePreference,
} from '../lib/index';

export type DemoRoute = 'home' | 'chat' | 'components' | 'design' | 'docs';

interface DemoHeaderProps {
  currentRoute: DemoRoute;
  onNavigate: (path: string) => void;
  theme: ThemePreference;
  onToggleTheme: () => void;
}

const NAV_LINKS: { id: DemoRoute; label: string; href: string }[] = [
  { id: 'home', label: 'Home', href: '/' },
  { id: 'chat', label: 'Chat', href: '/chat' },
  { id: 'components', label: 'Components', href: '/components' },
  { id: 'design', label: 'Design', href: '/design' },
  { id: 'docs', label: 'Docs', href: '/docs' },
];

export function DemoHeader({
  currentRoute,
  onNavigate,
  theme,
  onToggleTheme,
}: DemoHeaderProps) {
  const [mobileOpen, setMobileOpen] = useState(false);
  const mobileMenuRef = useRef<HTMLDivElement>(null);
  const isDark = theme === 'dark';

  useEffect(() => {
    if (!mobileOpen) return undefined;
    const onPointerDown = (e: PointerEvent) => {
      if (mobileMenuRef.current && !mobileMenuRef.current.contains(e.target as Node)) {
        setMobileOpen(false);
      }
    };
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setMobileOpen(false);
    };
    document.addEventListener('pointerdown', onPointerDown);
    document.addEventListener('keydown', onKeyDown);
    return () => {
      document.removeEventListener('pointerdown', onPointerDown);
      document.removeEventListener('keydown', onKeyDown);
    };
  }, [mobileOpen]);

  return (
    <header className="sticky top-0 z-40 w-full border-b border-[var(--border-default)] bg-[var(--bg-sidebar)]/92 backdrop-blur-md">
      <div className="mx-auto flex h-[56px] max-w-[1160px] items-center justify-between gap-4 px-4 sm:px-6">
        <div className="flex min-w-0 items-center gap-6">
          <a
            href="/"
            onClick={(e) => {
              e.preventDefault();
              onNavigate('/');
            }}
            className="apple-press shrink-0 rounded-[6px] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--border-darker)]"
          >
            <SoodohLogo size="md" />
          </a>

          <nav aria-label="Primary" className="hidden md:flex items-center gap-0.5 rounded-[10px] p-0.5">
            {NAV_LINKS.map((link) => {
              const active = link.id === currentRoute;
              return (
                <button
                  key={link.id}
                  type="button"
                  onClick={() => onNavigate(link.href)}
                  className={`relative flex h-8 items-center rounded-[8px] px-3 text-[13.5px] font-medium transition-colors duration-100 cursor-pointer ${
                    active
                      ? 'text-[var(--text-default)]'
                      : 'text-[var(--text-subtle)] hover:text-[var(--text-default)]'
                  }`}
                >
                  {active && (
                    <motion.span
                      layoutId="soodoh-header-nav-pill"
                      transition={APPLE_SNAPPY_SPRING}
                      className="absolute inset-0 -z-10 rounded-[8px] bg-[var(--state-soft)] soodoh-segmented-active"
                      aria-hidden="true"
                    />
                  )}
                  <span>{link.label}</span>
                </button>
              );
            })}
          </nav>
        </div>

        <div className="flex shrink-0 items-center gap-1.5">
          <TactileButton
            variant="ghost"
            size="icon"
            aria-label={isDark ? 'Switch to light theme' : 'Switch to dark theme'}
            title={isDark ? 'Light theme' : 'Dark theme'}
            onClick={onToggleTheme}
          >
            <AnimatePresence initial={false} mode="popLayout">
              {isDark ? (
                <motion.span key="theme-sun" {...CHECK_POP_MOTION} className="inline-flex">
                  <PixelIcons.Sun className="size-4" />
                </motion.span>
              ) : (
                <motion.span key="theme-moon" {...CHECK_POP_MOTION} className="inline-flex">
                  <PixelIcons.Moon className="size-4" />
                </motion.span>
              )}
            </AnimatePresence>
          </TactileButton>

          <TactileButton
            variant="soft"
            size="sm"
            className="hidden sm:inline-flex"
            onClick={() => onNavigate('/temporary')}
          >
            <TemporaryChatIcon className="size-3.5 text-[#fa500f]" />
            <span>Temporary</span>
          </TactileButton>

          <TactileButton
            variant="primary"
            size="sm"
            className="hidden sm:inline-flex"
            onClick={() => onNavigate('/chat')}
          >
            Open Soodoh
          </TactileButton>

          <div ref={mobileMenuRef} className="relative md:hidden">
            <TactileButton
              variant="soft"
              size="icon"
              aria-label="Toggle navigation menu"
              aria-expanded={mobileOpen}
              data-state={mobileOpen ? 'open' : 'closed'}
              data-popup-trigger="true"
              onClick={() => setMobileOpen((v) => !v)}
            >
              <AnimatePresence initial={false} mode="popLayout">
                {mobileOpen ? (
                  <motion.span key="nav-close" {...CHECK_POP_MOTION} className="inline-flex">
                    <PixelIcons.X className="size-4" />
                  </motion.span>
                ) : (
                  <motion.span key="nav-open" {...CHECK_POP_MOTION} className="inline-flex">
                    <PixelIcons.Menu className="size-4" />
                  </motion.span>
                )}
              </AnimatePresence>
            </TactileButton>

            <AnimatePresence>
              {mobileOpen && (
                <DropdownMenu
                  transformOrigin="top right"
                  className="absolute right-0 top-[calc(100%+8px)] w-[216px]"
                >
                  {NAV_LINKS.map((link) => (
                    <DropdownMenuItem
                      key={link.id}
                      active={link.id === currentRoute}
                      label={link.label}
                      trailing={
                        link.id === currentRoute ? (
                          <PixelIcons.Check className="size-3.5 text-[#fa500f]" />
                        ) : undefined
                      }
                      onClick={() => {
                        setMobileOpen(false);
                        onNavigate(link.href);
                      }}
                    />
                  ))}
                  <DropdownMenuDivider />
                  <DropdownMenuItem
                    icon={<TemporaryChatIcon className="size-4 text-[#fa500f]" />}
                    label="Temporary Chat"
                    onClick={() => {
                      setMobileOpen(false);
                      onNavigate('/temporary');
                    }}
                  />
                  <DropdownMenuItem
                    icon={<SoodohMark className="w-[12px] h-[15px] text-[#fa500f]" />}
                    label="Open Soodoh"
                    onClick={() => {
                      setMobileOpen(false);
                      onNavigate('/chat');
                    }}
                  />
                </DropdownMenu>
              )}
            </AnimatePresence>
          </div>
        </div>
      </div>
    </header>
  );
}
