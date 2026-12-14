import React from 'react';
import { Check, Copy } from 'lucide-react';
import { cn, useCopyToClipboard } from '../../utils';

export interface CodeBlockProps {
  code: string;
  language?: string;
  filename?: string;
  className?: string;
}

/**
 * Clean syntax-neutral code block with hover/action copy built strictly with Soodoh tokens.
 */
export function CodeBlock({
  code,
  language = 'tsx',
  filename,
  className,
}: CodeBlockProps) {
  const { copied, copy } = useCopyToClipboard();

  return (
    <div
      className={cn(
        'group overflow-hidden rounded-xl border border-[var(--border-default)] bg-[var(--bg-default)] text-[var(--text-default)]',
        className
      )}
    >
      <div className="flex items-center justify-between border-b border-[var(--border-default)] bg-[var(--bg-sidebar)] px-3.5 py-2 text-xs text-[var(--text-muted)]">
        <span className="font-mono">{filename ?? language}</span>
        <button
          type="button"
          onClick={() => void copy(code)}
          aria-label="Copy code snippet"
          className="inline-flex h-6 items-center gap-1 rounded px-2 text-xs text-[var(--text-subtle)] transition-colors hover:bg-[var(--state-ghost-hover)] hover:text-[var(--text-default)] cursor-pointer"
        >
          {copied ? (
            <>
              <Check className="size-3.5 text-[#22c55e]" />
              <span>Copied</span>
            </>
          ) : (
            <>
              <Copy className="size-3.5" />
              <span>Copy</span>
            </>
          )}
        </button>
      </div>
      <pre className="overflow-x-auto soodoh-scrollbar p-3.5 font-mono text-[12.5px] leading-relaxed text-[var(--text-default)]">
        <code>{code}</code>
      </pre>
    </div>
  );
}
