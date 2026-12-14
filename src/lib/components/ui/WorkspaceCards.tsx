import React from 'react';
import { CalendarClock, ChevronRight, Plug, Sparkles } from 'lucide-react';
import { Badge } from './Badge';
import { Switch } from './Switch';
import { Button } from './Button';
import { cn } from '../../utils';

export interface AppCardProps {
  name: string;
  description: string;
  category: string;
  installed?: boolean;
  icon?: React.ReactNode;
  onToggleInstall?: () => void;
  onOpen?: () => void;
  className?: string;
}

/**
 * Reusable Soodoh App marketplace card used in the Apps view and showcase.
 */
export const AppCard: React.FC<AppCardProps> = ({
  name,
  description,
  category,
  installed = false,
  icon,
  onToggleInstall,
  onOpen,
  className,
}) => (
  <div
    className={cn(
      'flex flex-col justify-between gap-4 rounded-xl border border-[var(--border-default)] bg-[var(--bg-card)] p-5 transition-colors hover:border-[var(--border-darker)]',
      className,
    )}
  >
    <div className="space-y-3">
      <div className="flex items-start justify-between gap-3">
        <div className="flex h-10 w-10 items-center justify-center rounded-xl border border-[var(--border-default)] bg-[var(--bg-subtle)] text-[#fa500f]">
          {icon || <Sparkles className="h-5 w-5" />}
        </div>
        <Badge variant={installed ? 'green' : 'neutral'} dot={installed}>
          {installed ? 'Installed' : category}
        </Badge>
      </div>
      <div>
        <h4 className="text-[15px] font-semibold text-[var(--text-default)]">{name}</h4>
        <p className="mt-1 text-[13px] leading-relaxed text-[var(--text-subtle)]">{description}</p>
      </div>
    </div>
    <div className="flex items-center justify-between gap-2 pt-1">
      <Button variant={installed ? 'outline' : 'primary'} size="sm" onClick={onToggleInstall}>
        {installed ? 'Configured' : 'Add app'}
      </Button>
      {onOpen && (
        <button
          type="button"
          onClick={onOpen}
          className="inline-flex items-center gap-1 text-[12.5px] font-medium text-[var(--text-muted)] hover:text-[var(--text-default)] cursor-pointer"
        >
          Details <ChevronRight className="h-3.5 w-3.5" />
        </button>
      )}
    </div>
  </div>
);

export interface ScheduledTaskCardProps {
  title: string;
  cadence: string;
  nextRun: string;
  enabled: boolean;
  onToggle: (enabled: boolean) => void;
  onRunNow?: () => void;
  className?: string;
}

/**
 * Reusable Soodoh Scheduled Task card with live cadence metadata and activation switch.
 */
export const ScheduledTaskCard: React.FC<ScheduledTaskCardProps> = ({
  title,
  cadence,
  nextRun,
  enabled,
  onToggle,
  onRunNow,
  className,
}) => (
  <div
    className={cn(
      'flex flex-col justify-between gap-3 rounded-xl border border-[var(--border-default)] bg-[var(--bg-card)] p-4 sm:flex-row sm:items-center',
      className,
    )}
  >
    <div className="flex min-w-0 items-start gap-3">
      <div className="mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[var(--bg-subtle)] text-[#fa500f]">
        <CalendarClock className="h-[18px] w-[18px]" />
      </div>
      <div className="min-w-0">
        <div className="flex flex-wrap items-center gap-2">
          <h4 className="truncate text-[14.5px] font-semibold text-[var(--text-default)]">{title}</h4>
          <Badge variant={enabled ? 'orange' : 'neutral'}>{cadence}</Badge>
        </div>
        <p className="mt-0.5 font-mono text-[12px] text-[var(--text-muted)]">Next run: {nextRun}</p>
      </div>
    </div>

    <div className="flex shrink-0 items-center justify-end gap-3">
      {onRunNow && (
        <Button variant="ghost" size="sm" onClick={onRunNow}>
          Run now
        </Button>
      )}
      <Switch checked={enabled} onChange={onToggle} ariaLabel={`Toggle ${title}`} variant="orange" />
    </div>
  </div>
);

export interface SkillRowProps {
  name: string;
  description: string;
  trigger?: string;
  enabled: boolean;
  onToggle: (enabled: boolean) => void;
  className?: string;
}

/**
 * Reusable Soodoh Skill toggle row with slash trigger badge.
 */
export const SkillRow: React.FC<SkillRowProps> = ({
  name,
  description,
  trigger,
  enabled,
  onToggle,
  className,
}) => (
  <div
    className={cn(
      'flex items-center justify-between gap-4 rounded-xl border border-[var(--border-default)] bg-[var(--bg-card)] px-4 py-3.5 transition-colors hover:border-[var(--border-darker)]',
      className,
    )}
  >
    <div className="min-w-0">
      <div className="flex flex-wrap items-center gap-2">
        <span className="text-[14px] font-semibold text-[var(--text-default)]">{name}</span>
        {trigger && (
          <code className="rounded bg-[var(--state-soft)] px-1.5 py-0.5 font-mono text-[11.5px] text-[var(--text-subtle)]">
            {trigger}
          </code>
        )}
      </div>
      <p className="mt-0.5 text-[13px] text-[var(--text-subtle)]">{description}</p>
    </div>
    <Switch checked={enabled} onChange={onToggle} ariaLabel={`Enable ${name}`} variant="emerald" />
  </div>
);

export interface ConnectorCardProps {
  name: string;
  description: string;
  status: 'connected' | 'needs_attention' | 'available';
  scopeLabel?: string;
  icon?: React.ReactNode;
  onAction?: () => void;
  className?: string;
}

/**
 * Reusable Soodoh Connector card showing connection status and quick action.
 */
export const ConnectorCard: React.FC<ConnectorCardProps> = ({
  name,
  description,
  status,
  scopeLabel,
  icon,
  onAction,
  className,
}) => {
  const statusMeta =
    status === 'connected'
      ? { label: 'Connected', variant: 'green' as const, action: 'Manage' }
      : status === 'needs_attention'
        ? { label: 'Needs attention', variant: 'warning' as const, action: 'Reconnect' }
        : { label: 'Available', variant: 'neutral' as const, action: 'Connect' };

  return (
    <div
      className={cn(
        'flex flex-col justify-between gap-3 rounded-xl border border-[var(--border-default)] bg-[var(--bg-card)] p-4 transition-colors hover:border-[var(--border-darker)]',
        className,
      )}
    >
      <div className="flex items-start justify-between gap-3">
        <div className="flex min-w-0 items-center gap-3">
          <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-[var(--border-default)] bg-[var(--bg-subtle)] text-[var(--text-default)]">
            {icon || <Plug className="h-4 w-4 text-[#fa500f]" />}
          </div>
          <div className="min-w-0">
            <h4 className="truncate text-[14px] font-semibold text-[var(--text-default)]">{name}</h4>
            {scopeLabel && <span className="text-[11.5px] text-[var(--text-muted)]">{scopeLabel}</span>}
          </div>
        </div>
        <Badge variant={statusMeta.variant} dot>
          {statusMeta.label}
        </Badge>
      </div>

      <p className="text-[13px] leading-relaxed text-[var(--text-subtle)]">{description}</p>

      {onAction && (
        <div className="pt-1">
          <Button
            variant={status === 'needs_attention' ? 'accent' : status === 'available' ? 'primary' : 'outline'}
            size="sm"
            onClick={onAction}
          >
            {statusMeta.action}
          </Button>
        </div>
      )}
    </div>
  );
};
