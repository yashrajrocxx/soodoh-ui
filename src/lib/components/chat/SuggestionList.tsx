import React, { useState } from 'react';
import { ChevronDown, ChevronRight, Code2, Sparkles } from 'lucide-react';
import { cn } from '../../utils';

export interface SuggestionItem {
  id: string;
  label: string;
  prompt?: string;
  icon?: React.ReactNode;
}

export interface SuggestionListProps {
  /** Primary visible prompt suggestions. */
  items: SuggestionItem[];
  /** Optional expanded prompt suggestions revealed by the toggle button. */
  extraItems?: SuggestionItem[];
  /** Called when user clicks a suggestion row. */
  onSelect: (item: SuggestionItem) => void;
  /** Default icon when `item.icon` is omitted (`work` sparkles vs `code` terminal cube). */
  mode?: 'work' | 'code';
  /** Expand button label. */
  expandLabel?: string;
  /** Collapse button label. */
  collapseLabel?: string;
  className?: string;
}

/**
 * Editorial suggestion prompt stack rendered beneath the composer on empty Work / Code canvases.
 */
export const SuggestionList: React.FC<SuggestionListProps> = ({
  items,
  extraItems = [],
  onSelect,
  mode = 'work',
  expandLabel = 'Discover more',
  collapseLabel = 'Show fewer',
  className,
}) => {
  const [expanded, setExpanded] = useState(false);
  const visible = expanded ? [...items, ...extraItems] : items;

  return (
    <div className={cn('w-full space-y-1', className)}>
      {visible.map((item) => (
        <button
          key={item.id}
          type="button"
          onClick={() => onSelect(item)}
          className="group flex w-full items-center justify-between gap-3 rounded-xl px-3.5 py-2.5 text-left text-[13.5px] text-[var(--text-subtle)] transition-colors hover:bg-[var(--state-ghost-hover)] hover:text-[var(--text-default)] cursor-pointer"
        >
          <span className="flex min-w-0 items-center gap-2.5">
            <span className="shrink-0 text-[var(--text-muted)] group-hover:text-[#fa500f] transition-colors">
              {item.icon || (mode === 'code' ? <Code2 className="h-4 w-4" /> : <Sparkles className="h-4 w-4" />)}
            </span>
            <span className="truncate">{item.label}</span>
          </span>
          <ChevronRight className="h-3.5 w-3.5 shrink-0 text-[var(--text-muted)] opacity-0 transition-opacity group-hover:opacity-100" />
        </button>
      ))}

      {extraItems.length > 0 && (
        <div className="pt-1.5">
          <button
            type="button"
            onClick={() => setExpanded((prev) => !prev)}
            className="inline-flex items-center gap-1.5 rounded-lg px-3.5 py-1.5 text-[12.5px] font-medium text-[var(--text-muted)] transition-colors hover:bg-[var(--state-ghost-hover)] hover:text-[var(--text-default)] cursor-pointer"
          >
            <span>{expanded ? collapseLabel : expandLabel}</span>
            <ChevronDown
              className={cn('h-3.5 w-3.5 transition-transform duration-200', expanded && 'rotate-180')}
            />
          </button>
        </div>
      )}
    </div>
  );
};
