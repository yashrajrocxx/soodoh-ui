import React from 'react';
import { cn } from '../../utils';
import { SoodohLogo } from '../SoodohIcons';
import type { SiteNavLink } from './SiteNavbar';
import { SpectrumDivider } from './SpectrumDivider';

export interface SiteFooterProps {
  brand?: React.ReactNode;
  tagline?: string;
  links: SiteNavLink[];
  onNavigate?: (href: string) => void;
  showSpectrumBottom?: boolean;
  className?: string;
}

/**
 * Editorial footer bar with brand lockup, horizontal route links, and bottom spectrum accent bar.
 */
export function SiteFooter({
  brand,
  tagline = 'Warm Sovereign AI System · Soodoh ©2026',
  links,
  onNavigate,
  showSpectrumBottom = true,
  className,
}: SiteFooterProps) {
  return (
    <footer
      className={cn(
        'border-t border-[var(--border-default)] bg-[var(--bg-sidebar)]',
        className
      )}
    >
      <div className="mx-auto max-w-[1200px] px-4 sm:px-6 lg:px-8 py-8 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          {brand ?? <SoodohLogo size="sm" />}
          <span className="text-xs text-[var(--text-muted)]">{tagline}</span>
        </div>

        <div className="flex flex-wrap items-center gap-4 text-xs font-medium text-[var(--text-subtle)]">
          {links.map((item) => (
            <a
              key={item.id}
              href={item.href}
              onClick={(e) => {
                if (!onNavigate) return;
                e.preventDefault();
                onNavigate(item.href);
              }}
              className="hover:text-[var(--text-default)] transition-colors"
            >
              {item.label}
            </a>
          ))}
        </div>
      </div>
      {showSpectrumBottom && <SpectrumDivider height="lg" />}
    </footer>
  );
}
