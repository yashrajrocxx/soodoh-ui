import React from 'react';
import { cn } from '../../utils';

export type BadgeVariant = 'neutral' | 'blue' | 'orange' | 'green' | 'warning';

export interface BadgeProps {
  variant?: BadgeVariant;
  dot?: boolean;
  children: React.ReactNode;
  className?: string;
}

const BADGE_CLASSES: Record<BadgeVariant, string> = {
  neutral: 'bg-[var(--state-soft)] text-[var(--text-subtle)]',
  blue: 'bg-[var(--bg-badge-blue)] text-[var(--text-badge-blue)]',
  orange: 'bg-[#fa500f]/12 text-[#fa500f]',
  green: 'bg-[#22c55e]/12 text-[#16a34a] dark:text-[#4ade80]',
  warning: 'bg-[#f59e0b]/15 text-[#d97706] dark:text-[#fbbf24]',
};

/**
 * Restrained status and metadata badge primitive matching DESIGN.md tokens.
 */
export function Badge({ variant = 'neutral', dot = false, children, className }: BadgeProps) {
  return (
    <span
      className={cn(
        'inline-flex h-[22px] shrink-0 items-center gap-1.5 rounded-[5px] px-2 text-[11.5px] font-medium whitespace-nowrap',
        BADGE_CLASSES[variant],
        className
      )}
    >
      {dot && <span className="size-1.5 rounded-full bg-current" aria-hidden="true" />}
      {children}
    </span>
  );
}
