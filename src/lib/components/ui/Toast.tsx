import React from 'react';
import { X } from 'lucide-react';
import { cn } from '../../utils';

export interface ToastProps {
  open: boolean;
  message: string;
  actionLabel?: string;
  onAction?: () => void;
  onClose?: () => void;
  className?: string;
}

/**
 * Bottom-right status notification card matching DESIGN.md section 12.4.
 */
export function Toast({
  open,
  message,
  actionLabel,
  onAction,
  onClose,
  className,
}: ToastProps) {
  if (!open) return null;

  return (
    <div
      role="status"
      aria-live="polite"
      className={cn(
        'animate-soodoh-fade fixed bottom-5 right-5 z-50 flex max-w-[calc(100vw-2.5rem)] items-center gap-3 rounded-xl border border-[var(--border-default)] bg-[var(--bg-card)] px-4 py-3 text-sm text-[var(--text-default)] shadow-lg',
        className
      )}
    >
      <span className="min-w-0 truncate">{message}</span>
      {actionLabel && onAction && (
        <button
          type="button"
          onClick={onAction}
          className="shrink-0 text-xs font-medium text-[#fa500f] hover:underline cursor-pointer"
        >
          {actionLabel}
        </button>
      )}
      {onClose && (
        <button
          type="button"
          aria-label="Dismiss notification"
          onClick={onClose}
          className="flex size-6 shrink-0 items-center justify-center rounded text-[var(--text-muted)] hover:bg-[var(--state-ghost-hover)] hover:text-[var(--text-default)] cursor-pointer"
        >
          <X className="size-3.5" />
        </button>
      )}
    </div>
  );
}
