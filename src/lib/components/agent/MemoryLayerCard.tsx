import React, { useState } from 'react';
import { Brain, Database } from 'lucide-react';
import { FilterTabs } from '../ui/FilterTabs';
import { cn } from '../../utils';

export interface MemoryLayerSpec {
  id: string;
  layer: string;
  name: string;
  engine: string;
  latency: string;
  scope: 'fast-path' | 'graph' | 'lifecycle';
  summary: string;
}

export const DEFAULT_MEMORY_LAYERS: MemoryLayerSpec[] = [
  {
    id: 'l1',
    layer: 'L1',
    name: 'Episodic Log',
    engine: 'Append JSONL',
    latency: '0.4 ms',
    scope: 'fast-path',
    summary: 'Raw conversational turns persisted outside git under DATA_ROOT.',
  },
  {
    id: 'l2',
    layer: 'L2',
    name: 'Semantic FTS5',
    engine: 'SQLite BM25',
    latency: '1.6 ms',
    scope: 'fast-path',
    summary: 'Deterministic 30–50 token injection retrieved prior to inference.',
  },
  {
    id: 'l3',
    layer: 'L3',
    name: 'Narrative Identity',
    engine: 'Scoped Store',
    latency: '0.9 ms',
    scope: 'lifecycle',
    summary: 'Promotes preferences only when corroborated (evidence >= 2).',
  },
  {
    id: 'l5',
    layer: 'L5',
    name: 'Associative Graph',
    engine: 'DuckDB OLAP',
    latency: '3.2 ms',
    scope: 'graph',
    summary: 'Cross-entity relation traversal under +50 MB RAM up to 5M nodes.',
  },
  {
    id: 'l6',
    layer: 'L6',
    name: 'Ebbinghaus Decay',
    engine: 'Temporal Scorer',
    latency: '0.2 ms',
    scope: 'lifecycle',
    summary: 'Decays stale observations while keeping hard negative constraints.',
  },
  {
    id: 'l8',
    layer: 'L8',
    name: 'Versioned Audit',
    engine: 'Candidate Gate',
    latency: '0.3 ms',
    scope: 'lifecycle',
    summary: 'Tentative inferences start at confidence 0.6 with 0.0% hallucinations.',
  },
];

export interface MemoryLayerCardProps {
  layers?: MemoryLayerSpec[];
  nodeCountLabel?: string;
  tokenBudgetLabel?: string;
  className?: string;
}

/**
 * Quiet hairline inspector for Soodoh's L1–L9 Local Cognitive Memory layers (matches Skills/Libraries style).
 */
export const MemoryLayerCard: React.FC<MemoryLayerCardProps> = ({
  layers = DEFAULT_MEMORY_LAYERS,
  nodeCountLabel = '9 Layers · SQLite FTS5 + DuckDB',
  tokenBudgetLabel = '< 2ms · 31.2 tok/turn',
  className,
}) => {
  const [scopeFilter, setScopeFilter] = useState<'all' | 'fast-path' | 'graph' | 'lifecycle'>('all');

  const visible =
    scopeFilter === 'all' ? layers : layers.filter((l) => l.scope === scopeFilter);

  return (
    <div
      className={cn(
        'overflow-hidden rounded-xl border border-[var(--border-default)] bg-[var(--bg-default)]',
        className,
      )}
    >
      <div className="flex flex-col gap-3 border-b border-[var(--border-default)] px-4 py-3.5 sm:flex-row sm:items-center sm:justify-between sm:px-5">
        <div className="flex items-center gap-2.5 min-w-0">
          <Brain className="size-4 shrink-0 stroke-[1.65] text-[#fa500f]" />
          <div className="min-w-0">
            <h3 className="text-[14px] font-medium text-[var(--text-default)]">
              Cognitive Memory Stack
            </h3>
            <p className="text-xs text-[var(--text-muted)]">
              {nodeCountLabel} · <span className="font-mono">{tokenBudgetLabel}</span>
            </p>
          </div>
        </div>

        <FilterTabs
          activeId={scopeFilter}
          onChange={(v) => setScopeFilter(v as typeof scopeFilter)}
          tabs={[
            { id: 'all', label: 'All', count: layers.length },
            { id: 'fast-path', label: 'Fast-Path' },
            { id: 'graph', label: 'Graph' },
            { id: 'lifecycle', label: 'Gating' },
          ]}
        />
      </div>

      <div className="divide-y divide-[var(--border-default)]">
        {visible.map((item) => (
          <div
            key={item.id}
            className="flex flex-col gap-1 px-4 py-3 transition-colors hover:bg-[var(--state-ghost-hover)] sm:flex-row sm:items-center sm:justify-between sm:gap-4 sm:px-5"
          >
            <div className="min-w-0 flex-1">
              <div className="flex items-center gap-2">
                <span className="w-6 shrink-0 font-mono text-[11.5px] font-medium text-[#fa500f]">
                  {item.layer}
                </span>
                <span className="text-[13.5px] font-medium text-[var(--text-default)]">
                  {item.name}
                </span>
                <span className="hidden sm:inline-flex items-center gap-1 font-mono text-[11px] text-[var(--text-muted)]">
                  <Database className="size-3 stroke-[1.6]" /> {item.engine}
                </span>
              </div>
              <p className="mt-0.5 pl-8 text-[12.5px] text-[var(--text-subtle)]">{item.summary}</p>
            </div>

            <div className="flex items-center justify-between pl-8 sm:pl-0 sm:justify-end gap-3 shrink-0">
              <span className="sm:hidden font-mono text-[11px] text-[var(--text-muted)]">{item.engine}</span>
              <span className="font-mono text-xs tabular-nums text-[var(--text-muted)]">
                {item.latency}
              </span>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};
