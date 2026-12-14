import React, { useState } from 'react';
import { X } from 'lucide-react';
import { cn } from '../../utils';
import { SegmentedControl } from './SegmentedControl';

export interface ArtifactDrawerProps {
  open: boolean;
  onClose: () => void;
  title: string;
  codeContent: string;
  previewContent?: React.ReactNode;
  diffContent?: string;
  className?: string;
}

/**
 * Right-side artifact inspector drawer matching DESIGN.md section 12.1.
 */
export function ArtifactDrawer({
  open,
  onClose,
  title,
  codeContent,
  previewContent,
  diffContent,
  className,
}: ArtifactDrawerProps) {
  const [tab, setTab] = useState<'preview' | 'code' | 'diff'>('preview');

  if (!open) return null;

  return (
    <aside
      aria-label={title}
      className={cn(
        'fixed inset-0 z-50 flex flex-col bg-[var(--bg-subtle)] lg:static lg:z-auto lg:w-[440px] lg:border-l-[0.5px] lg:border-[var(--border-default)] lg:bg-[var(--bg-sidebar)]',
        className
      )}
    >
      <div className="flex h-[52px] shrink-0 items-center justify-between border-b border-[var(--border-default)] px-4">
        <span className="truncate text-sm font-medium text-[var(--text-default)]">{title}</span>
        <button
          type="button"
          aria-label="Close inspector"
          onClick={onClose}
          className="flex size-8 items-center justify-center rounded-md text-[var(--text-muted)] hover:bg-[var(--state-ghost-hover)] hover:text-[var(--text-default)] cursor-pointer"
        >
          <X className="size-4" />
        </button>
      </div>

      <div className="px-4 py-3 border-b border-[var(--border-default)]">
        <SegmentedControl
          value={tab}
          onChange={(v) => setTab(v as 'preview' | 'code' | 'diff')}
          ariaLabel="Artifact view mode"
          options={[
            { id: 'preview', label: 'Preview' },
            { id: 'code', label: 'Code' },
            { id: 'diff', label: 'Diff' },
          ]}
        />
      </div>

      <div className="min-h-0 flex-1 overflow-y-auto p-4 soodoh-scrollbar">
        {tab === 'preview' && (
          <div className="rounded-xl border border-[var(--border-default)] bg-[var(--bg-default)] p-4">
            {previewContent ?? (
              <p className="text-sm text-[var(--text-subtle)]">Live artifact preview</p>
            )}
          </div>
        )}
        {tab === 'code' && (
          <pre className="rounded-xl border border-[var(--border-default)] bg-[var(--bg-default)] p-3.5 font-mono text-[12.5px] leading-relaxed text-[var(--text-default)] overflow-x-auto soodoh-scrollbar">
            <code>{codeContent}</code>
          </pre>
        )}
        {tab === 'diff' && (
          <pre className="rounded-xl border border-[var(--border-default)] bg-[var(--bg-default)] p-3.5 font-mono text-[12.5px] leading-relaxed text-[var(--text-default)] overflow-x-auto soodoh-scrollbar">
            <code>{diffContent ?? '+ // Clean Soodoh primitive diff'}</code>
          </pre>
        )}
      </div>
    </aside>
  );
}
