import React from 'react';
import { cn } from '../../utils';

export interface SurfaceCardProps {
  children: React.ReactNode;
  className?: string;
  interactive?: boolean;
}

/**
 * Standard feature card matching DESIGN.md section 9.4.
 */
export function SurfaceCard({ children, className, interactive = true }: SurfaceCardProps) {
  return (
    <div
      className={cn(
        'flex flex-col justify-between rounded-xl border border-[var(--border-default)] bg-[var(--bg-default)] p-4 transition-colors',
        interactive && 'hover:border-[var(--border-darker)]',
        className
      )}
    >
      {children}
    </div>
  );
}

export interface SettingsCardProps {
  title?: string;
  description?: string;
  footer?: React.ReactNode;
  children: React.ReactNode;
  className?: string;
}

/**
 * Settings section card with recessed bottom action bar matching DESIGN.md section 9.4.
 */
export function SettingsCard({
  title,
  description,
  footer,
  children,
  className,
}: SettingsCardProps) {
  return (
    <div
      className={cn(
        'overflow-hidden rounded-lg border-[0.5px] border-[var(--border-default)] bg-[var(--bg-card)] px-4 py-5 sm:px-5 sm:py-6 shadow-xs',
        Boolean(footer) && 'pb-0 sm:pb-0',
        className
      )}
    >
      {(title || description) && (
        <div className="mb-4">
          {title && (
            <h3 className="text-[15px] font-semibold text-[var(--text-default)]">{title}</h3>
          )}
          {description && (
            <p className="mt-1 text-xs leading-relaxed text-[var(--text-muted)]">{description}</p>
          )}
        </div>
      )}
      {children}
      {footer && (
        <div className="-mx-4 sm:-mx-5 mt-6 border-t-[0.5px] border-[var(--border-default)] bg-[var(--bg-subtle)]/50 px-4 py-3.5 sm:px-5">
          {footer}
        </div>
      )}
    </div>
  );
}
