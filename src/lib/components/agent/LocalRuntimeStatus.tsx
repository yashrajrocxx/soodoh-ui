import React from 'react';
import { Cpu, Globe, HardDrive, MonitorCheck } from 'lucide-react';
import { Switch } from '../ui/Switch';
import { cn } from '../../utils';

export interface RuntimeServiceItem {
  id: string;
  name: string;
  endpoint: string;
  detail: string;
  status: 'online' | 'standby';
}

export interface LocalRuntimeStatusProps {
  services?: RuntimeServiceItem[];
  activeTier?: 'fast' | 'mid' | 'long' | 'reasoning' | 'memory';
  onSelectTier?: (tier: 'fast' | 'mid' | 'long' | 'reasoning' | 'memory') => void;
  vramPurgeOnExit?: boolean;
  onToggleVramPurge?: (enabled: boolean) => void;
  className?: string;
}

const DEFAULT_SERVICES: RuntimeServiceItem[] = [
  {
    id: 'llama',
    name: 'llama.cpp Server',
    endpoint: '127.0.0.1:8080',
    detail: 'Local GGUF inference · 60s TTL context cache',
    status: 'online',
  },
  {
    id: 'backend',
    name: 'Soodoh Engine',
    endpoint: '127.0.0.1:8000',
    detail: 'FastAPI supervisor · RAF-batched SSE stream',
    status: 'online',
  },
  {
    id: 'cdp',
    name: 'Browser CDP Bridge',
    endpoint: 'port 9222',
    detail: 'ARIA landmark tree (~800 tok) + state diffing',
    status: 'online',
  },
  {
    id: 'searxng',
    name: 'SearXNG Search',
    endpoint: 'Local Sandbox',
    detail: 'Zero-tracking citation retrieval',
    status: 'standby',
  },
];

const TIERS: Array<{ id: 'fast' | 'mid' | 'long' | 'reasoning' | 'memory'; label: string }> = [
  { id: 'fast', label: 'fast' },
  { id: 'mid', label: 'mid' },
  { id: 'long', label: 'long' },
  { id: 'reasoning', label: 'reasoning' },
  { id: 'memory', label: 'memory' },
];

/**
 * Hairline local supervisor matrix and 5-tier model router matching DESIGN.md flat surface hierarchy.
 */
export const LocalRuntimeStatus: React.FC<LocalRuntimeStatusProps> = ({
  services = DEFAULT_SERVICES,
  activeTier = 'fast',
  onSelectTier,
  vramPurgeOnExit = true,
  onToggleVramPurge,
  className,
}) => {
  return (
    <div
      className={cn(
        'overflow-hidden rounded-xl border border-[var(--border-default)] bg-[var(--bg-default)]',
        className,
      )}
    >
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[var(--border-default)] px-4 py-3 sm:px-5">
        <div className="flex items-center gap-2 min-w-0">
          <MonitorCheck className="size-4 shrink-0 stroke-[1.65] text-[#fa500f]" />
          <h3 className="truncate text-[14px] font-medium text-[var(--text-default)]">
            Desktop Supervisor &amp; 5-Tier Router
          </h3>
        </div>
        <span className="font-mono text-[11.5px] text-[var(--text-muted)]">
          Blink Shell · 0 Orphans
        </span>
      </div>

      {/* Hairline 2x2 Grid using 1px gap separators */}
      <div className="grid grid-cols-1 gap-px bg-[var(--border-default)] sm:grid-cols-2">
        {services.map((svc) => (
          <div key={svc.id} className="bg-[var(--bg-default)] p-4">
            <div className="flex items-center justify-between gap-2">
              <span className="truncate text-[13.5px] font-medium text-[var(--text-default)]">
                {svc.name}
              </span>
              <span className="inline-flex items-center gap-1.5 text-[11.5px] text-[var(--text-muted)]">
                <span
                  className={cn(
                    'size-1.5 rounded-full',
                    svc.status === 'online' ? 'bg-[#1ea85f]' : 'bg-[var(--text-hint)]',
                  )}
                />
                {svc.status === 'online' ? 'Running' : 'Standby'}
              </span>
            </div>
            <p className="mt-1 text-[12.5px] text-[var(--text-subtle)]">{svc.detail}</p>
            <div className="mt-2 flex items-center gap-1.5 font-mono text-[11px] text-[var(--text-muted)]">
              <Globe className="size-3 shrink-0 stroke-[1.6]" />
              <span>{svc.endpoint}</span>
            </div>
          </div>
        ))}
      </div>

      {/* Router Tiers */}
      <div className="flex flex-col gap-2.5 border-t border-[var(--border-default)] px-4 py-3 sm:flex-row sm:items-center sm:justify-between sm:px-5">
        <div className="flex items-center gap-2 text-xs font-medium text-[var(--text-subtle)]">
          <Cpu className="size-3.5 stroke-[1.65] text-[var(--text-muted)]" />
          <span>Router Tier</span>
        </div>
        <div className="flex flex-wrap gap-1">
          {TIERS.map((tier) => {
            const selected = activeTier === tier.id;
            return (
              <button
                key={tier.id}
                type="button"
                onClick={() => onSelectTier?.(tier.id)}
                className={cn(
                  'h-7 rounded-md px-2.5 font-mono text-xs transition-colors cursor-pointer',
                  selected
                    ? 'bg-[var(--state-soft)] font-medium text-[var(--text-default)]'
                    : 'text-[var(--text-muted)] hover:bg-[var(--state-ghost-hover)] hover:text-[var(--text-default)]',
                )}
              >
                {tier.label}
              </button>
            );
          })}
        </div>
      </div>

      {onToggleVramPurge && (
        <div className="flex items-center justify-between gap-3 border-t border-[var(--border-default)] bg-[var(--bg-subtle)]/50 px-4 py-3 sm:px-5">
          <div className="flex items-center gap-2 min-w-0">
            <HardDrive className="size-3.5 shrink-0 stroke-[1.65] text-[var(--text-muted)]" />
            <span className="truncate text-xs text-[var(--text-subtle)]">
              Purge GPU VRAM &amp; child daemons on exit
            </span>
          </div>
          <Switch
            checked={vramPurgeOnExit}
            onChange={onToggleVramPurge}
            ariaLabel="Toggle atomic VRAM purge on exit"
            variant="emerald"
          />
        </div>
      )}
    </div>
  );
};
