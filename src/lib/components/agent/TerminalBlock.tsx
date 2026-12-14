import React, { useMemo, useState } from 'react';
import { Check, Copy, Search, Terminal, WrapText, X } from 'lucide-react';
import { cn, useCopyToClipboard } from '../../utils';

export interface TerminalBlockProps {
  command: string;
  output: string;
  status?: 'running' | 'done' | 'failed';
  duration?: string;
  cwd?: string;
  className?: string;
}

/**
 * Minimal hairline terminal execution buffer matching Soodoh ToolDisclosure & CodeBlock aesthetics.
 */
export const TerminalBlock: React.FC<TerminalBlockProps> = ({
  command,
  output,
  status = 'done',
  duration,
  cwd = '~/Soodoh-local',
  className,
}) => {
  const [query, setQuery] = useState('');
  const [showSearch, setShowSearch] = useState(false);
  const [wrap, setWrap] = useState(false);
  const { copied, copy } = useCopyToClipboard();

  const lines = useMemo(() => output.split('\n'), [output]);
  const filteredLines = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return lines;
    return lines.filter((l) => l.toLowerCase().includes(q));
  }, [lines, query]);

  const statusText =
    status === 'running' ? 'Running' : status === 'failed' ? 'Failed' : duration || 'Done';

  return (
    <div
      className={cn(
        'overflow-hidden rounded-xl border border-[var(--border-default)] bg-[var(--bg-default)]',
        className,
      )}
    >
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[var(--border-default)] px-3.5 py-2.5">
        <div className="flex items-center gap-2 min-w-0">
          <Terminal className="size-[15px] shrink-0 stroke-[1.65] text-[var(--text-muted)]" />
          <span className="truncate font-mono text-[12.5px] text-[var(--text-default)]">
            <span className="text-[var(--text-muted)] hidden sm:inline">{cwd} $ </span>
            {command}
          </span>
        </div>

        <div className="flex items-center gap-1 shrink-0">
          <span className="mr-1 inline-flex items-center gap-1.5 font-mono text-[11px] text-[var(--text-muted)]">
            <span
              className={cn(
                'size-1.5 rounded-full',
                status === 'running'
                  ? 'bg-[#fa500f]'
                  : status === 'failed'
                    ? 'bg-[#ef4444]'
                    : 'bg-[#1ea85f]',
              )}
            />
            {statusText}
          </span>

          <button
            type="button"
            onClick={() => setShowSearch((v) => !v)}
            className={cn(
              'flex size-7 items-center justify-center rounded-md transition-colors cursor-pointer',
              showSearch
                ? 'bg-[var(--state-soft)] text-[var(--text-default)]'
                : 'text-[var(--text-muted)] hover:bg-[var(--state-ghost-hover)] hover:text-[var(--text-default)]',
            )}
            aria-label="Filter terminal output"
            title="Filter output"
          >
            <Search className="size-3.5 stroke-[1.65]" />
          </button>

          <button
            type="button"
            onClick={() => setWrap((v) => !v)}
            className={cn(
              'flex size-7 items-center justify-center rounded-md transition-colors cursor-pointer',
              wrap
                ? 'bg-[var(--state-soft)] text-[var(--text-default)]'
                : 'text-[var(--text-muted)] hover:bg-[var(--state-ghost-hover)] hover:text-[var(--text-default)]',
            )}
            aria-label="Toggle line wrapping"
            title="Wrap lines"
          >
            <WrapText className="size-3.5 stroke-[1.65]" />
          </button>

          <button
            type="button"
            onClick={() => copy(`${command}\n${output}`)}
            className="flex size-7 items-center justify-center rounded-md text-[var(--text-muted)] transition-colors hover:bg-[var(--state-ghost-hover)] hover:text-[var(--text-default)] cursor-pointer"
            aria-label="Copy command and output"
            title="Copy output"
          >
            {copied ? (
              <Check className="size-3.5 stroke-[1.65] text-[#1ea85f]" />
            ) : (
              <Copy className="size-3.5 stroke-[1.65]" />
            )}
          </button>
        </div>
      </div>

      {showSearch && (
        <div className="flex items-center gap-2 border-b border-[var(--border-default)] bg-[var(--bg-subtle)] px-3.5 py-2">
          <Search className="size-3.5 shrink-0 stroke-[1.65] text-[var(--text-muted)]" />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Filter stdout lines..."
            className="w-full bg-transparent text-xs text-[var(--text-default)] placeholder:text-[var(--text-hint)] focus:outline-none"
          />
          {query && (
            <button
              type="button"
              onClick={() => setQuery('')}
              className="text-[var(--text-muted)] hover:text-[var(--text-default)] cursor-pointer"
              aria-label="Clear filter"
            >
              <X className="size-3.5 stroke-[1.65]" />
            </button>
          )}
        </div>
      )}

      <pre
        className={cn(
          'soodoh-scrollbar max-h-60 overflow-y-auto bg-[var(--bg-sidebar-subtle)] p-3.5 font-mono text-[12px] leading-[1.6] text-[var(--text-subtle)]',
          wrap ? 'whitespace-pre-wrap break-words' : 'overflow-x-auto',
        )}
      >
        <code>
          {filteredLines.length > 0 ? filteredLines.join('\n') : '(no matching log lines)'}
        </code>
      </pre>
    </div>
  );
};
