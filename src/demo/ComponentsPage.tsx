import React, { useMemo, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import {
  APPLE_SHEET_EASE,
  APPLE_SNAPPY_SPRING,
  AccountMenu,
  AppsGridIcon,
  AssistantTrace,
  CHECK_POP_MOTION,
  ChatComposer,
  CodeModelCubeIcon,
  ContextNodesIcon,
  DEFAULT_VOICE_TUNER,
  DropdownMenu,
  DropdownMenuDivider,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSubHeader,
  FullVoiceMode,
  GoogleCalendarIcon,
  INITIAL_APPS,
  INITIAL_PROJECTS,
  INITIAL_SCHEDULED_TASKS,
  INITIAL_THREADS,
  MobileContextHub,
  MobileMoreHub,
  MobileProjectsHub,
  MobileTopBar,
  POPOVER_TRANSITION,
  PixelIcons,
  ProjectView,
  SearchModal,
  SecondaryViews,
  SendArrowIcon,
  SettingsDialog,
  SoodohColorBars,
  SoodohLogo,
  SoodohMark,
  TAB_PANEL_MOTION,
  TactileButton,
  TemporaryChatIcon,
  VoiceBlobCanvas,
  type AssistantTraceData,
  type ModelId,
  type SettingsTabId,
  type TactileButtonSize,
  type TactileButtonVariant,
  type ThemePreference,
  type VoiceStagePhase,
} from '../lib/index';
import { DemoHeader } from './DemoHeader';

interface ComponentsPageProps {
  onNavigate: (path: string) => void;
  theme: ThemePreference;
  onThemeChange: (next: ThemePreference) => void;
}

type CategoryId = 'all' | 'controls' | 'agent' | 'workspace' | 'overlays' | 'icons';

const CATEGORIES: { id: CategoryId; label: string }[] = [
  { id: 'all', label: 'All' },
  { id: 'controls', label: 'Controls' },
  { id: 'agent', label: 'Agent & Voice' },
  { id: 'workspace', label: 'Workspace & Mobile' },
  { id: 'overlays', label: 'Menus & Modals' },
  { id: 'icons', label: 'Brand & Pixel Icons' },
];

const WORKSPACE_TABS = [
  'project',
  'skills',
  'knowledge',
  'connectors',
  'libraries',
  'apps',
  'extensions',
  'scheduled',
  'agents',
  'instructions',
] as const;

const DEMO_TRACE: AssistantTraceData = {
  summary: 'Thought for 4s · Searched 3 sources · Ran Calendar',
  totalDurationSec: 4,
  steps: [
    {
      id: 't1',
      type: 'thought',
      label: 'Analyzed user prompt and workspace state',
      durationSec: 2,
      detail: 'Identified two lookups: web sources for design tokens and upcoming calendar items.',
    },
    {
      id: 't2',
      type: 'tool_discovery',
      label: 'Found 2 relevant tools',
      detail: 'web_search, google_calendar',
    },
    {
      id: 't3',
      type: 'web_search',
      label: 'Searched Soodoh UI specs',
      query: 'soodoh tactile button menu tokens',
      sources: [
        { title: 'Soodoh Design System', url: 'https://soodoh.ai', domain: 'soodoh.ai' },
        { title: 'Pixelarticons v2.4', url: 'https://pixelarticons.com', domain: 'pixelarticons.com' },
        { title: 'Motion for React', url: 'https://motion.dev', domain: 'motion.dev' },
      ],
    },
    {
      id: 't4',
      type: 'tool_call',
      toolName: 'Google Calendar',
      label: 'Listed today’s meetings',
      query: 'Today · 2 events',
      results: [
        { label: 'Design System Sync', value: '10:00 AM', meta: 'Main Studio' },
        { label: 'Voice Pipeline Review', value: '3:00 PM', meta: 'Remote' },
      ],
    },
  ],
};

function SectionCard({
  id,
  eyebrow,
  title,
  description,
  code,
  controls,
  onCopy,
  copied,
  children,
}: {
  id: string;
  eyebrow: string;
  title: string;
  description: string;
  code: string;
  controls?: React.ReactNode;
  onCopy: (text: string, label: string) => void;
  copied: boolean;
  children: React.ReactNode;
}) {
  return (
    <motion.section
      id={id}
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.22, ease: APPLE_SHEET_EASE }}
      className="scroll-mt-20 overflow-hidden rounded-2xl border border-[var(--border-default)] bg-[var(--bg-card)] transition-colors hover:border-[var(--border-darker)]"
    >
      <div className="flex flex-wrap items-start justify-between gap-3 border-b border-[var(--border-default)] px-5 py-4 sm:px-6">
        <div className="max-w-2xl">
          <div className="font-mono text-[11px] uppercase tracking-[0.06em] text-[#fa500f]">
            {eyebrow}
          </div>
          <h2 className="mt-0.5 text-[19px] font-medium tracking-[-0.015em] text-[var(--text-default)]">
            {title}
          </h2>
          <p className="mt-1 text-[13.5px] leading-relaxed text-[var(--text-muted)]">
            {description}
          </p>
        </div>
        <TactileButton variant="soft" size="xs" onClick={() => onCopy(code, title)}>
          <AnimatePresence initial={false} mode="popLayout">
            {copied ? (
              <motion.span key="copied" {...CHECK_POP_MOTION} className="inline-flex items-center gap-1.5">
                <PixelIcons.Check className="size-3.5 text-[#1ea85f]" />
                <span>Copied</span>
              </motion.span>
            ) : (
              <motion.span key="copy" {...CHECK_POP_MOTION} className="inline-flex items-center gap-1.5">
                <PixelIcons.Copy className="size-3.5" />
                <span>Copy JSX</span>
              </motion.span>
            )}
          </AnimatePresence>
        </TactileButton>
      </div>

      {controls && (
        <div className="flex flex-wrap items-center gap-3 border-b border-[var(--border-default)] bg-[var(--bg-sidebar)]/65 px-5 py-3 text-xs sm:px-6">
          {controls}
        </div>
      )}

      <div className="bg-[var(--bg-subtle)] p-5 sm:p-6">{children}</div>

      <pre className="overflow-x-auto border-t border-[var(--border-default)] bg-[var(--bg-sidebar)] px-5 py-3.5 font-mono text-[12px] leading-relaxed text-[var(--text-subtle)] soodoh-scrollbar sm:px-6">
        <code>{code}</code>
      </pre>
    </motion.section>
  );
}

export function ComponentsPage({ onNavigate, theme, onThemeChange }: ComponentsPageProps) {
  const [category, setCategory] = useState<CategoryId>('all');
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);

  const [tactileVariant, setTactileVariant] = useState<TactileButtonVariant>('primary');
  const [tactileSize, setTactileSize] = useState<TactileButtonSize>('md');

  const [composerValue, setComposerValue] = useState('');
  const [model, setModel] = useState<ModelId>('fast');
  const [enabledTools, setEnabledTools] = useState<string[]>(['web']);

  const [traceStreaming, setTraceStreaming] = useState(false);

  const [voicePhase, setVoicePhase] = useState<VoiceStagePhase>('listening');
  const [voiceMuted, setVoiceMuted] = useState(false);
  const [fullVoiceOpen, setFullVoiceOpen] = useState(false);
  const voiceLevelRef = useRef(0.35);

  const [dropdownSub, setDropdownSub] = useState(false);
  const [accountMenuOpen, setAccountMenuOpen] = useState(false);
  const [searchModalOpen, setSearchModalOpen] = useState(false);
  const [settingsTab, setSettingsTab] = useState<SettingsTabId | null>(null);

  const [mobileTemp, setMobileTemp] = useState(false);
  const [mobileHub, setMobileHub] = useState<'projects' | 'context' | 'more'>('projects');
  const [workspacePreview, setWorkspacePreview] = useState<(typeof WORKSPACE_TABS)[number]>('skills');
  const [previewApps, setPreviewApps] = useState(INITIAL_APPS);
  const [previewTasks, setPreviewTasks] = useState(INITIAL_SCHEDULED_TASKS);
  const [previewInstructions, setPreviewInstructions] = useState(
    'Keep responses concise, structured, and action-oriented.'
  );
  const [previewProject, setPreviewProject] = useState(INITIAL_PROJECTS[0]);
  const [previewProjectComposer, setPreviewProjectComposer] = useState('');
  const [pixelFilter, setPixelFilter] = useState('');

  const notify = (msg: string) => {
    setNotice(msg);
    window.setTimeout(() => setNotice((curr) => (curr === msg ? null : curr)), 2400);
  };

  const copyCode = async (text: string, label: string) => {
    try {
      await navigator.clipboard.writeText(text);
    } catch {
      /* noop */
    }
    setCopiedId(label);
    notify(`Copied ${label} snippet`);
    window.setTimeout(() => setCopiedId((c) => (c === label ? null : c)), 1600);
  };

  const show = (cat: Exclude<CategoryId, 'all'>) => category === 'all' || category === cat;

  const filteredPixelIcons = useMemo(() => {
    const q = pixelFilter.trim().toLowerCase();
    return Object.entries(PixelIcons).filter(([name]) => name.toLowerCase().includes(q));
  }, [pixelFilter]);

  return (
    <div className="min-h-dvh w-full bg-[var(--bg-subtle)] text-[var(--text-default)]">
      <DemoHeader
        currentRoute="components"
        onNavigate={onNavigate}
        theme={theme}
        onToggleTheme={() => onThemeChange(theme === 'dark' ? 'light' : 'dark')}
      />

      <main className="mx-auto flex w-full max-w-[1160px] flex-col gap-8 px-4 py-10 sm:px-6 sm:py-14">
        {/* Page Header */}
        <div className="flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
          <div>
            <div className="font-mono text-[11px] uppercase tracking-[0.06em] text-[#fa500f]">
              soodoh-ui · Component Library
            </div>
            <h1 className="mt-1 text-[30px] leading-tight sm:text-[36px] font-medium tracking-[-0.025em]">
              Components
            </h1>
            <p className="mt-2 max-w-[60ch] text-[14.5px] leading-relaxed text-[var(--text-muted)]">
              Primitives, agentic surfaces, workspace views, mobile hubs, dialogs, and pixel
              icons — crafted with tactile micro-interactions for Soodoh.
            </p>
          </div>
          <div className="flex flex-wrap gap-2">
            <TactileButton variant="primary" size="sm" onClick={() => onNavigate('/chat')}>
              Open Full App
            </TactileButton>
            <TactileButton variant="soft" size="sm" onClick={() => onNavigate('/design')}>
              Design &amp; Motion Lab
            </TactileButton>
          </div>
        </div>

        {/* Category Filter Tabs with Sliding layoutId Pill */}
        <div className="flex flex-wrap items-center gap-1 rounded-xl border border-[var(--border-default)] bg-[var(--bg-sidebar-subtle)] p-1">
          {CATEGORIES.map((c) => {
            const active = category === c.id;
            return (
              <button
                key={c.id}
                type="button"
                onClick={() => setCategory(c.id)}
                className={`relative rounded-[8px] px-3 py-1.5 text-xs font-medium transition-colors cursor-pointer ${
                  active
                    ? 'text-[var(--text-default)]'
                    : 'text-[var(--text-muted)] hover:text-[var(--text-default)]'
                }`}
              >
                {active && (
                  <motion.span
                    layoutId="components-category-pill"
                    transition={APPLE_SNAPPY_SPRING}
                    className="absolute inset-0 rounded-[8px] bg-[var(--bg-sidebar-tabs)] soodoh-segmented-active"
                    aria-hidden="true"
                  />
                )}
                <span className="relative z-10">{c.label}</span>
              </button>
            );
          })}
        </div>

        <div className="flex flex-col gap-6">
          {/* 1. TactileButton */}
          {show('controls') && (
            <SectionCard
              id="tactile-button"
              eyebrow="Controls"
              title="TactileButton"
              description="Flat beveled button primitive with 8px radius, instant hover swap, disabled styling, and scale(0.97) press response."
              copied={copiedId === 'TactileButton'}
              onCopy={copyCode}
              controls={
                <>
                  <div className="flex flex-wrap gap-1.5">
                    {(['primary', 'ghost', 'soft', 'light', 'accent', 'danger', 'dangerSoft'] as const).map(
                      (v) => (
                        <TactileButton
                          key={v}
                          size="xs"
                          variant={tactileVariant === v ? 'primary' : 'soft'}
                          onClick={() => setTactileVariant(v)}
                        >
                          {v}
                        </TactileButton>
                      )
                    )}
                  </div>
                  <div className="flex flex-wrap gap-1.5 border-l border-[var(--border-default)] pl-3">
                    {(['xs', 'sm', 'md', 'icon'] as const).map((s) => (
                      <TactileButton
                        key={s}
                        size="xs"
                        variant={tactileSize === s ? 'accent' : 'ghost'}
                        onClick={() => setTactileSize(s)}
                      >
                        {s}
                      </TactileButton>
                    ))}
                  </div>
                </>
              }
              code={`import { TactileButton } from "soodoh-ui";

<TactileButton variant="${tactileVariant}" size="${tactileSize}">
  Continue
</TactileButton>`}
            >
              <div className="flex flex-wrap items-center gap-3">
                <TactileButton
                  variant={tactileVariant}
                  size={tactileSize}
                  onClick={() => notify(`Clicked ${tactileVariant} / ${tactileSize}`)}
                >
                  {tactileSize === 'icon' ? <PixelIcons.Plus className="size-4" /> : 'Selected'}
                </TactileButton>
                <TactileButton variant="primary" size="md">Primary</TactileButton>
                <TactileButton variant="soft" size="md">Soft</TactileButton>
                <TactileButton variant="light" size="md">Light</TactileButton>
                <TactileButton variant="accent" size="md">Accent</TactileButton>
                <TactileButton variant="dangerSoft" size="md">Danger Soft</TactileButton>
                <TactileButton variant="danger" size="md">Danger</TactileButton>
                <TactileButton variant="ghost" size="md">Ghost</TactileButton>
                <TactileButton variant="primary" size="md" disabled>Disabled</TactileButton>
              </div>
            </SectionCard>
          )}

          {/* 2. ChatComposer */}
          {show('agent') && (
            <SectionCard
              id="chat-composer"
              eyebrow="Agent & Voice"
              title="ChatComposer"
              description="Auto-expanding omnibox composer with slash commands (/demo, /brief, /search, /summarize, /draft, /schedule), model selector, tool toggles, file attachments, voice dictation, and FullVoiceMode launcher."
              copied={copiedId === 'ChatComposer'}
              onCopy={copyCode}
              controls={
                <TactileButton size="xs" variant="accent" onClick={() => setFullVoiceOpen(true)}>
                  Launch FullVoiceMode
                </TactileButton>
              }
              code={`import { ChatComposer } from "soodoh-ui";

<ChatComposer
  value={prompt}
  onChange={setPrompt}
  onSubmit={handleSend}
  model="${model}"
  onModelChange={setModel}
  enabledTools={enabledTools}
  onToggleTool={toggleTool}
  onOpenFullVoice={() => setFullVoiceOpen(true)}
/>`}
            >
              <div className="mx-auto max-w-[680px]">
                <ChatComposer
                  value={composerValue}
                  onChange={setComposerValue}
                  onSubmit={(prompt) => {
                    notify(`Sent prompt: "${prompt}"`);
                    setComposerValue('');
                  }}
                  model={model}
                  onModelChange={setModel}
                  enabledTools={enabledTools}
                  onToggleTool={(id) =>
                    setEnabledTools((prev) =>
                      prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]
                    )
                  }
                  onOpenFullVoice={() => setFullVoiceOpen(true)}
                  placeholder="Ask anything or type '/' for commands..."
                />
              </div>
            </SectionCard>
          )}

          {/* 3. AssistantTrace */}
          {show('agent') && (
            <SectionCard
              id="assistant-trace"
              eyebrow="Agent & Voice"
              title="AssistantTrace"
              description="Collapsible vertical reasoning timeline with shimmer active labels, expandable thought details, web search source cards, and tool result rows."
              copied={copiedId === 'AssistantTrace'}
              onCopy={copyCode}
              controls={
                <TactileButton
                  size="xs"
                  variant={traceStreaming ? 'accent' : 'soft'}
                  onClick={() => setTraceStreaming((v) => !v)}
                >
                  {traceStreaming ? 'Finish Streaming' : 'Simulate Streaming'}
                </TactileButton>
              }
              code={`import { AssistantTrace } from "soodoh-ui";

<AssistantTrace
  trace={trace}
  isStreaming={${traceStreaming}}
  defaultOpen
/>`}
            >
              <div className="mx-auto max-w-[680px] rounded-xl border border-[var(--border-default)] bg-[var(--bg-card)] p-4 sm:p-5">
                <AssistantTrace
                  trace={DEMO_TRACE}
                  isStreaming={traceStreaming}
                  visibleSteps={traceStreaming ? 3 : undefined}
                  defaultOpen
                />
              </div>
            </SectionCard>
          )}

          {/* 4. VoiceBlobCanvas & FullVoiceMode */}
          {show('agent') && (
            <SectionCard
              id="voice-companion"
              eyebrow="Agent & Voice"
              title="VoiceBlobCanvas & FullVoiceMode"
              description="3D-extruded boxy pixel-art voice companion in Soodoh #fa500f with spring physics and cursor tracking, paired with the full-screen interactive voice conversation mode."
              copied={copiedId === 'VoiceBlobCanvas & FullVoiceMode'}
              onCopy={copyCode}
              controls={
                <>
                  {(['listening', 'thinking', 'speaking'] as const).map((p) => (
                    <TactileButton
                      key={p}
                      size="xs"
                      variant={voicePhase === p ? 'primary' : 'soft'}
                      onClick={() => {
                        voiceLevelRef.current =
                          p === 'speaking' ? 0.65 : p === 'listening' ? 0.35 : 0.14;
                        setVoicePhase(p);
                      }}
                    >
                      {p}
                    </TactileButton>
                  ))}
                  <TactileButton
                    size="xs"
                    variant={voiceMuted ? 'dangerSoft' : 'ghost'}
                    onClick={() => setVoiceMuted((v) => !v)}
                  >
                    {voiceMuted ? 'Unmute' : 'Mute'}
                  </TactileButton>
                  <TactileButton size="xs" variant="accent" onClick={() => setFullVoiceOpen(true)}>
                    Open FullVoiceMode
                  </TactileButton>
                </>
              }
              code={`import { VoiceBlobCanvas, FullVoiceMode, DEFAULT_VOICE_TUNER } from "soodoh-ui";

<VoiceBlobCanvas
  phase="${voicePhase}"
  levelRef={levelRef}
  tuner={DEFAULT_VOICE_TUNER}
  micMuted={${voiceMuted}}
  voiceActive={${!voiceMuted}}
/>`}
            >
              <div className="flex flex-col items-center justify-center gap-3 py-6">
                <VoiceBlobCanvas
                  phase={voicePhase}
                  levelRef={voiceLevelRef}
                  tuner={DEFAULT_VOICE_TUNER}
                  micMuted={voiceMuted}
                  voiceActive={!voiceMuted && voicePhase !== 'thinking'}
                  onTapBlob={() =>
                    setVoicePhase((p) =>
                      p === 'listening' ? 'thinking' : p === 'thinking' ? 'speaking' : 'listening'
                    )
                  }
                  className="h-[130px] w-[156px]"
                />
                <span className="font-mono text-xs text-[var(--text-muted)]">
                  phase={voicePhase} · muted={String(voiceMuted)} · click to cycle
                </span>
              </div>
            </SectionCard>
          )}

          {/* 5. DropdownMenu & AccountMenu */}
          {show('overlays') && (
            <SectionCard
              id="dropdown-menu"
              eyebrow="Menus & Modals"
              title="DropdownMenu & AccountMenu"
              description="Flat 12px-radius dropdown surface with 3-column grid rows, labels, dividers, destructive rows, and mobile drill-down headers."
              copied={copiedId === 'DropdownMenu & AccountMenu'}
              onCopy={copyCode}
              controls={
                <>
                  <TactileButton
                    size="xs"
                    variant="soft"
                    onClick={() => setDropdownSub((v) => !v)}
                  >
                    {dropdownSub ? 'Root Menu' : 'Subheader Drill-Down'}
                  </TactileButton>
                  <TactileButton
                    size="xs"
                    variant="soft"
                    onClick={() => setSearchModalOpen(true)}
                  >
                    Open SearchModal
                  </TactileButton>
                  <TactileButton
                    size="xs"
                    variant="soft"
                    onClick={() => setSettingsTab('profile')}
                  >
                    Open SettingsDialog
                  </TactileButton>
                </>
              }
              code={`import {
  DropdownMenu,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuDivider,
} from "soodoh-ui";

<DropdownMenu className="w-[260px]">
  <DropdownMenuLabel>Actions</DropdownMenuLabel>
  <DropdownMenuItem icon={<PixelIcons.Pin className="size-4" />} label="Pin thread" />
  <DropdownMenuDivider />
  <DropdownMenuItem icon={<PixelIcons.Trash2 className="size-4" />} label="Delete" destructive />
</DropdownMenu>`}
            >
              <div className="flex flex-wrap items-start justify-center gap-8 py-4">
                <DropdownMenu className="w-[260px]">
                  <AnimatePresence initial={false} mode="wait">
                    {dropdownSub ? (
                      <motion.div key="sub" {...TAB_PANEL_MOTION} className="flex flex-col gap-0.5">
                        <DropdownMenuSubHeader
                          title="Organizations"
                          onBack={() => setDropdownSub(false)}
                        />
                        <DropdownMenuItem
                          icon={<PixelIcons.Building2 className="size-4" />}
                          label="Soodoh User"
                          trailing={<PixelIcons.Check className="size-4 text-[#fa500f]" />}
                          active
                          onClick={() => setDropdownSub(false)}
                        />
                        <DropdownMenuItem
                          icon={<PixelIcons.Building2 className="size-4" />}
                          label="Soodoh Studio Org"
                          onClick={() => setDropdownSub(false)}
                        />
                      </motion.div>
                    ) : (
                      <motion.div key="root" {...TAB_PANEL_MOTION} className="flex flex-col gap-0.5">
                        <DropdownMenuLabel>Thread Actions</DropdownMenuLabel>
                        <DropdownMenuItem
                          icon={<PixelIcons.Pin className="size-4" />}
                          label="Pin conversation"
                          onClick={() => notify('Pinned')}
                        />
                        <DropdownMenuItem
                          icon={<PixelIcons.Pencil className="size-4" />}
                          label="Rename"
                          onClick={() => notify('Rename clicked')}
                        />
                        <DropdownMenuItem
                          icon={<PixelIcons.Building2 className="size-4" />}
                          label="Organization"
                          trailing={<PixelIcons.ChevronRight className="size-3.5 text-[var(--text-muted)]" />}
                          onClick={() => setDropdownSub(true)}
                        />
                        <DropdownMenuDivider />
                        <DropdownMenuItem
                          icon={<PixelIcons.Trash2 className="size-4" />}
                          label="Delete thread"
                          destructive
                          onClick={() => notify('Destructive click')}
                        />
                      </motion.div>
                    )}
                  </AnimatePresence>
                </DropdownMenu>

                <div className="relative flex flex-col items-start gap-2 pt-36">
                  <TactileButton
                    variant="soft"
                    size="md"
                    onClick={() => setAccountMenuOpen((v) => !v)}
                  >
                    <PixelIcons.User className="size-4" />
                    <span>{accountMenuOpen ? 'Close AccountMenu' : 'Toggle AccountMenu'}</span>
                  </TactileButton>
                  <AccountMenu
                    open={accountMenuOpen}
                    onClose={() => setAccountMenuOpen(false)}
                    profile={{
                      firstName: 'Soodoh',
                      lastName: 'User',
                      email: 'hello@soodoh.ai',
                      userId: 'demo-user',
                    }}
                    activeOrganization="Soodoh User"
                    onSelectOrganization={(org) => notify(`Org: ${org}`)}
                    activeWorkspace="Default Workspace"
                    onSelectWorkspace={(ws) => notify(`Workspace: ${ws}`)}
                    theme={theme}
                    onThemeChange={onThemeChange}
                    onOpenSettings={(tab) => setSettingsTab(tab)}
                    onLogOut={() => notify('Signed out preview')}
                  />
                </div>
              </div>
            </SectionCard>
          )}

          {/* 6. MobileShell */}
          {show('workspace') && (
            <SectionCard
              id="mobile-shell"
              eyebrow="Workspace & Mobile"
              title="MobileTopBar & Mobile Hubs"
              description="Tactile mobile header capsule plus MobileProjectsHub, MobileContextHub, and MobileMoreHub."
              copied={copiedId === 'MobileTopBar & Mobile Hubs'}
              onCopy={copyCode}
              controls={
                <div className="flex items-center gap-0.5 rounded-[10px] border border-[var(--border-default)] bg-[var(--bg-sidebar-subtle)] p-0.5">
                  {(['projects', 'context', 'more'] as const).map((h) => {
                    const active = mobileHub === h;
                    return (
                      <button
                        key={h}
                        type="button"
                        onClick={() => setMobileHub(h)}
                        className={`relative rounded-[8px] px-2.5 py-1 text-xs font-medium capitalize transition-colors cursor-pointer ${
                          active ? 'text-[var(--text-default)]' : 'text-[var(--text-muted)] hover:text-[var(--text-default)]'
                        }`}
                      >
                        {active && (
                          <motion.span
                            layoutId="mobile-hub-pill"
                            transition={APPLE_SNAPPY_SPRING}
                            className="absolute inset-0 rounded-[8px] bg-[var(--bg-sidebar-tabs)] soodoh-segmented-active"
                            aria-hidden="true"
                          />
                        )}
                        <span className="relative z-10">{h} hub</span>
                      </button>
                    );
                  })}
                </div>
              }
              code={`import { MobileTopBar, MobileProjectsHub, MobileContextHub, MobileMoreHub } from "soodoh-ui";`}
            >
              <div className="mx-auto max-w-[400px] overflow-hidden rounded-2xl border border-[var(--border-default)] bg-[var(--bg-subtle)]">
                <MobileTopBar
                  onOpenDrawer={() => notify('Open mobile drawer')}
                  onOpenSearch={() => setSearchModalOpen(true)}
                  temporaryMode={mobileTemp}
                  onToggleTemporaryMode={() => setMobileTemp((v) => !v)}
                  activeView={
                    mobileHub === 'projects'
                      ? 'projects-hub'
                      : mobileHub === 'context'
                        ? 'context-hub'
                        : 'more-hub'
                  }
                  activeThread={null}
                  onTogglePinThread={() => {}}
                  onShareThread={() => {}}
                  shareCopied={false}
                />
                <div className="max-h-[420px] overflow-y-auto soodoh-scrollbar">
                  <AnimatePresence initial={false} mode="wait">
                    <motion.div key={mobileHub} {...TAB_PANEL_MOTION}>
                      {mobileHub === 'projects' && (
                        <MobileProjectsHub
                          projects={[
                            { id: 'p1', name: 'Soodoh Design', description: 'UI specs & tokens', createdAt: Date.now(), files: [] },
                          ]}
                          threads={INITIAL_THREADS}
                          onSelectProject={(id) => notify(`Project ${id}`)}
                          onCreateProject={(name) => notify(`Created ${name}`)}
                        />
                      )}
                      {mobileHub === 'context' && (
                        <MobileContextHub onSelectView={(v) => notify(`Context → ${v}`)} />
                      )}
                      {mobileHub === 'more' && (
                        <MobileMoreHub
                          onSelectView={(v) => notify(`More → ${v}`)}
                          onOpenSettings={(t) => setSettingsTab(t)}
                        />
                      )}
                    </motion.div>
                  </AnimatePresence>
                </div>
              </div>
            </SectionCard>
          )}

          {/* 6.5. Workspace & Context Views */}
          {show('workspace') && (
            <SectionCard
              id="workspace-views"
              eyebrow="Workspace & Context"
              title="ProjectView, SecondaryViews & Context Subviews"
              description="Interactive previews for every workspace screen: ProjectView, SkillsView, KnowledgeView, ConnectorsView, LibrariesView, Apps, Extensions, Scheduled, Agents, and Instructions."
              copied={copiedId === 'Workspace & Context Views'}
              onCopy={copyCode}
              controls={
                <div className="flex flex-wrap gap-0.5 rounded-[10px] border border-[var(--border-default)] bg-[var(--bg-sidebar-subtle)] p-0.5">
                  {WORKSPACE_TABS.map((v) => {
                    const active = workspacePreview === v;
                    return (
                      <button
                        key={v}
                        type="button"
                        onClick={() => setWorkspacePreview(v)}
                        className={`relative rounded-[8px] px-2.5 py-1 text-xs font-medium capitalize transition-colors cursor-pointer ${
                          active ? 'text-[var(--text-default)]' : 'text-[var(--text-muted)] hover:text-[var(--text-default)]'
                        }`}
                      >
                        {active && (
                          <motion.span
                            layoutId="workspace-preview-pill"
                            transition={APPLE_SNAPPY_SPRING}
                            className="absolute inset-0 rounded-[8px] bg-[var(--bg-sidebar-tabs)] soodoh-segmented-active"
                            aria-hidden="true"
                          />
                        )}
                        <span className="relative z-10">{v}</span>
                      </button>
                    );
                  })}
                </div>
              }
              code={`import {
  ProjectView,
  SecondaryViews,
  SkillsView,
  KnowledgeView,
  ConnectorsView,
  LibrariesView,
} from "soodoh-ui";`}
            >
              <div className="max-h-[560px] overflow-y-auto rounded-2xl border border-[var(--border-default)] bg-[var(--bg-subtle)] soodoh-scrollbar">
                <AnimatePresence initial={false} mode="wait">
                  <motion.div key={workspacePreview} {...TAB_PANEL_MOTION}>
                    {workspacePreview === 'project' ? (
                      <ProjectView
                        project={previewProject}
                        threads={INITIAL_THREADS.slice(0, 1)}
                        onSelectThread={(id) => notify(`Opened thread ${id}`)}
                        composerValue={previewProjectComposer}
                        onComposerChange={setPreviewProjectComposer}
                        onSendMessage={(p) => {
                          notify(`Project prompt: "${p}"`);
                          setPreviewProjectComposer('');
                        }}
                        model={model}
                        onModelChange={setModel}
                        enabledTools={enabledTools}
                        onToggleTool={(id) =>
                          setEnabledTools((prev) =>
                            prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]
                          )
                        }
                        onRenameProject={(_, next) =>
                          setPreviewProject((p) => ({ ...p, name: next }))
                        }
                        onUpdateDescription={(_, next) =>
                          setPreviewProject((p) => ({ ...p, description: next }))
                        }
                        onDeleteProject={() => notify('Delete project preview')}
                        onAddFile={(_, file) =>
                          setPreviewProject((p) => ({ ...p, files: [file, ...(p.files ?? [])] }))
                        }
                        onRemoveFile={(_, fileId) =>
                          setPreviewProject((p) => ({
                            ...p,
                            files: (p.files ?? []).filter((f) => f.id !== fileId),
                          }))
                        }
                        onOpenFullVoice={() => setFullVoiceOpen(true)}
                      />
                    ) : (
                      <SecondaryViews
                        view={workspacePreview}
                        apps={previewApps}
                        onToggleApp={(id) =>
                          setPreviewApps((prev) =>
                            prev.map((a) => (a.id === id ? { ...a, connected: !a.connected } : a))
                          )
                        }
                        tasks={previewTasks}
                        onToggleTask={(id) =>
                          setPreviewTasks((prev) =>
                            prev.map((t) => (t.id === id ? { ...t, enabled: !t.enabled } : t))
                          )
                        }
                        onAddTask={(title, cadence, prompt) =>
                          setPreviewTasks((prev) => [
                            {
                              id: `task-${Date.now()}`,
                              title,
                              cadence,
                              nextRun: 'Tomorrow, 9:00 AM',
                              enabled: true,
                              prompt,
                            },
                            ...prev,
                          ])
                        }
                        onRunPrompt={(p) => notify(`Run prompt: "${p}"`)}
                        instructions={previewInstructions}
                        onSaveInstructions={(next) => {
                          setPreviewInstructions(next);
                          notify('Saved instructions preview');
                        }}
                      />
                    )}
                  </motion.div>
                </AnimatePresence>
              </div>
            </SectionCard>
          )}

          {/* 7. SoodohIcons & PixelIcons */}
          {show('icons') && (
            <SectionCard
              id="brand-icons"
              eyebrow="Brand & Pixel Icons"
              title="SoodohMark, SoodohIcons & PixelIcons"
              description="The geometric Soodoh emblem paired with the complete pixelarticons/react set and custom Ghost icon. Click any icon to copy its JSX."
              copied={copiedId === 'SoodohMark, SoodohIcons & PixelIcons'}
              onCopy={copyCode}
              controls={
                <div className="flex w-full flex-wrap items-center justify-between gap-2">
                  <input
                    type="search"
                    value={pixelFilter}
                    onChange={(e) => setPixelFilter(e.target.value)}
                    placeholder="Filter pixel icons..."
                    aria-label="Filter pixel icons"
                    className="h-8 w-full max-w-[240px] rounded-[8px] border border-[var(--border-darker)] bg-[var(--bg-input)] px-3 text-xs text-[var(--text-default)] placeholder:text-[var(--text-hint)] focus:outline-none focus:border-[#fa500f]"
                  />
                  <span className="font-mono text-[11px] text-[var(--text-muted)]">
                    {filteredPixelIcons.length} glyphs
                  </span>
                </div>
              }
              code={`import { SoodohLogo, SoodohMark, PixelIcons, TemporaryChatIcon } from "soodoh-ui";

<SoodohLogo size="lg" />
<SoodohMark className="w-[36px] h-[44px] text-[#fa500f]" />
<PixelIcons.Terminal className="size-5 text-[#fa500f]" />`}
            >
              <div className="space-y-6">
                <div className="flex flex-wrap items-center gap-6 rounded-xl border border-[var(--border-default)] bg-[var(--bg-card)] p-5">
                  <SoodohLogo size="lg" />
                  <SoodohLogo size="md" />
                  <SoodohLogo size="sm" />
                  <SoodohMark className="w-[28px] h-[34px] text-[#fa500f]" />
                  <SoodohColorBars />
                  <AppsGridIcon className="size-5" />
                  <ContextNodesIcon className="size-5" />
                  <TemporaryChatIcon className="size-5 text-[#fa500f]" />
                  <SendArrowIcon className="size-5" />
                  <GoogleCalendarIcon className="size-5" />
                  <CodeModelCubeIcon className="size-5" />
                </div>

                <div className="grid grid-cols-3 gap-2 sm:grid-cols-6 md:grid-cols-8">
                  {filteredPixelIcons.map(([name, IconComp]) => {
                    const isCopied = copiedId === name;
                    return (
                      <button
                        key={name}
                        type="button"
                        onClick={() => copyCode(`<PixelIcons.${name} className="size-5" />`, name)}
                        className="apple-press flex flex-col items-center gap-1.5 rounded-[10px] border border-[var(--border-default)] bg-[var(--bg-card)] p-2.5 text-[var(--text-subtle)] hover:border-[var(--border-darker)] hover:text-[var(--text-default)] cursor-pointer"
                      >
                        {isCopied ? (
                          <PixelIcons.Check className="size-5 text-[#1ea85f]" />
                        ) : (
                          <IconComp className="size-5" />
                        )}
                        <span className="w-full truncate text-center font-mono text-[9.5px] text-[var(--text-muted)]">
                          {isCopied ? 'Copied' : name}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>
            </SectionCard>
          )}
        </div>
      </main>

      {fullVoiceOpen && (
        <FullVoiceMode
          onExit={() => setFullVoiceOpen(false)}
          onCommitExchange={(prompt) => {
            setFullVoiceOpen(false);
            notify(`Voice captured: "${prompt}"`);
          }}
        />
      )}

      {searchModalOpen && (
        <SearchModal
          open={searchModalOpen}
          onClose={() => setSearchModalOpen(false)}
          threads={INITIAL_THREADS}
          onSelectThread={(id) => {
            setSearchModalOpen(false);
            notify(`Selected thread ${id}`);
          }}
          onNewChat={() => {
            setSearchModalOpen(false);
            onNavigate('/chat');
          }}
        />
      )}

      {settingsTab !== null && (
        <SettingsDialog
          openTab={settingsTab}
          onClose={() => setSettingsTab(null)}
          profile={{
            firstName: 'Soodoh',
            lastName: 'User',
            email: 'hello@soodoh.ai',
            userId: 'demo-user-id',
          }}
          onUpdateProfile={() => notify('Profile updated (preview)')}
          activeOrganization="Soodoh User"
          activeWorkspace="Default Workspace"
          theme={theme}
          onThemeChange={onThemeChange}
          model={model}
          onModelChange={setModel}
          onExportWorkspaceData={() => notify('Export triggered')}
          onClearAllChats={() => notify('Clear chats preview')}
          onLogOut={() => notify('Logged out preview')}
        />
      )}

      <AnimatePresence>
        {notice && (
          <motion.div
            key="components-toast"
            role="status"
            {...POPOVER_TRANSITION}
            className="fixed bottom-5 right-5 z-50 flex items-center gap-2 rounded-xl border border-[var(--border-default)] bg-[var(--bg-card)] px-4 py-2.5 text-sm text-[var(--text-default)] shadow-lg"
          >
            <PixelIcons.Check className="size-4 text-[#1ea85f]" />
            <span>{notice}</span>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
