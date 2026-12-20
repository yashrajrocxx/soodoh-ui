import React from 'react';

export type TactileButtonVariant =
  | 'primary'
  | 'ghost'
  | 'soft'
  | 'light'
  | 'danger'
  | 'dangerSoft'
  | 'accent';

export type TactileButtonSize = 'xs' | 'sm' | 'md' | 'icon' | 'iconSm';

const VARIANT_CLASSES: Record<TactileButtonVariant, string> = {
  primary: 'tactile-btn-primary',
  ghost: 'tactile-btn-ghost',
  soft: 'tactile-btn-soft',
  light: 'tactile-btn-light',
  danger: 'tactile-btn-danger',
  dangerSoft: 'tactile-btn-danger-soft',
  accent: 'tactile-btn-accent',
};

const SIZE_CLASSES: Record<TactileButtonSize, string> = {
  xs: 'h-8 px-2.5 text-xs font-medium gap-1.5 rounded-[8px]',
  sm: 'h-[34px] px-3 text-sm font-medium gap-1.5 rounded-[8px]',
  md: 'h-9 px-3.5 text-sm font-medium gap-1.5 rounded-[8px]',
  icon: 'size-8 rounded-[8px] p-0',
  iconSm: 'size-8 rounded-[8px] p-0',
};

export function getTactileButtonClassName({
  variant = 'primary',
  size = 'md',
  className,
}: {
  variant?: TactileButtonVariant;
  size?: TactileButtonSize;
  className?: string;
} = {}): string {
  return [
    'tactile-btn inline-flex items-center justify-center text-center shrink-0 select-none whitespace-nowrap cursor-pointer',
    VARIANT_CLASSES[variant],
    SIZE_CLASSES[size],
    className,
  ]
    .filter(Boolean)
    .join(' ');
}

export interface TactileButtonProps
  extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: TactileButtonVariant;
  size?: TactileButtonSize;
}

export const TactileButton = React.forwardRef<
  HTMLButtonElement,
  TactileButtonProps
>(({ variant = 'primary', size = 'md', className, type, ...props }, ref) => {
  return (
    <button
      ref={ref}
      type={type ?? 'button'}
      className={getTactileButtonClassName({ variant, size, className })}
      {...props}
    />
  );
});

TactileButton.displayName = 'TactileButton';

export default TactileButton;
