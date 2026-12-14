import React, { useState } from 'react';
import { Menu, X } from 'lucide-react';
import { cn } from '../../utils';
import { SoodohLogo } from '../SoodohIcons';

export interface SiteNavLink {
  id: string;
  label: string;
  href: string;
}

export interface SiteNavbarProps {
  /** Brand element rendered at top-left; defaults to SoodohLogo. */
  brand?: React.ReactNode;
  brandHref?: string;
  links: SiteNavLink[];
  activeId?: string;
  onNavigate?: (href: string) => void;
  /** Desktop/shared right-hand actions slot (e.g., theme button, CTA). */
  actions?: React.ReactNode;
  /** Optional mobile drawer extra footer actions below link list. */
  mobileActions?: React.ReactNode;
  className?: string;
}

/**
 * Responsive sticky editorial header navigation with built-in mobile drawer sheet.
 */
export function SiteNavbar({
  brand,
  brandHref = '/',
  links,
  activeId,
  onNavigate,
  actions,
  mobileActions,
  className,
}: SiteNavbarProps) {
  const [mobileOpen, setMobileOpen] = useState(false);

  const handleLinkClick = (e: React.MouseEvent, href: string) => {
    if (!onNavigate) return;
    e.preventDefault();
    setMobileOpen(false);
    onNavigate(href);
  };

  return (
    <header
      className={cn(
        'sticky top-0 z-40 border-b border-[var(--border-default)] bg-[var(--bg-subtle)]/90 backdrop-blur-md',
        className
      )}
    >
      <div className="mx-auto flex h-14 max-w-[1200px] items-center justify-between gap-4 px-4 sm:px-6 lg:px-8">
        <a
          href={brandHref}
          onClick={(e) => handleLinkClick(e, brandHref)}
          className="flex shrink-0 items-center gap-2 focus-visible:outline-none"
        >
          {brand ?? <SoodohLogo size="md" />}
        </a>

        <nav aria-label="Primary navigation" className="hidden md:flex items-center gap-1">
          {links.map((item) => {
            const active = activeId === item.id;
            return (
              <a
                key={item.id}
                href={item.href}
                onClick={(e) => handleLinkClick(e, item.href)}
                aria-current={active ? 'page' : undefined}
                className={cn(
                  'inline-flex h-8 items-center rounded-md px-3 text-[13.5px] font-medium transition-colors whitespace-nowrap',
                  active
                    ? 'bg-[var(--state-soft)] text-[var(--text-default)]'
                    : 'text-[var(--text-subtle)] hover:bg-[var(--state-ghost-hover)] hover:text-[var(--text-default)]'
                )}
              >
                {item.label}
              </a>
            );
          })}
        </nav>

        <div className="flex items-center gap-2">
          {actions}
          <button
            type="button"
            aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
            aria-expanded={mobileOpen}
            onClick={() => setMobileOpen((v) => !v)}
            className="flex md:hidden size-8 items-center justify-center rounded-md text-[var(--text-default)] hover:bg-[var(--state-ghost-hover)] cursor-pointer"
          >
            {mobileOpen ? <X className="size-4.5" /> : <Menu className="size-4.5" />}
          </button>
        </div>
      </div>

      {mobileOpen && (
        <div className="animate-soodoh-fade border-t border-[var(--border-default)] bg-[var(--bg-card)] px-4 py-3 md:hidden">
          <nav className="flex flex-col gap-1">
            {links.map((item) => {
              const active = activeId === item.id;
              return (
                <a
                  key={item.id}
                  href={item.href}
                  onClick={(e) => handleLinkClick(e, item.href)}
                  className={cn(
                    'flex h-9 items-center justify-between rounded-lg px-3 text-sm font-medium',
                    active
                      ? 'bg-[var(--state-soft)] text-[var(--text-default)]'
                      : 'text-[var(--text-subtle)] hover:bg-[var(--state-ghost-hover)]'
                  )}
                >
                  <span>{item.label}</span>
                  <span className="font-mono text-xs text-[var(--text-muted)]">{item.href}</span>
                </a>
              );
            })}
            {mobileActions && (
              <div className="mt-2 pt-2 border-t border-[var(--border-default)] flex gap-2">
                {mobileActions}
              </div>
            )}
          </nav>
        </div>
      )}
    </header>
  );
}
