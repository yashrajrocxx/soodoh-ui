import React, { useRef, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import {
  APPLE_SHEET_EASE,
  APPLE_SNAPPY_SPRING,
  AssistantTrace,
  CHECK_POP_MOTION,
  ChatComposer,
  DEFAULT_VOICE_TUNER,
  DropdownMenu,
  DropdownMenuDivider,
  DropdownMenuItem,
  DropdownMenuLabel,
  FullVoiceMode,
  MobileTopBar,
  PixelIcons,
  SoodohLogo,
  SoodohMark,
  TactileButton,
  TemporaryChatIcon,
  VoiceBlobCanvas,
  WORK_SUGGESTIONS,
  type AssistantTraceData,
  type ModelId,
  type ThemePreference,
  type VoiceStagePhase,
} from '../lib/index';
import { DemoHeader } from './DemoHeader';

const LIVE_TRACE_DEMO: AssistantTraceData = {
  summary: 'Thought for 4s · Searched 3 sources · Ran Calendar',
  totalDurationSec: 4,
  steps: [
    {
      id: 'hm-1',
      type: 'thought',
      label: 'Decomposed prompt and planned retrieval',
      durationSec: 2,
      detail:
        'Checked workspace memory and determined live web context plus upcoming calendar meetings are needed.',
    },
    {
      id: 'hm-2',
      type: 'tool_discovery',
      label: 'Discovered 2 active tools',
      detail: 'web_search, google_calendar',
    },
    {
      id: 'hm-3',
      type: 'web_search',
      label: 'Searched Soodoh workspace documentation',
      query: 'soodoh tactile ui motion tokens',
      sources: [
        { title: 'Soodoh Design Specification', url: 'https://soodoh.ai', domain: 'soodoh.ai' },
        { title: 'Pixelarticons v2.4 React', url: 'https://pixelarticons.com', domain: 'pixelarticons.com' },
        { title: 'Motion for React', url: 'https://motion.dev', domain: 'motion.dev' },
      ],
    },
    {
      id: 'hm-4',
      type: 'tool_call',
      toolName: 'Google Calendar',
      label: 'Checked today’s schedule',
      query: 'Today · 2 events',
      results: [
        { label: 'Design Review', value: '10:00 AM', meta: 'Studio Room A' },
        { label: 'Voice Mode Sync', value: '3:00 PM', meta: 'Online' },
      ],
    },
  ],
};

export interface HomePageProps {
  theme: ThemePreference;
  onThemeChange: (next: ThemePreference) => void;
  onNavigate: (path: string, initialPrompt?: string) => void;
}

export function HomePage({ theme, onThemeChange, onNavigate }: HomePageProps) {
  const [composerValue, setComposerValue] = useState('');
  const [model, setModel] = useState<ModelId>('fast');
  const [enabledTools, setEnabledTools] = useState<string[]>(['web']);
  const [voicePhase, setVoicePhase] = useState<VoiceStagePhase>('listening');
  const [fullVoiceOpen, setFullVoiceOpen] = useState(false);
  const [traceStreaming, setTraceStreaming] = useState(false);
  const [mobileTemp, setMobileTemp] = useState(false);
  const voiceLevelRef = useRef(0.32);

  const toggleTool = (id: string) =>
    setEnabledTools((prev) => (prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]));

  const sectionEnter = (delay = 0) => ({
    initial: { opacity: 0, y: 10 },
    animate: { opacity: 1, y: 0 },
    transition: { duration: 0.28, delay, ease: APPLE_SHEET_EASE },
  });

  return (
    <div className="min-h-dvh w-full bg-[var(--bg-subtle)] text-[var(--text-default)]">
      <DemoHeader
        currentRoute="home"
        onNavigate={(p) => onNavigate(p)}
        theme={theme}
        onToggleTheme={() => onThemeChange(theme === 'dark' ? 'light' : 'dark')}
      />

      <main className="mx-auto flex w-full max-w-[1160px] flex-col gap-16 px-4 py-12 sm:px-6 sm:py-16">
        {/* Hero Landing */}
        <motion.section
          {...sectionEnter(0)}
          className="mx-auto flex w-full max-w-[780px] flex-col items-center text-center"
        >
          <motion.button
            type="button"
            whileHover={{ scale: 1.04 }}
            whileTap={{ scale: 0.94 }}
            transition={APPLE_SNAPPY_SPRING}
            onClick={() => onNavigate('/chat')}
            aria-label="Open Soodoh Chat"
            className="flex items-center justify-center rounded-2xl border border-[var(--border-default)] bg-[var(--bg-card)] p-4 soodoh-composer-shadow cursor-pointer"
          >
            <SoodohMark className="w-[40px] h-[49px] text-[#fa500f]" />
          </motion.button>

          <h1 className="mt-6 text-[34px] leading-[1.1] sm:text-[48px] font-medium tracking-[-0.03em] text-[var(--text-default)] text-balance">
            Your calm, tactile AI workspace.
          </h1>
          <p className="mt-3 max-w-[54ch] text-[15px] leading-relaxed text-[var(--text-subtle)]">
            Built on warm paper and obsidian surfaces with pixel-crisp iconography, streaming
            agentic traces, live voice mode, and flat beveled controls.
          </p>

          <div className="mt-6 flex flex-wrap items-center justify-center gap-2.5">
            <TactileButton variant="primary" size="md" onClick={() => onNavigate('/chat')}>
              <SoodohMark className="w-[12px] h-[15px] text-[#fa500f]" />
              <span>Open Soodoh Chat</span>
            </TactileButton>
            <TactileButton variant="soft" size="md" onClick={() => setFullVoiceOpen(true)}>
              <PixelIcons.AudioLines className="size-4" />
              <span>Try Voice Mode</span>
            </TactileButton>
            <TactileButton variant="ghost" size="md" onClick={() => onNavigate('/components')}>
              <span>Components</span>
              <PixelIcons.ChevronRight className="size-4" />
            </TactileButton>
          </div>

          {/* Interactive ChatComposer */}
          <div className="mt-10 w-full text-left">
            <ChatComposer
              value={composerValue}
              onChange={setComposerValue}
              onSubmit={(prompt) => onNavigate('/chat', prompt)}
              model={model}
              onModelChange={setModel}
              enabledTools={enabledTools}
              onToggleTool={toggleTool}
              onOpenFullVoice={() => setFullVoiceOpen(true)}
              placeholder="Ask anything, attach files, dictate, or type '/' for commands..."
            />

            <div className="mt-3 flex flex-wrap items-center justify-center gap-2">
              {WORK_SUGGESTIONS.map((item) => {
                const IconComp =
                  item.icon === 'calendar'
                    ? PixelIcons.Calendar
                    : item.icon === 'compass'
                      ? PixelIcons.Compass
                      : item.icon === 'flask'
                        ? PixelIcons.FlaskConical
                        : PixelIcons.Terminal;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => onNavigate('/chat', item.prompt)}
                    className="apple-press group inline-flex items-center gap-1.5 rounded-full border border-[var(--border-default)] bg-[var(--bg-card)] px-3 py-1.5 text-[12.5px] font-medium text-[var(--text-subtle)] hover:border-[var(--border-darker)] hover:text-[var(--text-default)] cursor-pointer"
                  >
                    <IconComp className="size-3.5 text-[#fa500f]" />
                    <span>{item.text}</span>
                  </button>
                );
              })}
            </div>
          </div>
        </motion.section>

        {/* Feature Grid */}
        <motion.section {...sectionEnter(0.06)} className="grid grid-cols-1 gap-5 lg:grid-cols-12">
          {/* AssistantTrace Live Card */}
          <div className="flex flex-col justify-between gap-4 rounded-2xl border border-[var(--border-default)] bg-[var(--bg-card)] p-5 transition-colors hover:border-[var(--border-darker)] sm:p-6 lg:col-span-7">
            <div>
              <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
                <div>
                  <div className="font-mono text-[11px] uppercase tracking-[0.06em] text-[var(--text-muted)]">
                    AssistantTrace
                  </div>
                  <h2 className="mt-0.5 text-[18px] font-medium tracking-[-0.015em]">
                    Streaming agentic reasoning rail
                  </h2>
                </div>
                <TactileButton
                  size="xs"
                  variant={traceStreaming ? 'accent' : 'soft'}
                  onClick={() => setTraceStreaming((v) => !v)}
                >
                  <AnimatePresence initial={false} mode="popLayout">
                    {traceStreaming ? (
                      <motion.span key="trace-stop" {...CHECK_POP_MOTION} className="inline-flex items-center gap-1.5">
                        <PixelIcons.Spinner className="size-3 animate-spin motion-reduce:animate-none" />
                        <span>Finish Stream</span>
                      </motion.span>
                    ) : (
                      <motion.span key="trace-play" {...CHECK_POP_MOTION} className="inline-flex items-center gap-1.5">
                        <PixelIcons.Play className="size-3" />
                        <span>Simulate Stream</span>
                      </motion.span>
                    )}
                  </AnimatePresence>
                </TactileButton>
              </div>
              <AssistantTrace
                trace={LIVE_TRACE_DEMO}
                isStreaming={traceStreaming}
                visibleSteps={traceStreaming ? 3 : undefined}
                defaultOpen
              />
            </div>
            <p className="border-t border-[var(--border-default)] pt-3 text-[13px] text-[var(--text-muted)]">
              Auto-expands during generation with shimmer labels, web source cards, and tool result rows.
            </p>
          </div>

          {/* VoiceBlobCanvas Card */}
          <div className="flex flex-col items-center justify-between gap-5 rounded-2xl border border-[var(--border-default)] bg-[var(--bg-card)] p-5 text-center transition-colors hover:border-[var(--border-darker)] sm:p-6 lg:col-span-5">
            <div className="flex w-full items-center justify-between">
              <div className="text-left">
                <div className="font-mono text-[11px] uppercase tracking-[0.06em] text-[var(--text-muted)]">
                  VoiceBlobCanvas
                </div>
                <h2 className="mt-0.5 text-[18px] font-medium tracking-[-0.015em]">
                  Pixel voice companion
                </h2>
              </div>
              <span className="rounded-md bg-[#fa500f]/12 px-2 py-0.5 text-[11px] font-medium text-[#fa500f] capitalize">
                {voicePhase}
              </span>
            </div>

            <VoiceBlobCanvas
              phase={voicePhase}
              levelRef={voiceLevelRef}
              tuner={DEFAULT_VOICE_TUNER}
              voiceActive={voicePhase !== 'thinking'}
              onTapBlob={() =>
                setVoicePhase((p) =>
                  p === 'listening' ? 'thinking' : p === 'thinking' ? 'speaking' : 'listening'
                )
              }
              className="h-[124px] w-[148px]"
            />

            <div className="flex w-full flex-col gap-3">
              <div className="mx-auto flex items-center gap-0.5 rounded-[10px] border border-[var(--border-default)] bg-[var(--bg-sidebar-subtle)] p-0.5">
                {(['listening', 'thinking', 'speaking'] as const).map((p) => {
                  const active = voicePhase === p;
                  return (
                    <button
                      key={p}
                      type="button"
                      onClick={() => {
                        voiceLevelRef.current =
                          p === 'speaking' ? 0.65 : p === 'listening' ? 0.34 : 0.14;
                        setVoicePhase(p);
                      }}
                      className={`relative rounded-[8px] px-3 py-1 text-xs font-medium capitalize transition-colors cursor-pointer ${
                        active
                          ? 'text-[var(--text-default)]'
                          : 'text-[var(--text-muted)] hover:text-[var(--text-default)]'
                      }`}
                    >
                      {active && (
                        <motion.span
                          layoutId="home-voice-phase-pill"
                          transition={APPLE_SNAPPY_SPRING}
                          className="absolute inset-0 rounded-[8px] bg-[var(--bg-sidebar-tabs)] soodoh-segmented-active"
                          aria-hidden="true"
                        />
                      )}
                      <span className="relative z-10">{p}</span>
                    </button>
                  );
                })}
              </div>
              <TactileButton
                variant="accent"
                size="md"
                className="w-full"
                onClick={() => setFullVoiceOpen(true)}
              >
                <PixelIcons.Mic className="size-4" />
                <span>Launch Full Voice Mode</span>
              </TactileButton>
            </div>
          </div>

          {/* TactileButton */}
          <div className="flex flex-col justify-between gap-4 rounded-2xl border border-[var(--border-default)] bg-[var(--bg-card)] p-5 transition-colors hover:border-[var(--border-darker)] sm:p-6 lg:col-span-4">
            <div className="space-y-3">
              <div className="font-mono text-[11px] uppercase tracking-[0.06em] text-[var(--text-muted)]">
                TactileButton
              </div>
              <h2 className="text-[18px] font-medium tracking-[-0.015em]">
                Flat beveled press physics
              </h2>
              <div className="flex flex-wrap gap-2 pt-1">
                <TactileButton variant="primary" size="sm">Primary</TactileButton>
                <TactileButton variant="soft" size="sm">Soft</TactileButton>
                <TactileButton variant="light" size="sm">Light</TactileButton>
                <TactileButton variant="accent" size="sm">Accent</TactileButton>
                <TactileButton variant="dangerSoft" size="sm">Danger</TactileButton>
                <TactileButton variant="ghost" size="sm">Ghost</TactileButton>
              </div>
            </div>
            <p className="border-t border-[var(--border-default)] pt-3 text-[13px] text-[var(--text-muted)]">
              8px radius, subtle bottom bevel, instant 75ms color swap, and scale(0.97) press feedback.
            </p>
          </div>

          {/* DropdownMenu */}
          <div className="flex flex-col justify-between gap-4 rounded-2xl border border-[var(--border-default)] bg-[var(--bg-card)] p-5 transition-colors hover:border-[var(--border-darker)] sm:p-6 lg:col-span-4">
            <div className="space-y-3">
              <div className="font-mono text-[11px] uppercase tracking-[0.06em] text-[var(--text-muted)]">
                DropdownMenu
              </div>
              <DropdownMenu className="w-full">
                <DropdownMenuLabel>Workspace</DropdownMenuLabel>
                <DropdownMenuItem
                  icon={<PixelIcons.Pin className="size-4" />}
                  label="Pin thread"
                  onClick={() => onNavigate('/chat')}
                />
                <DropdownMenuItem
                  icon={<TemporaryChatIcon className="size-4 text-[#fa500f]" />}
                  label="Temporary chat"
                  onClick={() => onNavigate('/temporary')}
                />
                <DropdownMenuDivider />
                <DropdownMenuItem
                  icon={<PixelIcons.Trash2 className="size-4" />}
                  label="Delete conversation"
                  destructive
                />
              </DropdownMenu>
            </div>
            <p className="border-t border-[var(--border-default)] pt-3 text-[13px] text-[var(--text-muted)]">
              3-column grid rows (icon, label, trailing) with dividers and destructive states.
            </p>
          </div>

          {/* MobileTopBar Preview */}
          <div className="flex flex-col justify-between gap-4 rounded-2xl border border-[var(--border-default)] bg-[var(--bg-card)] p-5 transition-colors hover:border-[var(--border-darker)] sm:p-6 lg:col-span-4">
            <div className="space-y-3">
              <div className="font-mono text-[11px] uppercase tracking-[0.06em] text-[var(--text-muted)]">
                MobileShell
              </div>
              <div className="overflow-hidden rounded-xl border border-[var(--border-default)] bg-[var(--bg-sidebar)]">
                <MobileTopBar
                  onOpenDrawer={() => onNavigate('/chat')}
                  onOpenSearch={() => onNavigate('/chat')}
                  temporaryMode={mobileTemp}
                  onToggleTemporaryMode={() => setMobileTemp((v) => !v)}
                  activeView="chat"
                  activeThread={null}
                  onTogglePinThread={() => {}}
                  onShareThread={() => {}}
                  shareCopied={false}
                />
                <div className="flex flex-col items-center justify-center bg-[var(--bg-subtle)] px-4 py-6 text-center">
                  <SoodohMark className="w-[26px] h-[32px] text-[#fa500f]" />
                  <span className="mt-2 text-[14px] font-medium">
                    {mobileTemp ? 'Temporary chat' : 'Evening, Soodoh'}
                  </span>
                </div>
              </div>
            </div>
            <p className="border-t border-[var(--border-default)] pt-3 text-[13px] text-[var(--text-muted)]">
              Responsive top bar plus MobileProjectsHub, MobileContextHub, and MobileMoreHub.
            </p>
          </div>
        </motion.section>

        {/* Quick Route Directory */}
        <motion.section {...sectionEnter(0.12)} className="grid grid-cols-1 gap-3 sm:grid-cols-3">
          {[
            {
              title: 'Full Chat Workspace',
              desc: 'Sidebar, resizable panes, projects, skills, knowledge, connectors, libraries, voice & settings.',
              path: '/chat',
              icon: <PixelIcons.MessageSquare className="size-4 text-[#fa500f]" />,
            },
            {
              title: 'Components Explorer',
              desc: 'Interactive previews, sliding tabs, and copyable snippets for every Soodoh component and pixel icon.',
              path: '/components',
              icon: <PixelIcons.Grid2x22 className="size-4 text-[#fa500f]" />,
            },
            {
              title: 'Design System & Motion Lab',
              desc: 'Surface palette, borders, tactile buttons, live spring motion lab, shimmer & light/dark parity.',
              path: '/design',
              icon: <PixelIcons.SlidersHorizontal className="size-4 text-[#fa500f]" />,
            },
          ].map((card) => (
            <button
              key={card.path}
              type="button"
              onClick={() => onNavigate(card.path)}
              className="apple-press-soft group flex flex-col justify-between rounded-2xl border border-[var(--border-default)] bg-[var(--bg-default)] p-5 text-left hover:border-[var(--border-darker)] cursor-pointer"
            >
              <div>
                <div className="flex items-center justify-between">
                  <span className="flex size-8 items-center justify-center rounded-lg bg-[var(--state-soft)] transition-transform duration-150 group-hover:scale-105">
                    {card.icon}
                  </span>
                  <PixelIcons.ChevronRight className="size-4 text-[var(--text-hint)] transition-transform duration-150 group-hover:translate-x-1" />
                </div>
                <h3 className="mt-3 text-[15px] font-medium text-[var(--text-default)]">
                  {card.title}
                </h3>
                <p className="mt-1 text-[13px] leading-relaxed text-[var(--text-muted)]">
                  {card.desc}
                </p>
              </div>
            </button>
          ))}
        </motion.section>
      </main>

      <footer className="border-t border-[var(--border-default)] bg-[var(--bg-sidebar)]">
        <div className="mx-auto flex max-w-[1160px] flex-wrap items-center justify-between gap-4 px-4 py-6 text-[13px] text-[var(--text-muted)] sm:px-6">
          <SoodohLogo size="sm" />
          <div className="flex flex-wrap items-center gap-4">
            <button type="button" onClick={() => onNavigate('/')} className="hover:text-[var(--text-default)] cursor-pointer">
              Home
            </button>
            <button type="button" onClick={() => onNavigate('/chat')} className="hover:text-[var(--text-default)] cursor-pointer">
              Chat
            </button>
            <button type="button" onClick={() => onNavigate('/temporary')} className="hover:text-[var(--text-default)] cursor-pointer">
              Temporary
            </button>
            <button type="button" onClick={() => onNavigate('/components')} className="hover:text-[var(--text-default)] cursor-pointer">
              Components
            </button>
            <button type="button" onClick={() => onNavigate('/design')} className="hover:text-[var(--text-default)] cursor-pointer">
              Design
            </button>
            <button type="button" onClick={() => onNavigate('/docs')} className="hover:text-[var(--text-default)] cursor-pointer">
              Docs
            </button>
          </div>
          <span>soodoh ©2026</span>
        </div>
      </footer>

      {fullVoiceOpen && (
        <FullVoiceMode
          onExit={() => setFullVoiceOpen(false)}
          onCommitExchange={(prompt) => {
            setFullVoiceOpen(false);
            onNavigate('/chat', prompt);
          }}
        />
      )}
    </div>
  );
}
