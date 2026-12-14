import React from 'react';
import { cn } from '../../utils';

export interface FilterTabItem {
  id: string;
  label: string;
  count?: number;
}

export interface FilterTabsProps {
  tabs: FilterTabItem[];
  activeId: string;
  onChange: (id: string) => void;
  ariaLabel?: string;
  className?: string;
}

/**
 * Horizontal mobile-safe scrollable filter tabs matching DESIGN.md section 9.3.
 */
export function FilterTabs({
  tabs,
  activeId,
  onChange,
  ariaLabel = 'Filter views',
  className,
}: FilterTabsProps) {
  return (
    <div
      role="tablist"
      aria-label={ariaLabel}
      className={cn(
        'flex flex-nowrap items-center gap-1.5 overflow-x-auto [scrollbar-width:none] [&::-webkit-scrollbar]:hidden -mx-4 px-4 sm:mx-0 sm:px-0',
        className
      )}
    >
      {tabs.map((tab) => {
        const active = tab.id === activeId;
        return (
          <button
            key={tab.id}
            type="button"
            role="tab"
            aria-selected={active}
            onClick={() => onChange(tab.id)}
            className={cn(
              'inline-flex h-8 shrink-0 whitespace-nowrap items-center gap-1.5 rounded-md px-3 text-[13.5px] font-medium transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--border-darker)]',
              active
                ? 'bg-[var(--state-soft)] text-[var(--text-default)]'
                : 'text-[var(--text-muted)] hover:bg-[var(--state-ghost-hover)] hover:text-[var(--text-default)]'
            )}
          >
            <span>{tab.label}</span>
            {typeof tab.count === 'number' && (
              <span className="text-[12.5px] text-[var(--text-muted)]">{tab.count}</span>
            )}
          </button>
        );
      })}
    </div>
  );
}
