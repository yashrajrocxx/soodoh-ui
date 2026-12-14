import React from 'react';
import { cn } from '../../utils';
import { SoodohColorBars } from '../SoodohIcons';
import { SpectrumDivider } from './SpectrumDivider';

export interface HeroSectionProps {
  /** Text rendered inside the top pill badge alongside SoodohColorBars. */
  eyebrow?: string;
  headline: React.ReactNode;
  subtitle?: React.ReactNode;
  /** Primary & secondary CTA controls. */
  actions?: React.ReactNode;
  /** Optional right-column interactive preview or visual slot. */
  media?: React.ReactNode;
  /** Render a 5-band SpectrumDivider along the bottom border. */
  showSpectrumBottom?: boolean;
  className?: string;
}

/**
 * Editorial split hero band with pill eyebrow, display headline, CTA cluster, and preview slot.
 */
export function HeroSection({
  eyebrow,
  headline,
  subtitle,
  actions,
  media,
  showSpectrumBottom = true,
  className,
}: HeroSectionProps) {
  return (
    <section
      className={cn('relative overflow-hidden border-b border-[var(--border-default)]', className)}
    >
      <div className="mx-auto max-w-[1200px] px-4 sm:px-6 lg:px-8 pt-12 pb-16 sm:pt-20 sm:pb-24">
        <div
          className={cn(
            'grid grid-cols-1 gap-10 lg:gap-12 items-center',
            media ? 'lg:grid-cols-12' : ''
          )}
        >
          <div className={cn('min-w-0 space-y-6', media ? 'lg:col-span-6' : 'max-w-3xl')}>
            {eyebrow && (
              <div className="inline-flex max-w-full items-center gap-2 rounded-full border border-[var(--border-default)] bg-[var(--bg-default)] px-3 py-1 text-[11px] sm:text-xs font-medium text-[var(--text-subtle)]">
                <SoodohColorBars compact />
                <span className="truncate">{eyebrow}</span>
              </div>
            )}

            <h1 className="text-[32px] sm:text-[42px] lg:text-[46px] leading-[1.08] font-normal tracking-[-0.025em] text-[var(--text-default)] text-balance">
              {headline}
            </h1>

            {subtitle && (
              <p className="max-w-xl text-[16px] sm:text-[17px] leading-[1.6] text-[var(--text-subtle)]">
                {subtitle}
              </p>
            )}

            {actions && <div className="flex flex-wrap items-center gap-3 pt-1">{actions}</div>}
          </div>

          {media && <div className="lg:col-span-6 min-w-0">{media}</div>}
        </div>
      </div>

      {showSpectrumBottom && <SpectrumDivider height="sm" />}
    </section>
  );
}
