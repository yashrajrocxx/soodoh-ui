import React from 'react';
import { cn } from '../../utils';
import { Badge } from '../ui/Badge';

export interface PillarShowcaseProps {
  eyebrow?: string;
  headline: React.ReactNode;
  description?: React.ReactNode;
  /** Optional control/toggle card pinned below the sticky summary copy. */
  asideFooter?: React.ReactNode;
  /** Stacked feature cards and interactive demos rendered in the right 7-col column. */
  children: React.ReactNode;
  className?: string;
}

/**
 * Sticky 5/7 asymmetric split section matching the Soodoh homepage product architecture band.
 */
export function PillarShowcase({
  eyebrow,
  headline,
  description,
  asideFooter,
  children,
  className,
}: PillarShowcaseProps) {
  return (
    <section className={cn('mx-auto max-w-[1200px] px-4 sm:px-6 lg:px-8 py-14 sm:py-20', className)}>
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
        <div className="lg:col-span-5 lg:sticky lg:top-20 space-y-4">
          {eyebrow && <Badge variant="orange">{eyebrow}</Badge>}
          <h2 className="text-[28px] sm:text-[36px] leading-[1.15] font-normal tracking-[-0.02em] text-[var(--text-default)]">
            {headline}
          </h2>
          {description && (
            <p className="text-[15px] leading-[1.6] text-[var(--text-subtle)]">{description}</p>
          )}
          {asideFooter && <div className="pt-2">{asideFooter}</div>}
        </div>

        <div className="lg:col-span-7 space-y-4 min-w-0">{children}</div>
      </div>
    </section>
  );
}
