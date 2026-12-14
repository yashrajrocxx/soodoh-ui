import React, { useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { Check, ChevronDown, Copy, Terminal } from 'lucide-react';
import { cn, useCopyToClipboard } from '../../utils';

export interface ToolDisclosureProps {
  title: string;
  status?: 'running' | 'done';
  meta?: string;
  output: string;
  defaultOpen?: boolean;
  className?: string;
}

/**
 * Inline AI thinking / tool output disclosure matching DESIGN.md section 12.2.
 */
export function ToolDisclosure({
  title,
  status = 'done',
  meta,
  output,
  defaultOpen = false,
  className,
}: ToolDisclosureProps) {
  const [open, setOpen] = useState(defaultOpen);
  const { copied, copy } = useCopyToClipboard();

  return (
    <div
      className={cn(
        'rounded-xl border border-[var(--border-default)] bg-[var(--bg-default)] overflow-hidden',
        className
      )}
    >
      <button
        type="button"
        aria-expanded={open}
        onClick={() => setOpen((v) => !v)}
        className="flex h-10 w-full items-center justify-between gap-2 px-3.5 text-left text-[13px] font-medium text-[var(--text-subtle)] transition-colors hover:bg-[var(--state-ghost-hover)] cursor-pointer"
      >
        <span className="flex items-center gap-2 min-w-0">
          <Terminal className="size-3.5 shrink-0 text-[var(--text-muted)]" />
          <span className="truncate text-[var(--text-default)]">{title}</span>
          {status === 'running' && (
            <span className="size-1.5 rounded-full bg-[#fa500f] animate-pulse shrink-0" />
          )}
        </span>
        <span className="flex items-center gap-2 shrink-0 text-xs text-[var(--text-muted)]">
          {meta && <span className="font-mono">{meta}</span>}
          <ChevronDown
            className={cn('size-3.5 transition-transform duration-200', open && 'rotate-180')}
          />
        </span>
      </button>

      <AnimatePresence initial={false}>
        {open && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.2, ease: [0.22, 1, 0.36, 1] }}
            className="overflow-hidden border-t border-[var(--border-default)]"
          >
            <div className="group relative p-3">
              <pre className="rounded-lg bg-[var(--bg-sidebar-subtle)] p-3 font-mono text-[12.5px] leading-relaxed text-[var(--text-default)] overflow-x-auto soodoh-scrollbar">
                <code>{output}</code>
              </pre>
              <button
                type="button"
                onClick={() => void copy(output)}
                aria-label="Copy output"
                className="absolute right-5 top-5 flex size-7 items-center justify-center rounded-md border border-[var(--border-default)] bg-[var(--bg-card)] text-[var(--text-muted)] opacity-0 transition-opacity group-hover:opacity-100 focus-visible:opacity-100 hover:text-[var(--text-default)] cursor-pointer"
              >
                {copied ? <Check className="size-3.5 text-[#22c55e]" /> : <Copy className="size-3.5" />}
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
