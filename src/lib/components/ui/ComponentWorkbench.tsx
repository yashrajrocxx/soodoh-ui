import React, { useState } from 'react';
import { ChevronRight } from 'lucide-react';
import { SegmentedControl } from './SegmentedControl';
import { CodeBlock } from './CodeBlock';
import { cn } from '../../utils';

export interface ComponentWorkbenchProps {
  /** Anchor ID for table-of-contents scrolling. */
  id?: string;
  /** Component or pattern name. */
  title: string;
  /** Concise summary of purpose and reuse guidelines. */
  description: string;
  /** Optional category/status metadata shown cleanly beside title. */
  badges?: Array<{ label: string; variant?: 'neutral' | 'blue' | 'orange' | 'green' | 'warning' }>;
  /** Copy-pasteable TSX snippet demonstrating how to import and use the component. */
  code: string;
  /** Optional filename header for the Code tab (defaults to `Usage.tsx`). */
  filename?: string;
  /** Optional interactive controls strip displayed above the live canvas. */
  controls?: React.ReactNode;
  /** Surface mode for the live preview stage. */
  surface?: 'default' | 'subtle' | 'dark';
  /** Pad inside preview well. */
  padded?: boolean;
  /** Live rendered component preview. */
  children: React.ReactNode;
  className?: string;
}

/**
 * Hairline Preview | Code workbench styled strictly per DESIGN.md sections 7 & 9.4.
 */
export const ComponentWorkbench: React.FC<ComponentWorkbenchProps> = ({
  id,
  title,
  description,
  badges,
  code,
  filename = 'Usage.tsx',
  controls,
  surface = 'subtle',
  padded = true,
  children,
  className,
}) => {
  const [tab, setTab] = useState<'preview' | 'code'>('preview');

  const stageBg =
    surface === 'dark'
      ? 'dark bg-[#131314] text-[#f3f3f4]'
      : surface === 'default'
        ? 'bg-[var(--bg-default)]'
        : 'bg-[var(--bg-subtle)]';

  return (
    <section
      id={id}
      className={cn(
        'scroll-mt-24 overflow-hidden rounded-xl border border-[var(--border-default)] bg-[var(--bg-default)] transition-colors',
        className,
      )}
    >
      {/* Header bar */}
      <div className="flex flex-col gap-3 border-b border-[var(--border-default)] px-4 py-4 sm:flex-row sm:items-center sm:justify-between sm:px-5">
        <div className="min-w-0">
          <div className="flex flex-wrap items-center gap-2">
            <h3 className="text-[15px] font-medium tracking-[-0.01em] text-[var(--text-default)]">
              {title}
            </h3>
            {badges && badges.length > 0 && (
              <span className="rounded bg-[var(--state-soft)] px-2 py-0.5 font-mono text-[11px] font-medium text-[var(--text-muted)]">
                {badges[0].label}
              </span>
            )}
          </div>
          <p className="mt-1 text-[13px] leading-relaxed text-[var(--text-subtle)]">{description}</p>
        </div>

        <div className="w-full sm:w-[172px] shrink-0 self-start sm:self-center">
          <SegmentedControl
            ariaLabel={`${title} view mode`}
            value={tab}
            onChange={(v) => setTab(v as 'preview' | 'code')}
            options={[
              { id: 'preview', label: 'Preview' },
              { id: 'code', label: 'Code' },
            ]}
          />
        </div>
      </div>

      {/* Optional live configurator strip */}
      {controls && tab === 'preview' && (
        <div className="flex flex-wrap items-center gap-2.5 border-b border-[var(--border-default)] bg-[var(--bg-default)] px-4 py-2.5 text-[12.5px] sm:px-5">
          <span className="inline-flex items-center gap-1 font-mono text-[11px] uppercase tracking-[0.06em] text-[var(--text-muted)]">
            Controls <ChevronRight className="size-3 stroke-[1.65]" />
          </span>
          {controls}
        </div>
      )}

      {/* Clean single-level stage (no nested double boxes) */}
      {tab === 'preview' ? (
        <div className={cn('min-w-0 transition-colors', stageBg, padded && 'p-4 sm:p-6')}>
          {children}
        </div>
      ) : (
        <div className="bg-[var(--bg-subtle)] p-4 sm:p-5">
          <CodeBlock code={code} filename={filename} language="tsx" />
        </div>
      )}
    </section>
  );
};
