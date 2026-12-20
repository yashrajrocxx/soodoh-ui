import React from 'react';
import { motion, type HTMLMotionProps } from 'motion/react';
import { ChevronLeft } from '../PixelIcons';
import { POPOVER_TRANSITION } from '../../data/motionTokens';

export interface DropdownMenuProps extends Omit<HTMLMotionProps<'div'>, 'children'> {
  children: React.ReactNode;
  transformOrigin?: string;
}

/**
 * Reusable flat Soodoh flat dropdown surface (`12px` radius, crisp border & shadow).
 * Use inside `<AnimatePresence>` for instant, zero-bounce enter/exit choreography.
 */
export const DropdownMenu = React.forwardRef<HTMLDivElement, DropdownMenuProps>(
  ({ className = '', style, transformOrigin = 'top left', children, ...props }, ref) => (
    <motion.div
      ref={ref}
      role="menu"
      {...POPOVER_TRANSITION}
      style={{ transformOrigin, ...style }}
      className={`soodoh-menu flex min-w-0 flex-col gap-0.5 text-[var(--text-default)] ${className}`}
      {...props}
    >
      {children}
    </motion.div>
  )
);
DropdownMenu.displayName = 'DropdownMenu';

export interface DropdownMenuItemProps
  extends Omit<React.ButtonHTMLAttributes<HTMLButtonElement>, 'children'> {
  icon?: React.ReactNode;
  label: React.ReactNode;
  trailing?: React.ReactNode;
  active?: boolean;
  destructive?: boolean;
}

/**
 * Standard 3-column grid menu row (`min-content 1fr min-content`, `36px` height, `flex-shrink: 0`)
 * so rows never squash inside constrained mobile/desktop containers.
 */
export const DropdownMenuItem = React.forwardRef<HTMLButtonElement, DropdownMenuItemProps>(
  (
    {
      icon,
      label,
      trailing,
      active = false,
      destructive = false,
      type = 'button',
      role = 'menuitem',
      className = '',
      ...props
    },
    ref
  ) => (
    <button
      ref={ref}
      type={type}
      role={role}
      data-active={active ? 'true' : undefined}
      data-destructive={destructive ? 'true' : undefined}
      className={`soodoh-menu-item ${className}`}
      {...props}
    >
      {icon ? (
        <span className="flex size-4 shrink-0 items-center justify-center text-current">
          {icon}
        </span>
      ) : (
        <span aria-hidden="true" className="w-0" />
      )}
      <span className="min-w-0 truncate">{label}</span>
      <span className="flex shrink-0 items-center justify-end gap-1">{trailing}</span>
    </button>
  )
);
DropdownMenuItem.displayName = 'DropdownMenuItem';

export interface DropdownMenuLinkProps
  extends Omit<React.AnchorHTMLAttributes<HTMLAnchorElement>, 'children'> {
  icon?: React.ReactNode;
  label: React.ReactNode;
  trailing?: React.ReactNode;
}

export function DropdownMenuLink({
  icon,
  label,
  trailing,
  className = '',
  rel = 'noopener noreferrer',
  target = '_blank',
  ...props
}: DropdownMenuLinkProps) {
  return (
    <a
      role="menuitem"
      rel={rel}
      target={target}
      className={`soodoh-menu-item ${className}`}
      {...props}
    >
      {icon ? (
        <span className="flex size-4 shrink-0 items-center justify-center text-current">
          {icon}
        </span>
      ) : (
        <span aria-hidden="true" className="w-0" />
      )}
      <span className="min-w-0 truncate">{label}</span>
      <span className="flex shrink-0 items-center justify-end gap-1">{trailing}</span>
    </a>
  );
}

export function DropdownMenuDivider({ className = '' }: { className?: string }) {
  return <div role="separator" aria-orientation="horizontal" className={`soodoh-menu-divider ${className}`} />;
}

export function DropdownMenuLabel({
  children,
  className = '',
}: {
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <div className={`shrink-0 px-3 pb-1 text-[11px] font-medium text-[var(--text-muted)] ${className}`}>
      {children}
    </div>
  );
}

/**
 * Clean back-navigation header for mobile drill-down nested dropdown views.
 */
export function DropdownMenuSubHeader({
  title,
  onBack,
  backAriaLabel,
}: {
  title: string;
  onBack: () => void;
  backAriaLabel?: string;
}) {
  return (
    <div className="mb-1 flex shrink-0 items-center gap-1 border-b border-[var(--border-default)] pb-1.5">
      <button
        type="button"
        onClick={onBack}
        aria-label={backAriaLabel ?? `Back from ${title}`}
        className="flex h-8 w-full items-center gap-2 rounded-[8px] px-2 text-left text-[13px] font-medium text-[var(--text-default)] transition-colors duration-75 hover:bg-[var(--menu-item-hover)] cursor-pointer focus-visible:outline-none focus-visible:bg-[var(--menu-item-hover)]"
      >
        <ChevronLeft className="size-4 shrink-0 text-[var(--text-muted)]" />
        <span className="truncate">{title}</span>
      </button>
    </div>
  );
}
