import React from 'react';
import { cn } from '../../utils';

export interface SwitchProps {
  checked: boolean;
  onChange: (next: boolean) => void;
  ariaLabel: string;
  variant?: 'emerald' | 'orange';
  className?: string;
  disabled?: boolean;
}

/**
 * Accessible role="switch" toggle supporting Emerald (Skills rows) and Soodoh Orange (Settings).
 */
export function Switch({
  checked,
  onChange,
  ariaLabel,
  variant = 'emerald',
  className,
  disabled = false,
}: SwitchProps) {
  if (variant === 'orange') {
    return (
      <button
        type="button"
        role="switch"
        aria-checked={checked}
        aria-label={ariaLabel}
        disabled={disabled}
        onClick={() => onChange(!checked)}
        className={cn(
          'relative inline-flex h-5 w-9 shrink-0 items-center rounded-full transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--border-darker)] disabled:opacity-45 disabled:cursor-not-allowed',
          checked ? 'bg-[#fa500f]' : 'bg-[var(--border-darker)]',
          className
        )}
      >
        <span
          className={cn(
            'inline-block size-3.5 rounded-full bg-white shadow-xs transition-transform duration-150',
            checked ? 'translate-x-[18px]' : 'translate-x-[3px]'
          )}
        />
      </button>
    );
  }

  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      aria-label={ariaLabel}
      disabled={disabled}
      onClick={() => onChange(!checked)}
      className={cn(
        'relative inline-flex h-[18px] w-[32px] shrink-0 items-center rounded-full p-[2px] transition-colors duration-150 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#fa500f]/40 disabled:opacity-45 disabled:cursor-not-allowed',
        checked ? 'bg-[var(--switch-on)]' : 'bg-[var(--state-soft-hover)]',
        className
      )}
    >
      <span
        className={cn(
          'block size-[14px] rounded-full transition-transform duration-150',
          checked
            ? 'translate-x-[14px] bg-[var(--switch-knob-on)]'
            : 'translate-x-0 bg-[var(--text-muted)] dark:bg-[#8e8e93]'
        )}
      />
    </button>
  );
}
