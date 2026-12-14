import React from 'react';
import { Search, X } from 'lucide-react';
import { cn } from '../../utils';

export interface InputProps extends React.InputHTMLAttributes<HTMLInputElement> {
  error?: string;
  label?: string;
}

/**
 * Standard form input matching DESIGN.md section 9.2.
 */
export const Input = React.forwardRef<HTMLInputElement, InputProps>(function Input(
  { className, error, label, id, ...props },
  ref
) {
  return (
    <div className="w-full">
      {label && (
        <label
          htmlFor={id}
          className="mb-1.5 block text-xs font-medium text-[var(--text-subtle)]"
        >
          {label}
        </label>
      )}
      <input
        ref={ref}
        id={id}
        className={cn(
          'h-9 w-full rounded-lg border bg-[var(--bg-input)] px-3 text-sm text-[var(--text-default)] placeholder:text-[var(--text-hint)] focus:outline-none transition-colors',
          error
            ? 'border-[#ef4444] focus:border-[#ef4444]'
            : 'border-[var(--border-darker)] focus:border-[#fa500f]',
          className
        )}
        {...props}
      />
      {error && <p className="mt-1 text-xs text-[#ef4444]">{error}</p>}
    </div>
  );
});

export interface SearchInputProps
  extends Omit<React.InputHTMLAttributes<HTMLInputElement>, 'onChange'> {
  value: string;
  onChange: (next: string) => void;
  onClear?: () => void;
  containerClassName?: string;
}

/**
 * Borderless soft-filled toolbar search bar matching DESIGN.md section 9.2.
 */
export function SearchInput({
  value,
  onChange,
  onClear,
  placeholder = 'Search...',
  className,
  containerClassName,
  'aria-label': ariaLabel = 'Search items',
  ...props
}: SearchInputProps) {
  return (
    <div className={cn('relative min-w-0 flex-1', containerClassName)}>
      <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-[var(--text-muted)]" />
      <input
        type="text"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
        aria-label={ariaLabel}
        className={cn(
          'h-[38px] w-full rounded-md border border-[var(--border-default)]/70 bg-[var(--bg-input-soft)] pl-9 pr-8 text-[13.5px] text-[var(--text-default)] placeholder:text-[var(--text-muted)] focus:border-[var(--border-darker)] focus:outline-none transition-colors',
          className
        )}
        {...props}
      />
      {value && (
        <button
          type="button"
          aria-label="Clear search"
          onClick={() => (onClear ? onClear() : onChange(''))}
          className="absolute right-2.5 top-1/2 -translate-y-1/2 text-[var(--text-muted)] hover:text-[var(--text-default)] cursor-pointer"
        >
          <X className="size-3.5" />
        </button>
      )}
    </div>
  );
}
