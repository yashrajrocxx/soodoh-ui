import React, { useEffect, useRef, useState } from 'react';
import { Check } from 'lucide-react';
import { cn } from '../../utils';

export interface PopoverMenuItem {
  id: string;
  label: string;
  description?: string;
  badge?: string;
  icon?: React.ReactNode;
  selected?: boolean;
  destructive?: boolean;
  type?: 'item' | 'separator';
  onSelect?: () => void;
}

export interface PopoverMenuProps {
  trigger: React.ReactNode;
  sectionLabel?: string;
  items: PopoverMenuItem[];
  align?: 'start' | 'end';
  className?: string;
  menuClassName?: string;
}

/**
 * Viewport-safe popover dropdown menu matching DESIGN.md sections 8.4 and 9.6.
 */
export function PopoverMenu({
  trigger,
  sectionLabel,
  items,
  align = 'end',
  className,
  menuClassName,
}: PopoverMenuProps) {
  const [open, setOpen] = useState(false);
  const rootRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;
    const onDocDown = (e: MouseEvent) => {
      if (rootRef.current && !rootRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setOpen(false);
    };
    document.addEventListener('mousedown', onDocDown);
    document.addEventListener('keydown', onKey);
    return () => {
      document.removeEventListener('mousedown', onDocDown);
      document.removeEventListener('keydown', onKey);
    };
  }, [open]);

  return (
    <div className={cn('relative inline-block', className)} ref={rootRef}>
      <div onClick={() => setOpen((v) => !v)}>{trigger}</div>
      {open && (
        <div
          role="menu"
          className={cn(
            'animate-soodoh-fade absolute top-[calc(100%+6px)] z-50 w-64 max-w-[calc(100vw-2rem)] rounded-xl border border-[var(--border-default)] bg-[var(--bg-card)] p-1.5 shadow-[0_12px_32px_-8px_rgba(15,23,42,0.18),0_2px_8px_rgba(15,23,42,0.06)] dark:shadow-[0_16px_36px_-8px_rgba(0,0,0,0.6)]',
            align === 'start' ? 'left-0' : 'left-0 sm:left-auto sm:right-0',
            menuClassName
          )}
        >
          {sectionLabel && (
            <div className="px-2.5 pt-1 pb-1.5 text-[11px] font-medium text-[var(--text-muted)]">
              {sectionLabel}
            </div>
          )}
          {items.map((item) => {
            if (item.type === 'separator') {
              return (
                <div
                  key={item.id}
                  role="separator"
                  className="-mx-0.5 my-1 h-px bg-[var(--border-default)]"
                />
              );
            }
            return (
              <button
                key={item.id}
                type="button"
                role="menuitem"
                onClick={() => {
                  item.onSelect?.();
                  setOpen(false);
                }}
                className={cn(
                  'flex w-full items-start justify-between gap-2.5 rounded-lg px-2.5 py-2 text-left transition-colors cursor-pointer',
                  item.destructive
                    ? 'text-[var(--text-default)] hover:bg-[#ef4444]/10 hover:text-[#ef4444]'
                    : item.selected
                      ? 'bg-[var(--state-soft)]'
                      : 'hover:bg-[var(--state-ghost-hover)]'
                )}
              >
                <div className="flex items-start gap-2.5 min-w-0 flex-1">
                  {item.icon && (
                    <span className="mt-0.5 flex size-6 shrink-0 items-center justify-center rounded-md bg-[var(--bg-sidebar-subtle)] text-[var(--text-subtle)]">
                      {item.icon}
                    </span>
                  )}
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center gap-1.5 min-w-0">
                      <span className="truncate text-[13.5px] font-medium">{item.label}</span>
                      {item.badge && (
                        <span className="shrink-0 rounded bg-[var(--bg-sidebar-subtle)] px-1.5 py-0.5 text-[10.5px] font-medium text-[var(--text-muted)]">
                          {item.badge}
                        </span>
                      )}
                    </div>
                    {item.description && (
                      <p className="mt-0.5 text-[12px] leading-snug text-[var(--text-muted)]">
                        {item.description}
                      </p>
                    )}
                  </div>
                </div>
                {item.selected && <Check className="mt-1 size-3.5 shrink-0 text-[#fa500f]" />}
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}
