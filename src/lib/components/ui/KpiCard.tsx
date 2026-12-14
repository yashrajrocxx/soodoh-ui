import React from 'react';
import { cn } from '../../utils';

export interface KpiCardProps {
  label: string;
  value: string;
  hint?: string;
  progress?: number;
  className?: string;
}

/**
 * KPI / Usage metric card matching DESIGN.md section 12.5.
 */
export function KpiCard({ label, value, hint, progress, className }: KpiCardProps) {
  const clamped =
    typeof progress === 'number' ? Math.max(0, Math.min(100, progress)) : undefined;

  return (
    <div
      className={cn(
        'rounded-xl border border-[var(--border-default)] bg-[var(--bg-default)] p-4',
        className
      )}
    >
      <div className="text-xs font-medium text-[var(--text-muted)]">{label}</div>
      <div className="mt-1.5 flex flex-wrap items-baseline justify-between gap-x-2 gap-y-0.5">
        <span className="shrink-0 whitespace-nowrap font-mono text-xl sm:text-2xl font-medium tracking-[-0.02em] tabular-nums text-[var(--text-default)]">
          {value}
        </span>
        {hint && <span className="text-[11px] sm:text-xs text-[var(--text-muted)]">{hint}</span>}
      </div>
      {typeof clamped === 'number' && (
        <div className="mt-3 h-1.5 w-full overflow-hidden rounded-full bg-[var(--bg-sidebar-subtle)]">
          <div
            className="h-full rounded-full bg-[#fa500f] transition-all duration-300"
            style={{ width: `${clamped}%` }}
          />
        </div>
      )}
    </div>
  );
}
