import React, { useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import {
  APPLE_SHEET_EASE,
  APPLE_SNAPPY_SPRING,
  APPLE_SPRING,
  CHECK_POP_MOTION,
  PixelIcons,
  SoodohColorBars,
  SoodohLogo,
  SoodohMark,
  TactileButton,
  type ThemePreference,
} from '../lib/index';
import { DemoHeader } from './DemoHeader';

interface DesignPageProps {
  onNavigate: (path: string) => void;
  theme: ThemePreference;
  onThemeChange: (next: ThemePreference) => void;
}

const SURFACE_TOKENS = [
  { token: '--bg-sidebar', light: '#f8f8f4', dark: '#131314', role: 'Sidebar rail & mobile drawer' },
  { token: '--bg-sidebar-subtle', light: '#f3f2ed', dark: '#0c0c0d', role: 'Recessed switcher tracks' },
  { token: '--bg-subtle', light: '#fbfbf8', dark: '#181819', role: 'Main app canvas' },
  { token: '--bg-default', light: '#ffffff', dark: '#161617', role: 'Elevated page cards' },
  { token: '--bg-card', light: '#ffffff', dark: '#222224', role: 'Floating cards, menus & dialogs' },
  { token: '--bg-menu', light: '#ffffff', dark: '#232327', role: 'DropdownMenu surface' },
  { token: '--bg-input-soft', light: '#ecece7', dark: '#202023', role: 'Borderless search fields' },
  { token: '--bg-user-bubble', light: '#f1f1ec', dark: '#242426', role: 'User message pill' },
  { token: '--border-default', light: '#e5e5e1', dark: '#272729', role: 'Hairline dividers & cards' },
  { token: '--border-darker', light: '#d4d4cf', dark: '#3a3a3e', role: 'Input borders & hover emphasis' },
  { token: '--text-default', light: '#1a1a19', dark: '#f3f3f4', role: 'Primary text' },
  { token: '--text-subtle', light: '#5c5c58', dark: '#d1d1d4', role: 'Secondary labels' },
  { token: '--text-muted', light: '#7c7c76', dark: '#8e8e93', role: 'Metadata & hints' },
  { token: '--brand-500', light: '#fa500f', dark: '#fa500f', role: 'Signature Soodoh accent' },
  { token: '--switch-on', light: '#1ea85f', dark: '#22b567', role: 'Enabled switch state' },
];

export function DesignPage({ onNavigate, theme, onThemeChange }: DesignPageProps) {
  const [copied, setCopied] = useState<string | null>(null);
  const [motionFlipped, setMotionFlipped] = useState(false);
  const [accordionOpen, setAccordionOpen] = useState(true);

  const copyToken = async (val: string) => {
    try {
      await navigator.clipboard.writeText(val);
    } catch {
      /* noop */
    }
    setCopied(val);
    window.setTimeout(() => setCopied((c) => (c === val ? null : c)), 1400);
  };

  return (
    <div className="min-h-dvh w-full bg-[var(--bg-subtle)] text-[var(--text-default)]">
      <DemoHeader
        currentRoute="design"
        onNavigate={onNavigate}
        theme={theme}
        onToggleTheme={() => onThemeChange(theme === 'dark' ? 'light' : 'dark')}
      />

      <main className="mx-auto flex w-full max-w-[1160px] flex-col gap-10 px-4 py-10 sm:px-6 sm:py-14">
        {/* Header */}
        <section className="flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
          <div>
            <div className="font-mono text-[11px] uppercase tracking-[0.06em] text-[#fa500f]">
              soodoh-ui · Design Specification
            </div>
            <h1 className="mt-1 text-[30px] leading-tight sm:text-[36px] font-medium tracking-[-0.025em]">
              Design System
            </h1>
            <p className="mt-2 max-w-[60ch] text-[14.5px] leading-relaxed text-[var(--text-muted)]">
              Warm neutral paper &amp; obsidian surfaces, hairline borders, flat tactile buttons,
              pixel-grid icons, and critically damped spring choreography.
            </p>
          </div>
          <div className="flex flex-wrap gap-2">
            <TactileButton
              variant="soft"
              size="sm"
              onClick={() => onThemeChange(theme === 'dark' ? 'light' : 'dark')}
            >
              {theme === 'dark' ? (
                <PixelIcons.Sun className="size-4" />
              ) : (
                <PixelIcons.Moon className="size-4" />
              )}
              <span>Toggle {theme === 'dark' ? 'Light' : 'Dark'}</span>
            </TactileButton>
            <TactileButton variant="soft" size="sm" onClick={() => onNavigate('/docs')}>
              Docs &amp; npm Guide
            </TactileButton>
            <TactileButton variant="primary" size="sm" onClick={() => onNavigate('/components')}>
              Browse Components
            </TactileButton>
          </div>
        </section>

        {/* Install from npm & Agentic Workflow */}
        <section className="rounded-2xl border border-[var(--border-default)] bg-[var(--bg-card)] p-6 space-y-4">
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div>
              <div className="font-mono text-[11px] uppercase tracking-[0.06em] text-[#fa500f]">
                React UI Library · npm
              </div>
              <h2 className="mt-0.5 text-[18px] font-medium">Install from npm</h2>
              <p className="mt-1 text-[13px] text-[var(--text-muted)]">
                Drop <code className="font-mono">soodoh-ui</code> into any React 18/19 app, with full Light/Dark theme support and an agentic workflow guide.
              </p>
            </div>
            <TactileButton variant="primary" size="sm" onClick={() => onNavigate('/docs')}>
              Open /docs Guide
            </TactileButton>
          </div>
          <pre className="overflow-x-auto rounded-xl border border-[var(--border-default)] bg-[var(--bg-sidebar)] p-4 font-mono text-[12px] leading-relaxed text-[var(--text-subtle)] soodoh-scrollbar">
            <code>{`npm install soodoh-ui

import "soodoh-ui/styles.css";
import { TactileButton, ChatComposer, AssistantTrace, DropdownMenu } from "soodoh-ui";`}</code>
          </pre>
        </section>

        {/* Brand Identity */}
        <section className="rounded-2xl border border-[var(--border-default)] bg-[var(--bg-card)] p-6">
          <div className="flex flex-wrap items-center justify-between gap-6">
            <div className="flex items-center gap-5">
              <motion.div
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.94 }}
                transition={APPLE_SNAPPY_SPRING}
                className="flex size-16 items-center justify-center rounded-2xl bg-[#fa500f] text-white cursor-pointer"
              >
                <SoodohMark className="w-[30px] h-[37px]" />
              </motion.div>
              <div>
                <SoodohLogo size="lg" />
                <p className="mt-1 text-[13px] text-[var(--text-muted)]">
                  Geometric Soodoh emblem in <code className="font-mono">--brand-500</code> (#fa500f)
                </p>
              </div>
            </div>
            <SoodohColorBars />
          </div>
        </section>

        {/* Interactive Motion & Micro-Interaction Lab */}
        <section className="rounded-2xl border border-[var(--border-default)] bg-[var(--bg-card)] p-6 space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2 className="text-[18px] font-medium">Motion &amp; Micro-Interaction Lab</h2>
              <p className="mt-0.5 text-[13px] text-[var(--text-muted)]">
                Live playground for the shared springs and curves in <code className="font-mono">motionTokens.ts</code>.
              </p>
            </div>
            <TactileButton
              variant="accent"
              size="sm"
              onClick={() => setMotionFlipped((v) => !v)}
            >
              <PixelIcons.Play className="size-3.5" />
              <span>Replay Motion</span>
            </TactileButton>
          </div>

          <div className="space-y-3">
            {[
              {
                name: 'APPLE_SPRING',
                meta: `stiffness ${APPLE_SPRING.stiffness} · damping ${APPLE_SPRING.damping}`,
                transition: APPLE_SPRING,
              },
              {
                name: 'APPLE_SNAPPY_SPRING',
                meta: `stiffness ${APPLE_SNAPPY_SPRING.stiffness} · damping ${APPLE_SNAPPY_SPRING.damping}`,
                transition: APPLE_SNAPPY_SPRING,
              },
              {
                name: 'APPLE_SHEET_EASE',
                meta: `220ms · [${APPLE_SHEET_EASE.join(', ')}]`,
                transition: { duration: 0.22, ease: APPLE_SHEET_EASE },
              },
            ].map((row) => (
              <div
                key={row.name}
                className="flex flex-col gap-2 rounded-xl border border-[var(--border-default)] bg-[var(--bg-sidebar)] p-3.5 sm:flex-row sm:items-center sm:justify-between"
              >
                <div className="min-w-0 font-mono text-xs">
                  <div className="font-medium text-[var(--text-default)]">{row.name}</div>
                  <div className="text-[var(--text-muted)]">{row.meta}</div>
                </div>
                <div className="relative h-8 w-full sm:w-[280px] rounded-full bg-[var(--bg-sidebar-subtle)] p-1 border border-[var(--border-default)]">
                  <motion.div
                    animate={{ x: motionFlipped ? 228 : 0 }}
                    transition={row.transition}
                    className="size-6 rounded-full bg-[#fa500f]"
                  />
                </div>
              </div>
            ))}
          </div>

          <div className="grid grid-cols-1 gap-3 pt-1 md:grid-cols-2">
            <div className="rounded-xl border border-[var(--border-default)] bg-[var(--bg-subtle)] p-4 space-y-2.5">
              <button
                type="button"
                aria-expanded={accordionOpen}
                onClick={() => setAccordionOpen((v) => !v)}
                className="flex w-full items-center justify-between text-left text-[13.5px] font-medium text-[var(--text-default)] cursor-pointer"
              >
                <span className="font-mono text-xs">.trace-accordion</span>
                <PixelIcons.ChevronRight
                  className={`size-4 text-[var(--text-muted)] transition-transform duration-200 ${
                    accordionOpen ? 'rotate-90' : ''
                  }`}
                />
              </button>
              <div className="trace-accordion" data-open={accordionOpen ? 'true' : 'false'}>
                <div className="trace-accordion-inner">
                  <p className="text-[13px] leading-relaxed text-[var(--text-muted)]">
                    GPU-accelerated CSS Grid height transition (0fr → 1fr) used across
                    <code className="font-mono"> AssistantTrace</code> with zero layout thrash.
                  </p>
                </div>
              </div>
            </div>

            <div className="rounded-xl border border-[var(--border-default)] bg-[var(--bg-subtle)] p-4 flex flex-col justify-between gap-3">
              <div className="text-[13.5px] font-medium">
                <span className="trace-shimmer">Thinking through retrieval steps…</span>
              </div>
              <div className="flex flex-wrap gap-2">
                <div className="apple-press rounded-[8px] border border-[var(--border-default)] bg-[var(--bg-card)] px-3 py-1.5 font-mono text-[11px] cursor-pointer select-none">
                  .apple-press
                </div>
                <div className="apple-press-soft rounded-[8px] border border-[var(--border-default)] bg-[var(--bg-card)] px-3 py-1.5 font-mono text-[11px] cursor-pointer select-none">
                  .apple-press-soft
                </div>
                <TactileButton size="xs" variant="primary">
                  .tactile-btn
                </TactileButton>
              </div>
            </div>
          </div>
        </section>

        {/* Surface & Color Tokens */}
        <section className="overflow-hidden rounded-2xl border border-[var(--border-default)] bg-[var(--bg-card)]">
          <div className="border-b border-[var(--border-default)] px-6 py-4">
            <h2 className="text-[18px] font-medium">Semantic CSS Tokens</h2>
            <p className="mt-0.5 text-[13px] text-[var(--text-muted)]">
              Click any token row to copy <code className="font-mono">var(--token)</code>.
            </p>
          </div>
          <div className="divide-y divide-[var(--border-default)]">
            {SURFACE_TOKENS.map((t) => {
              const expr = `var(${t.token})`;
              const isCopied = copied === expr;
              return (
                <button
                  key={t.token}
                  type="button"
                  onClick={() => copyToken(expr)}
                  className="flex w-full flex-wrap items-center justify-between gap-3 px-6 py-3 text-left transition-colors hover:bg-[var(--state-ghost-hover)] cursor-pointer"
                >
                  <div className="flex min-w-0 items-center gap-3">
                    <span
                      className="size-6 shrink-0 rounded-[6px] border border-[var(--border-default)]"
                      style={{ backgroundColor: expr }}
                    />
                    <span className="font-mono text-[13px] font-medium text-[var(--text-default)]">
                      {t.token}
                    </span>
                    <span className="hidden text-[13px] text-[var(--text-muted)] sm:inline">
                      {t.role}
                    </span>
                  </div>
                  <div className="flex items-center gap-3 font-mono text-[12px] text-[var(--text-subtle)]">
                    <span className="inline-flex items-center gap-1.5">
                      <span
                        className="size-3 rounded-[3px] border border-black/10"
                        style={{ backgroundColor: t.light }}
                      />
                      {t.light}
                    </span>
                    <span className="inline-flex items-center gap-1.5">
                      <span
                        className="size-3 rounded-[3px] border border-white/15"
                        style={{ backgroundColor: t.dark }}
                      />
                      {t.dark}
                    </span>
                    <span className="w-16 text-right text-[#fa500f]">
                      <AnimatePresence initial={false} mode="popLayout">
                        {isCopied ? (
                          <motion.span key="ok" {...CHECK_POP_MOTION} className="inline-flex items-center gap-1 text-[#1ea85f]">
                            <PixelIcons.Check className="size-3" />
                            <span>Copied</span>
                          </motion.span>
                        ) : (
                          <motion.span key="cp" {...CHECK_POP_MOTION}>
                            Copy
                          </motion.span>
                        )}
                      </AnimatePresence>
                    </span>
                  </div>
                </button>
              );
            })}
          </div>
        </section>

        {/* Elevation & CSS Reference */}
        <section className="grid grid-cols-1 gap-5 md:grid-cols-2">
          <div className="rounded-2xl border border-[var(--border-default)] bg-[var(--bg-card)] p-6 space-y-3">
            <h2 className="text-[18px] font-medium">Elevation Shadows</h2>
            <div className="rounded-2xl border border-[var(--border-default)] bg-[var(--bg-card)] px-4 py-3.5 text-[13px] text-[var(--text-subtle)] soodoh-composer-shadow">
              <code className="font-mono text-[12px]">.soodoh-composer-shadow</code>
            </div>
            <div className="rounded-2xl border border-[var(--border-darker)] bg-[var(--bg-card)] px-4 py-3.5 text-[13px] text-[var(--text-subtle)] soodoh-composer-shadow-focus">
              <code className="font-mono text-[12px]">.soodoh-composer-shadow-focus</code>
            </div>
            <div className="rounded-2xl border border-[#fa500f]/45 bg-[var(--bg-card)] px-4 py-3.5 text-[13px] text-[var(--text-subtle)] soodoh-composer-shadow-listening">
              <code className="font-mono text-[12px]">.soodoh-composer-shadow-listening</code>
            </div>
          </div>

          <div className="rounded-2xl border border-[var(--border-default)] bg-[var(--bg-card)] p-6 space-y-3">
            <div className="flex items-center justify-between">
              <h2 className="text-[18px] font-medium">CSS Utility Classes</h2>
              <span className="font-mono text-xs text-[var(--text-muted)]">src/css/styles.css</span>
            </div>
            <pre className="overflow-x-auto rounded-xl border border-[var(--border-default)] bg-[var(--bg-sidebar)] p-4 font-mono text-[12px] leading-relaxed text-[var(--text-subtle)]">
              <code>{`import "soodoh-ui/styles.css";

.tactile-btn, .tactile-btn-primary, .tactile-btn-soft, .tactile-btn-accent
.soodoh-menu, .soodoh-menu-item, .soodoh-menu-divider
.trace-accordion[data-open="true"], .trace-shimmer
.apple-press, .apple-press-soft, html.theme-transitioning`}</code>
            </pre>
          </div>
        </section>
      </main>
    </div>
  );
}
