import React from 'react';
import { cn } from '../../utils';

export interface SegmentedOption {
  id: string;
  label: string;
}

export interface SegmentedControlProps {
  options: [SegmentedOption, SegmentedOption] | SegmentedOption[];
  value: string;
  onChange: (id: string) => void;
  ariaLabel?: string;
  className?: string;
}

/**
 * Pure GPU CSS transform sliding segmented control (never uses layoutId inside collapsible panes).
 */
export function SegmentedControl({
  options,
  value,
  onChange,
  ariaLabel = 'Surface switcher',
  className,
}: SegmentedControlProps) {
  const activeIdx = Math.max(
    0,
    options.findIndex((o) => o.id === value)
  );
  const count = options.length || 2;

  return (
    <div
      role="tablist"
      aria-label={ariaLabel}
      aria-orientation="horizontal"
      style={{ gridTemplateColumns: `repeat(${count}, minmax(0, 1fr))` }}
      className={cn(
        'relative grid h-9 w-full rounded-md bg-[var(--bg-sidebar-subtle)] p-0.5 gap-1',
        className
      )}
    >
      <span
        aria-hidden="true"
        style={{
          width: `calc(${100 / count}% - ${((count - 1) * 4) / count + 2}px)`,
          transform: `translateX(calc(${activeIdx * 100}% + ${activeIdx * 4}px))`,
        }}
        className="pointer-events-none absolute top-0.5 bottom-0.5 left-0.5 rounded-[5px] bg-[var(--bg-sidebar-tabs)] soodoh-segmented-active transition-transform duration-200 ease-[cubic-bezier(0.22,1,0.36,1)] will-change-transform"
      />
      {options.map((opt) => {
        const selected = opt.id === value;
        return (
          <button
            key={opt.id}
            type="button"
            role="tab"
            aria-selected={selected}
            onClick={() => onChange(opt.id)}
            className={cn(
              'relative z-10 flex items-center justify-center rounded-[5px] px-2.5 py-1 text-[13.5px] font-medium transition-colors duration-150 whitespace-nowrap cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--border-darker)]',
              selected
                ? 'text-[var(--text-default)]'
                : 'text-[var(--text-subtle)] hover:text-[var(--text-default)]'
            )}
          >
            {opt.label}
          </button>
        );
      })}
    </div>
  );
}
