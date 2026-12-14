import React, { useState } from 'react';
import { Check, Pencil, ShieldAlert, Terminal, X } from 'lucide-react';
import { Badge } from '../ui/Badge';
import { Button } from '../ui/Button';
import { cn } from '../../utils';

export type ApprovalStatus = 'pending' | 'approved' | 'rejected';

export interface ActionApprovalCardProps {
  toolName: string;
  command: string;
  reason?: string;
  riskLevel?: 'elevated' | 'critical';
  status?: ApprovalStatus;
  onApprove?: (finalCommand: string) => void;
  onReject?: () => void;
  className?: string;
}

/**
 * Human-in-the-Loop (HITL) execution gate following DESIGN.md hairline card & monochrome CTA conventions.
 */
export const ActionApprovalCard: React.FC<ActionApprovalCardProps> = ({
  toolName,
  command,
  reason,
  riskLevel = 'elevated',
  status = 'pending',
  onApprove,
  onReject,
  className,
}) => {
  const [editing, setEditing] = useState(false);
  const [draftCommand, setDraftCommand] = useState(command);

  const badgeMeta =
    status === 'approved'
      ? { variant: 'green' as const, label: 'Approved' }
      : status === 'rejected'
        ? { variant: 'neutral' as const, label: 'Declined' }
        : riskLevel === 'critical'
          ? { variant: 'warning' as const, label: 'Critical Gate' }
          : { variant: 'orange' as const, label: 'Approval required' };

  return (
    <div
      className={cn(
        'overflow-hidden rounded-xl border border-[var(--border-default)] bg-[var(--bg-default)] transition-colors hover:border-[var(--border-darker)]',
        className,
      )}
    >
      <div className="p-4 sm:p-5">
        <div className="flex flex-col gap-2.5 sm:flex-row sm:items-start sm:justify-between">
          <div className="flex items-start gap-2.5 min-w-0">
            <span className="mt-0.5 flex size-7 shrink-0 items-center justify-center rounded-md bg-[var(--bg-sidebar-subtle)] text-[#fa500f]">
              <ShieldAlert className="size-[15px] stroke-[1.65]" />
            </span>
            <div className="min-w-0">
              <div className="flex flex-wrap items-center gap-2">
                <span className="text-[14px] font-medium text-[var(--text-default)]">
                  Confirm local execution
                </span>
                <code className="rounded bg-[var(--state-soft)] px-1.5 py-0.5 font-mono text-[11px] text-[var(--text-subtle)]">
                  {toolName}
                </code>
              </div>
              {reason && (
                <p className="mt-1 text-[13px] leading-relaxed text-[var(--text-subtle)]">{reason}</p>
              )}
            </div>
          </div>

          <Badge variant={badgeMeta.variant} dot={status === 'pending'}>
            {badgeMeta.label}
          </Badge>
        </div>

        <div className="mt-3.5">
          {editing && status === 'pending' ? (
            <textarea
              value={draftCommand}
              onChange={(e) => setDraftCommand(e.target.value)}
              rows={2}
              aria-label="Edit local command before running"
              className="w-full rounded-lg border border-[var(--border-darker)] bg-[var(--bg-input)] px-3 py-2 font-mono text-[12.5px] text-[var(--text-default)] focus:outline-none focus:border-[#fa500f]"
            />
          ) : (
            <div className="flex items-start gap-2 rounded-lg border border-[var(--border-default)]/70 bg-[var(--bg-sidebar-subtle)] px-3 py-2.5 overflow-x-auto soodoh-scrollbar">
              <Terminal className="mt-0.5 size-3.5 shrink-0 stroke-[1.65] text-[var(--text-muted)]" />
              <code className="font-mono text-[12.5px] leading-relaxed text-[var(--text-default)] whitespace-pre-wrap break-all">
                {draftCommand}
              </code>
            </div>
          )}
        </div>
      </div>

      {status === 'pending' && (
        <div className="flex flex-wrap items-center justify-between gap-2 border-t-[0.5px] border-[var(--border-default)] bg-[var(--bg-subtle)]/60 px-4 py-2.5 sm:px-5">
          <button
            type="button"
            onClick={() => setEditing((v) => !v)}
            className="inline-flex h-8 items-center gap-1.5 rounded-md px-2 text-xs font-medium text-[var(--text-muted)] transition-colors hover:bg-[var(--state-ghost-hover)] hover:text-[var(--text-default)] cursor-pointer"
          >
            <Pencil className="size-3.5 stroke-[1.65]" />
            <span>{editing ? 'Done' : 'Edit command'}</span>
          </button>

          <div className="flex items-center gap-2">
            <Button
              size="sm"
              variant="soft"
              leadingIcon={<X className="size-3.5 stroke-[1.65]" />}
              onClick={onReject}
            >
              Reject
            </Button>
            <Button
              size="sm"
              variant="primary"
              leadingIcon={<Check className="size-3.5 stroke-[1.65]" />}
              onClick={() => {
                setEditing(false);
                onApprove?.(draftCommand);
              }}
            >
              Approve
            </Button>
          </div>
        </div>
      )}
    </div>
  );
};
