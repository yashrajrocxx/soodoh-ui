import React from 'react';
import { cn } from '../../utils';

export interface EmptyStateProps {
  icon: React.ReactNode;
  title: string;
  description: string;
  action?: React.ReactNode;
  className?: string;
}

/**
 * Centered minimal empty-state primitive matching DESIGN.md section 12.7.
 */
export function EmptyState({
  icon,
  title,
  description,
  action,
  className,
}: EmptyStateProps) {
  return (
    <div className={cn('mx-auto flex max-w-[440px] flex-col items-center py-8 text-center', className)}>
      <div className="flex size-12 items-center justify-center rounded-xl border border-[var(--border-default)] bg-[var(--bg-card)] text-[var(--text-muted)]">
        {icon}
      </div>
      <h3 className="mt-4 text-xl font-medium text-[var(--text-default)]">{title}</h3>
      <p className="mt-1.5 text-sm leading-relaxed text-[var(--text-subtle)]">{description}</p>
      {action && <div className="mt-4">{action}</div>}
    </div>
  );
}
