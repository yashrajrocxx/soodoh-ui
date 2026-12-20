import React, { useEffect, useState } from 'react';
import {
  Brain,
  Calendar,
  Check,
  ChevronRight,
  ExternalLink,
  Globe,
  Plug,
  Search,
  Spinner,
} from '../PixelIcons';
import type { AssistantTraceData, TraceStep } from '../../data/workspaceData';

interface AssistantTraceProps {
  trace: AssistantTraceData;
  /** Whether the assistant message is actively streaming steps right now */
  isStreaming?: boolean;
  /** Number of steps revealed so far while streaming (defaults to all) */
  visibleSteps?: number;
  /** Initial expanded state (defaults to true while streaming or when specified) */
  defaultOpen?: boolean;
}

const DOMAIN_TINTS = [
  'bg-[#fa500f]/12 text-[#fa500f]',
  'bg-[#2563eb]/12 text-[#2563eb] dark:text-[#60a5fa]',
  'bg-[#16a34a]/12 text-[#16a34a] dark:text-[#4ade80]',
  'bg-[#9333ea]/12 text-[#9333ea] dark:text-[#c084fc]',
  'bg-[#d97706]/12 text-[#d97706] dark:text-[#fbbf24]',
];

function getDomainInitial(domain: string): string {
  const clean = domain.replace(/^www\./, '').trim();
  return clean[0]?.toUpperCase() || 'W';
}

function getDomainTint(domain: string): string {
  let hash = 0;
  for (let i = 0; i < domain.length; i += 1) {
    hash = (hash * 31 + domain.charCodeAt(i)) | 0;
  }
  return DOMAIN_TINTS[Math.abs(hash) % DOMAIN_TINTS.length];
}

function renderStepIcon(step: TraceStep, isActiveStep: boolean) {
  if (isActiveStep) {
    return (
      <Spinner
        className="size-3.5 text-[#fa500f] animate-spin motion-reduce:animate-none"
        aria-hidden="true"
      />
    );
  }
  switch (step.type) {
    case 'thought':
      return <Brain className="size-3.5 text-[var(--text-muted)]" aria-hidden="true" />;
    case 'tool_discovery':
      return <Plug className="size-3.5 text-[var(--text-muted)]" aria-hidden="true" />;
    case 'web_search':
      return <Globe className="size-3.5 text-[var(--text-muted)]" aria-hidden="true" />;
    case 'tool_call':
      if ((step.toolName ?? step.label).toLowerCase().includes('calendar')) {
        return <Calendar className="size-3.5 text-[var(--text-muted)]" aria-hidden="true" />;
      }
      return <Check className="size-3.5 text-[var(--text-muted)]" aria-hidden="true" />;
  }
}

function TraceStepRow({
  step,
  isLast,
  isActiveStep,
  defaultExpanded,
}: {
  step: TraceStep;
  isLast: boolean;
  isActiveStep: boolean;
  defaultExpanded: boolean;
}) {
  const isExpandable =
    (step.type === 'thought' && Boolean(step.detail)) ||
    (step.type === 'web_search' && Boolean(step.sources && step.sources.length > 0)) ||
    (step.type === 'tool_call' && Boolean(step.results && step.results.length > 0));

  const [expanded, setExpanded] = useState(defaultExpanded);

  useEffect(() => {
    if (defaultExpanded) {
      setExpanded(true);
    }
  }, [defaultExpanded]);

  const activeLabel =
    step.type === 'thought'
      ? 'Thinking…'
      : step.type === 'tool_discovery'
        ? 'Finding relevant tools…'
        : step.type === 'web_search'
          ? 'Searching the web…'
          : step.toolName
            ? `Calling ${step.toolName}…`
            : 'Running tool…';

  return (
    <div className="relative flex items-stretch gap-2.5 sm:gap-3">
      {/* Timeline rail column */}
      <div className="flex w-4 shrink-0 flex-col items-center">
        <div className="flex h-5 w-4 shrink-0 items-center justify-center">
          {renderStepIcon(step, isActiveStep)}
        </div>
        {!isLast && (
          <div
            aria-hidden="true"
            className="mt-0.5 w-px flex-1 bg-[var(--border-default)]"
          />
        )}
      </div>

      {/* Step content column */}
      <div className={`min-w-0 flex-1 ${isLast ? 'pb-0.5' : 'pb-2.5'}`}>
        {isExpandable ? (
          <button
            type="button"
            aria-expanded={expanded}
            onClick={() => setExpanded((prev) => !prev)}
            className="group/step flex min-h-5 w-full max-w-full items-center gap-1.5 text-left text-[13px] leading-5 font-medium text-[var(--text-muted)] hover:text-[var(--text-default)] transition-colors cursor-pointer"
          >
            <span className={`min-w-0 truncate ${isActiveStep ? 'trace-shimmer' : ''}`}>
              {isActiveStep ? activeLabel : step.label}
            </span>
            {!isActiveStep && step.durationSec !== undefined && step.type === 'thought' && (
              <span className="shrink-0 font-mono text-[11px] tabular-nums text-[var(--text-hint)]">
                {step.durationSec}s
              </span>
            )}
            <ChevronRight
              className={`size-3 shrink-0 text-[var(--text-hint)] transition-transform duration-200 ease-[cubic-bezier(0.32,0.72,0,1)] opacity-70 sm:opacity-50 group-hover/step:opacity-100 ${
                expanded ? 'rotate-90' : ''
              }`}
              aria-hidden="true"
            />
          </button>
        ) : (
          <div className="flex min-h-5 flex-wrap items-center gap-x-2 gap-y-0.5 text-[13px] leading-5">
            <span
              className={`font-medium ${
                isActiveStep ? 'trace-shimmer' : 'text-[var(--text-muted)]'
              }`}
            >
              {isActiveStep ? activeLabel : step.label}
            </span>
            {!isActiveStep && step.detail && (
              <span className="text-[12px] text-[var(--text-hint)] truncate max-w-full">
                {step.detail}
              </span>
            )}
          </div>
        )}

        {/* Expandable Body */}
        {isExpandable && (
          <div className="trace-accordion" data-open={expanded ? 'true' : 'false'}>
            <div className="trace-accordion-inner">
              {step.type === 'thought' && step.detail && (
                <p className="mt-1.5 text-[13px] leading-[1.52] text-[var(--text-muted)] max-w-[66ch]">
                  {step.detail}
                </p>
              )}

              {step.type === 'web_search' && step.sources && step.sources.length > 0 && (
                <div className="mt-2 overflow-hidden rounded-xl border-[0.5px] border-[var(--border-default)] bg-[var(--bg-card)]">
                  {/* Search Query Header */}
                  <div className="flex h-9 sm:h-10 items-center justify-between gap-2 border-b-[0.5px] border-[var(--border-default)] bg-[var(--bg-sidebar)]/65 px-3 sm:px-3.5">
                    <div className="flex min-w-0 items-center gap-2">
                      <Search
                        className="size-3.5 shrink-0 text-[var(--text-muted)]"
                        aria-hidden="true"
                      />
                      <span className="truncate text-[12.5px] font-medium text-[var(--text-default)]">
                        {step.query || step.label}
                      </span>
                    </div>
                    <span className="shrink-0 font-mono text-[11px] tabular-nums text-[var(--text-muted)] whitespace-nowrap">
                      {step.sources.length} {step.sources.length === 1 ? 'source' : 'sources'}
                    </span>
                  </div>

                  {/* Compact Scrollable Source Rows */}
                  <ul className="m-0 flex max-h-[212px] list-none flex-col divide-y divide-[var(--border-default)]/55 overflow-y-auto p-0 soodoh-scrollbar">
                    {step.sources.map((src, idx) => (
                      <li key={`${step.id}-src-${idx}`}>
                        <a
                          href={src.url}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="group/src flex h-9 sm:h-10 items-center gap-2.5 px-3 sm:px-3.5 text-left transition-colors hover:bg-[var(--state-ghost-hover)] focus-visible:bg-[var(--state-ghost-hover)] focus-visible:outline-none"
                        >
                          <span
                            className={`flex size-4 shrink-0 items-center justify-center rounded-[4px] text-[9.5px] font-semibold leading-none ${getDomainTint(
                              src.domain
                            )}`}
                            aria-hidden="true"
                          >
                            {getDomainInitial(src.domain)}
                          </span>
                          <span className="min-w-0 flex-1 truncate text-[12.5px] font-normal text-[var(--text-default)]">
                            {src.title}
                          </span>
                          <span className="hidden sm:inline shrink-0 max-w-[140px] md:max-w-[180px] truncate text-[11.5px] text-[var(--text-hint)]">
                            {src.domain}
                          </span>
                          <ExternalLink
                            className="size-3 shrink-0 text-[var(--text-hint)] opacity-0 transition-opacity group-hover/src:opacity-100 group-focus-visible/src:opacity-100"
                            aria-hidden="true"
                          />
                        </a>
                      </li>
                    ))}
                  </ul>
                </div>
              )}

              {step.type === 'tool_call' && step.results && step.results.length > 0 && (
                <div className="mt-2 overflow-hidden rounded-xl border-[0.5px] border-[var(--border-default)] bg-[var(--bg-card)]">
                  <div className="flex h-9 items-center justify-between gap-2 border-b-[0.5px] border-[var(--border-default)] bg-[var(--bg-sidebar)]/65 px-3 sm:px-3.5">
                    <span className="truncate text-[12px] font-medium text-[var(--text-default)]">
                      {step.query || step.toolName || 'Tool result'}
                    </span>
                    <span className="shrink-0 font-mono text-[11px] tabular-nums text-[var(--text-muted)]">
                      {step.results.length} {step.results.length === 1 ? 'item' : 'items'}
                    </span>
                  </div>
                  <div className="flex flex-col divide-y divide-[var(--border-default)]/55">
                    {step.results.map((row, idx) => (
                      <div
                        key={`${step.id}-res-${idx}`}
                        className="flex min-h-9 items-center justify-between gap-3 px-3 sm:px-3.5 py-1.5 text-[12.5px]"
                      >
                        <div className="flex min-w-0 flex-col">
                          <span className="truncate font-medium text-[var(--text-default)]">
                            {row.label}
                          </span>
                          {row.meta && (
                            <span className="truncate text-[11px] text-[var(--text-hint)]">
                              {row.meta}
                            </span>
                          )}
                        </div>
                        <span className="shrink-0 font-mono text-[11.5px] tabular-nums text-[var(--text-subtle)] text-right">
                          {row.value}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

export const AssistantTrace = React.memo(function AssistantTrace({
  trace,
  isStreaming = false,
  visibleSteps,
  defaultOpen = false,
}: AssistantTraceProps) {
  const [open, setOpen] = useState(isStreaming || defaultOpen);
  const wasStreamingRef = React.useRef(isStreaming);

  useEffect(() => {
    if (isStreaming) {
      setOpen(true);
    } else if (wasStreamingRef.current && !isStreaming) {
      // Reasoning just finished: collapse smoothly so only the response stays in focus
      setOpen(false);
    } else if (defaultOpen) {
      setOpen(true);
    }
    wasStreamingRef.current = isStreaming;
  }, [isStreaming, defaultOpen]);

  const totalCount = trace.steps.length;
  const shownCount =
    typeof visibleSteps === 'number'
      ? Math.max(0, Math.min(totalCount, visibleSteps))
      : totalCount;
  const renderedSteps = trace.steps.slice(0, shownCount);
  const currentActiveIndex = isStreaming && shownCount > 0 ? shownCount - 1 : -1;

  const currentStep = currentActiveIndex >= 0 ? renderedSteps[currentActiveIndex] : null;
  const summaryText = isStreaming
    ? currentStep?.type === 'thought'
      ? 'Thinking…'
      : currentStep?.type === 'tool_discovery'
        ? 'Finding relevant tools…'
        : currentStep?.type === 'web_search'
          ? 'Searching the web…'
          : currentStep?.type === 'tool_call'
            ? `Running ${currentStep.toolName ?? 'tool'}…`
            : 'Working on it…'
    : trace.summary;

  return (
    <div className="mb-3 w-full max-w-full" data-assistant-trace="true">
      {/* Collapsible Summary Trigger */}
      <button
        type="button"
        aria-expanded={open}
        onClick={() => setOpen((prev) => !prev)}
        className="group/trace inline-flex max-w-full items-center gap-1.5 rounded-md py-1 text-left text-[13.5px] leading-5 font-medium text-[var(--text-muted)] hover:text-[var(--text-default)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--border-darker)] transition-colors cursor-pointer"
      >
        <span className={`truncate ${isStreaming ? 'trace-shimmer' : ''}`}>
          {summaryText}
        </span>
        <ChevronRight
          className={`size-3.5 shrink-0 text-[var(--text-hint)] transition-transform duration-200 ease-[cubic-bezier(0.32,0.72,0,1)] opacity-70 sm:opacity-45 group-hover/trace:opacity-100 ${
            open ? 'rotate-90' : ''
          }`}
          aria-hidden="true"
        />
      </button>

      {/* Collapsible Vertical Timeline Rail */}
      <div className="trace-accordion" data-open={open ? 'true' : 'false'}>
        <div className="trace-accordion-inner">
          <div className="mt-2 flex flex-col pl-0.5 sm:pl-1">
            {renderedSteps.map((step, idx) => (
              <TraceStepRow
                key={step.id}
                step={step}
                isLast={idx === renderedSteps.length - 1}
                isActiveStep={idx === currentActiveIndex}
                defaultExpanded={
                  isStreaming
                    ? idx === currentActiveIndex && step.type !== 'tool_discovery'
                    : defaultOpen && step.type !== 'tool_discovery'
                }
              />
            ))}
          </div>
        </div>
      </div>
    </div>
  );
});
