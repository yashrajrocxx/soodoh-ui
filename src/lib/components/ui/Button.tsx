import React from 'react';
import { cn } from '../../utils';

export type ButtonVariant = 'primary' | 'soft' | 'outline' | 'ghost' | 'accent' | 'danger';
export type ButtonSize = 'sm' | 'md' | 'lg' | 'icon';

export interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: ButtonVariant;
  size?: ButtonSize;
  leadingIcon?: React.ReactNode;
  trailingIcon?: React.ReactNode;
}

const VARIANT_CLASSES: Record<ButtonVariant, string> = {
  primary:
    'bg-[var(--state-primary)] text-[var(--text-inverted)] hover:bg-[var(--state-primary-hover)] active:scale-[98%]',
  soft:
    'bg-[var(--state-soft)] text-[var(--text-default)] hover:bg-[var(--state-soft-hover)] active:scale-[98%]',
  outline:
    'border border-[var(--border-default)] bg-[var(--bg-default)] text-[var(--text-default)] hover:border-[var(--border-darker)] hover:bg-[var(--state-ghost-hover)] active:scale-[98%]',
  ghost:
    'text-[var(--text-subtle)] hover:bg-[var(--state-ghost-hover)] hover:text-[var(--text-default)] active:scale-[97%]',
  accent:
    'bg-[#fa500f] text-white hover:bg-[#e3470c] active:scale-[98%] focus-visible:ring-[#fa500f]/40',
  danger:
    'bg-[#dc2626] text-white hover:bg-[#b91c1c] active:scale-[98%]',
};

const SIZE_CLASSES: Record<ButtonSize, string> = {
  sm: 'h-8 px-2.5 text-xs rounded-md',
  md: 'h-8.5 px-3 text-[13.5px] rounded-md',
  lg: 'h-9 px-4 text-sm rounded-lg',
  icon: 'size-8 rounded-md p-0',
};

/**
 * Standard button primitive built strictly on DESIGN.md section 9.1 tokens and tactile press feedback.
 */
export function Button({
  variant = 'primary',
  size = 'md',
  leadingIcon,
  trailingIcon,
  className,
  children,
  type = 'button',
  ...props
}: ButtonProps) {
  return (
    <button
      type={type}
      className={cn(
        'inline-flex shrink-0 items-center justify-center gap-1.5 font-medium transition-all select-none cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--border-darker)] disabled:pointer-events-none disabled:opacity-45',
        VARIANT_CLASSES[variant],
        SIZE_CLASSES[size],
        className
      )}
      {...props}
    >
      {leadingIcon}
      {children}
      {trailingIcon}
    </button>
  );
}
