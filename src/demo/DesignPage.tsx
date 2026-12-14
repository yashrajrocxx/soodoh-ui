import React, { useState } from 'react';
import {
  ArrowRight,
  Check,
  Copy,
  Layers,
  Monitor,
  Palette,
  Smartphone,
  Sparkles,
  Tablet,
  Zap,
} from 'lucide-react';
import {
  Badge,
  Button,
  CodeBlock,
  DarkBand,
  DataTable,
  EndpointTile,
  HeroSection,
  LocalRuntimeStatus,
  PillarShowcase,
  SegmentedControl,
  SiteFooter,
  SoodohColorBars,
  SpectrumDivider,
  SurfaceCard,
  TemporaryChatIcon,
  Toast,
  type DataTableColumn,
  type ThemePreference,
} from '../lib/index';
import { DemoHeader } from './DemoHeader';

interface DesignPageProps {
  onNavigate: (path: string) => void;
  theme: ThemePreference;
  onThemeChange: (next: ThemePreference) => void;
}

const SPECTRUM_BARS = [
  { hex: '#ffaf01', label: 'Amber Sun', token: 'Spectrum 01' },
  { hex: '#ff8204', label: 'Warm Orange', token: 'Spectrum 02' },
  { hex: '#fa500f', label: 'Soodoh Signal', token: 'var(--brand-500)' },
  { hex: '#e51300', label: 'Crimson Spark', token: 'Spectrum 04' },
  { hex: '#c4001d', label: 'Deep Carmine', token: 'Spectrum 05' },
];

const SEMANTIC_TOKENS = [
  { token: '--bg-default', role: 'Primary chat & canvas background', light: '#ffffff', dark: '#161617' },
  { token: '--bg-subtle', role: 'Editorial page & recessed canvas surface', light: '#fbfbf8', dark: '#181819' },
  { token: '--bg-sidebar', role: 'Workspace sidebar & chrome rail', light: '#f8f8f4', dark: '#131314' },
  { token: '--bg-card', role: 'Elevated cards, modals & popovers', light: '#ffffff', dark: '#222224' },
  { token: '--bg-user-bubble', role: 'User prompt message pill', light: '#f1f1ec', dark: '#242426' },
  { token: '--border-default', role: 'Hairline & card borders', light: '#e5e5e1', dark: '#272729' },
  { token: '--border-darker', role: 'Interactive hover border emphasis', light: '#d4d4cf', dark: '#3a3a3e' },
  { token: '--text-default', role: 'Primary high-contrast copy', light: '#1a1a19', dark: '#f3f3f4' },
  { token: '--text-subtle', role: 'Secondary headings & body text', light: '#5c5c58', dark: '#d1d1d4' },
  { token: '--text-muted', role: 'Timestamps, hints & metadata', light: '#7c7c76', dark: '#8e8e93' },
  { token: '--state-soft', role: 'Active navigation pills & badges', light: '#ebebe8', dark: '#222224' },
  { token: '--brand-500', role: 'Signature Soodoh accent CTA & focus ring', light: '#fa500f', dark: '#fa500f' },
];

const BREAKPOINT_ROWS = [
  {
    id: 'phone',
    name: 'Phone',
    width: '390px (< 640px)',
    sidebar: 'Slide-over Sheet Drawer',
    tables: 'Stacked Surface Cards',
    padding: '16px (px-4)',
  },
  {
    id: 'tablet',
    name: 'Tablet',
    width: '820px (640px–1023px)',
    sidebar: 'Compact Drawer / Rail',
    tables: 'Fluid Multi-Column',
    padding: '24px (px-6)',
  },
  {
    id: 'desktop',
    name: 'Desktop',
    width: '1440px (≥ 1024px)',
    sidebar: 'Resizable Dock (180–480px)',
    tables: 'Fixed Multi-Column Grid',
    padding: '32px (px-8)',
  },
];

const DESIGN_USAGE = `/* Import standalone compiled stylesheet in any React app */
import "soodoh-ui/styles.css";

/* Toggle Dark Theme on <html> */
document.documentElement.classList.toggle("dark", isDark);`;

const SECTIONS = [
  { id: 'design-colors', label: '01 · Color Tokens' },
  { id: 'design-type', label: '02 · Typography' },
  { id: 'design-elevation', label: '03 · Shadows & Motion' },
  { id: 'design-responsive', label: '04 · Breakpoints' },
  { id: 'design-agent', label: '05 · Local Agent Rules' },
];

export function DesignPage({ onNavigate, theme, onThemeChange }: DesignPageProps) {
  const onToggleTheme = () => onThemeChange(theme === 'dark' ? 'light' : 'dark');
  const [toastMsg, setToastMsg] = useState('');
  const [copiedKey, setCopiedKey] = useState<string | null>(null);
  const [viewportMode, setViewportMode] = useState<'phone' | 'tablet' | 'desktop'>('desktop');
  const [focusDemo, setFocusDemo] = useState(false);

  const copyValue = async (text: string, label: string) => {
    try {
      await navigator.clipboard.writeText(text);
    } catch {
      /* noop */
    }
    setCopiedKey(label);
    setToastMsg(`Copied ${label}`);
    window.setTimeout(() => setCopiedKey(null), 1500);
  };

  const scrollTo = (id: string) => {
    document.getElementById(id)?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  const tokenCols: DataTableColumn<(typeof SEMANTIC_TOKENS)[number]>[] = [
    {
      key: 'token',
      header: 'CSS Custom Property',
      widthClass: 'w-[25%]',
      render: (r) => (
        <button
          type="button"
          onClick={() => copyValue(`var(${r.token})`, r.token)}
          className="inline-flex items-center gap-1.5 rounded bg-[var(--state-soft)] px-2 py-0.5 font-mono text-xs text-[var(--text-default)] hover:bg-[var(--state-soft-hover)] cursor-pointer"
        >
          <span>{r.token}</span>
          {copiedKey === r.token ? (
            <Check className="size-3 text-emerald-500" />
          ) : (
            <Copy className="size-3 text-[var(--text-muted)]" />
          )}
        </button>
      ),
    },
    {
      key: 'role',
      header: 'Semantic Purpose',
      widthClass: 'w-[41%]',
      render: (r) => <span className="text-[var(--text-subtle)]">{r.role}</span>,
    },
    {
      key: 'light',
      header: 'Light',
      widthClass: 'w-[17%]',
      render: (r) => (
        <span className="inline-flex items-center gap-2 font-mono text-xs text-[var(--text-default)]">
          <span
            className="size-3.5 rounded border border-[var(--border-darker)]"
            style={{ backgroundColor: r.light }}
          />
          {r.light}
        </span>
      ),
    },
    {
      key: 'dark',
      header: 'Dark',
      widthClass: 'w-[17%]',
      render: (r) => (
        <span className="inline-flex items-center gap-2 font-mono text-xs text-[var(--text-default)]">
          <span
            className="size-3.5 rounded border border-[var(--border-darker)]"
            style={{ backgroundColor: r.dark }}
          />
          {r.dark}
        </span>
      ),
    },
  ];

  const bpCols: DataTableColumn<(typeof BREAKPOINT_ROWS)[number]>[] = [
    {
      key: 'name',
      header: 'Class',
      render: (r) => <span className="font-medium text-[var(--text-default)]">{r.name}</span>,
    },
    {
      key: 'width',
      header: 'Viewport Range',
      render: (r) => <span className="font-mono text-xs text-[var(--text-subtle)]">{r.width}</span>,
    },
    {
      key: 'sidebar',
      header: 'Navigation Chrome',
      render: (r) => <span className="text-[var(--text-subtle)]">{r.sidebar}</span>,
    },
    {
      key: 'tables',
      header: 'DataDisplay',
      render: (r) => <span className="text-[var(--text-subtle)]">{r.tables}</span>,
    },
    {
      key: 'padding',
      header: 'Gutter',
      align: 'right',
      render: (r) => <Badge variant="neutral">{r.padding}</Badge>,
    },
  ];

  return (
    <div className="min-h-screen bg-[var(--bg-subtle)] text-[var(--text-default)]">
      <DemoHeader currentRoute="design" onNavigate={onNavigate} theme={theme} onToggleTheme={onToggleTheme} />

      <main>
        {/* Editorial Hero */}
        <HeroSection
          eyebrow="SOODOH DESIGN SYSTEM · FOUNDATIONS"
          headline={
            <>
              Warm paper clarity.
              <br />
              Exact semantic rigor.
            </>
          }
          subtitle="Soodoh pairs quiet #fbfbf8 warm-neutral paper and ink hierarchy in Light mode with deep #161617 / #222224 surfaces in Dark mode—anchored by #fa500f signal orange."
          actions={
            <div className="flex flex-wrap items-center gap-2.5">
              <Button variant="primary" size="lg" onClick={onToggleTheme}>
                Switch to {theme === 'dark' ? 'Light' : 'Dark'}
              </Button>
              <Button
                variant="outline"
                size="lg"
                trailingIcon={<ArrowRight className="size-4 stroke-[1.65]" />}
                onClick={() => onNavigate('/components')}
              >
                Browse Components
              </Button>
            </div>
          }
          media={
            <div className="overflow-hidden rounded-xl border border-[var(--border-default)] bg-[var(--bg-default)]">
              <div className="flex items-center justify-between border-b border-[var(--border-default)] px-4 py-3">
                <div className="flex items-center gap-2">
                  <Palette className="size-4 stroke-[1.65] text-[#fa500f]" />
                  <span className="font-mono text-xs font-medium text-[var(--text-default)]">
                    Active Theme: {theme.toUpperCase()}
                  </span>
                </div>
                <SoodohColorBars />
              </div>
              <div className="bg-[var(--bg-subtle)] p-4">
                <CodeBlock filename="tokens-setup.css" code={DESIGN_USAGE} />
              </div>
              <SpectrumDivider height="xs" />
            </div>
          }
        />

        {/* Two-Column Body: Phone/Tablet Jump Strip + Sticky Section Rail + Spec Blocks */}
        <div className="mx-auto max-w-[1200px] px-4 py-8 sm:px-6 sm:py-12 lg:px-8 lg:py-16">
          {/* Phone & Tablet Quick Jump Strip */}
          <div className="mb-6 flex items-center gap-2 overflow-x-auto pb-1 lg:hidden soodoh-scrollbar">
            {SECTIONS.map((s) => (
              <button
                key={`mob-${s.id}`}
                type="button"
                onClick={() => scrollTo(s.id)}
                className="shrink-0 rounded-lg border border-[var(--border-default)] bg-[var(--bg-card)] px-3 py-1.5 text-xs font-medium text-[var(--text-subtle)] hover:text-[var(--text-default)]"
              >
                {s.label}
              </button>
            ))}
          </div>

          <div className="flex items-start gap-8">
            <aside className="hidden w-[220px] shrink-0 lg:sticky lg:top-[84px] lg:block">
              <div className="rounded-2xl border border-[var(--border-default)] bg-[var(--bg-card)] p-3">
                <p className="px-2.5 pb-2 font-mono text-[11px] uppercase tracking-[0.06em] text-[var(--text-muted)]">
                  DESIGN SPEC
                </p>
                <nav aria-label="Design system sections" className="space-y-0.5">
                  {SECTIONS.map((s) => (
                    <button
                      key={s.id}
                      type="button"
                      onClick={() => scrollTo(s.id)}
                      className="flex w-full items-center justify-between rounded-lg px-2.5 py-2 text-left text-[13px] font-medium text-[var(--text-subtle)] transition-colors hover:bg-[var(--state-ghost-hover)] hover:text-[var(--text-default)] cursor-pointer"
                    >
                      <span>{s.label}</span>
                    </button>
                  ))}
                </nav>
              </div>
            </aside>

            <div className="min-w-0 flex-1 space-y-16">
              {/* 01. Color Tokens */}
              <section id="design-colors" className="scroll-mt-24 space-y-6">
                <div className="flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
                  <div>
                    <Badge variant="orange">01 · Color System</Badge>
                    <h2 className="mt-2 text-[28px] sm:text-[34px] font-normal tracking-[-0.02em] text-[var(--text-default)]">
                      Spectrum &amp; Semantic Tokens
                    </h2>
                  </div>
                  <p className="text-xs text-[var(--text-muted)]">Click any swatch or token name to copy.</p>
                </div>

                {/* 5-bar Warm Spectrum Swatches */}
                <div className="grid grid-cols-1 gap-3 sm:grid-cols-5">
                  {SPECTRUM_BARS.map((bar) => (
                    <button
                      key={bar.hex}
                      type="button"
                      onClick={() => copyValue(bar.hex, bar.hex)}
                      className="group overflow-hidden rounded-xl border border-[var(--border-default)] bg-[var(--bg-card)] text-left transition-all hover:border-[var(--border-darker)] cursor-pointer"
                    >
                      <div className="h-14 w-full" style={{ backgroundColor: bar.hex }} />
                      <div className="p-3">
                        <div className="flex items-center justify-between">
                          <span className="font-mono text-xs font-medium text-[var(--text-default)]">{bar.hex}</span>
                          <Copy className="size-3 text-[var(--text-muted)] opacity-0 transition-opacity group-hover:opacity-100" />
                        </div>
                        <p className="mt-0.5 text-[11.5px] text-[var(--text-subtle)]">{bar.label}</p>
                        <p className="font-mono text-[10.5px] text-[var(--text-muted)]">{bar.token}</p>
                      </div>
                    </button>
                  ))}
                </div>

                <DataTable
                  columns={tokenCols}
                  rows={SEMANTIC_TOKENS}
                  getRowKey={(r) => r.token}
                  renderMobileCard={(r) => (
                    <div className="rounded-xl border border-[var(--border-default)] bg-[var(--bg-card)] p-3.5 space-y-2">
                      <div className="flex items-center justify-between">
                        <button
                          type="button"
                          onClick={() => copyValue(`var(${r.token})`, r.token)}
                          className="font-mono text-xs font-medium text-[var(--text-default)]"
                        >
                          {r.token}
                        </button>
                        <div className="flex items-center gap-1.5">
                          <span className="size-3.5 rounded border border-[var(--border-darker)]" style={{ backgroundColor: r.light }} />
                          <span className="size-3.5 rounded border border-[var(--border-darker)]" style={{ backgroundColor: r.dark }} />
                        </div>
                      </div>
                      <p className="text-xs text-[var(--text-subtle)]">{r.role}</p>
                    </div>
                  )}
                />
              </section>

              {/* 02. Typography */}
              <section id="design-type" className="scroll-mt-24 space-y-6">
                <div>
                  <Badge variant="neutral">02 · Typography</Badge>
                  <h2 className="mt-2 text-[28px] sm:text-[34px] font-normal tracking-[-0.02em] text-[var(--text-default)]">
                    Inter Editorial &amp; JetBrains Mono
                  </h2>
                  <p className="mt-1 text-sm text-[var(--text-subtle)]">
                    Display headings favor tight tracking (`-0.03em`) with balanced line weight, while UI controls rely on `13.5px–15px` crisp legibility.
                  </p>
                </div>

                <div className="grid grid-cols-1 gap-4">
                  {[
                    {
                      tag: 'Hero Display · 52px / -0.03em',
                      sample: 'Work with Soodoh.',
                      cls: 'text-[34px] sm:text-[48px] leading-[1.06] font-normal tracking-[-0.03em]',
                    },
                    {
                      tag: 'Section Title · 36px / -0.02em',
                      sample: 'Every component built to reuse cleanly.',
                      cls: 'text-[26px] sm:text-[34px] leading-[1.15] font-normal tracking-[-0.02em]',
                    },
                    {
                      tag: 'Body Prose · 15.5px / 1.65',
                      sample: 'Warm paper contrast preserves reading stamina during long AI architecture and debugging sessions.',
                      cls: 'text-[15.5px] leading-[1.65] text-[var(--text-subtle)]',
                    },
                    {
                      tag: 'Monospace Meta · JetBrains Mono 12.5px',
                      sample: 'npm run package && npx tsc --noEmit  // 0 errors',
                      cls: 'font-mono text-[12.5px] text-[var(--text-default)] bg-[var(--state-soft)] rounded-lg px-3 py-2',
                    },
                  ].map((item) => (
                    <SurfaceCard key={item.tag}>
                      <span className="font-mono text-[11px] uppercase tracking-[0.06em] text-[var(--text-muted)]">
                        {item.tag}
                      </span>
                      <p className={`mt-2 ${item.cls}`}>{item.sample}</p>
                    </SurfaceCard>
                  ))}
                </div>
              </section>

              {/* 03. Elevation, Hairlines & Motion */}
              <section id="design-elevation" className="scroll-mt-24 space-y-6">
                <PillarShowcase
                  eyebrow="03 · TACTILE ELEVATION"
                  headline="Shadows only where focus demands lift."
                  description="Most Soodoh cards sit flat on warm paper using 0.5px–1px hairline borders. Only active composers, focused omniboxes, and floating menus cast soft ambient shadow."
                  className="px-0 py-0 sm:py-0"
                  asideFooter={
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() => setFocusDemo((v) => !v)}
                    >
                      Toggle {focusDemo ? 'Resting' : 'Focused'} Shadow
                    </Button>
                  }
                >
                  <div className="space-y-4">
                    <div
                      className={`rounded-[20px] border border-[var(--border-default)] bg-[var(--bg-card)] p-5 transition-all duration-200 ${
                        focusDemo ? 'soodoh-composer-shadow-focus border-[#fa500f]/45' : 'soodoh-composer-shadow'
                      }`}
                    >
                      <div className="flex items-center justify-between">
                        <span className="text-sm font-medium text-[var(--text-default)]">
                          {focusDemo ? '.soodoh-composer-shadow-focus' : '.soodoh-composer-shadow'}
                        </span>
                        <Badge variant={focusDemo ? 'orange' : 'neutral'}>
                          {focusDemo ? 'Focused State' : 'Resting State'}
                        </Badge>
                      </div>
                      <p className="mt-2 text-xs text-[var(--text-subtle)]">
                        Toggle via the button to preview warm ring expansion without layout shift.
                      </p>
                    </div>

                    <SurfaceCard>
                      <span className="font-mono text-xs text-[#fa500f]">Motion Guideline</span>
                      <p className="mt-1.5 text-sm text-[var(--text-default)] font-medium">
                        GPU transforms + zero sidebar layoutId collisions
                      </p>
                      <p className="mt-1 text-xs text-[var(--text-subtle)]">
                        Sliding pills like SegmentedControl animate purely via CSS `translateX` on `cubic-bezier(0.22, 1, 0.36, 1)` so collapsible sidebars never clip or flicker.
                      </p>
                    </SurfaceCard>
                  </div>
                </PillarShowcase>
              </section>

              {/* 04. Responsive Grid & Breakpoints */}
              <section id="design-responsive" className="scroll-mt-24 space-y-6">
                <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
                  <div>
                    <Badge variant="blue">04 · Responsive Layout</Badge>
                    <h2 className="mt-2 text-[28px] sm:text-[34px] font-normal tracking-[-0.02em] text-[var(--text-default)]">
                      Engineered for Phone, Tablet &amp; Desktop
                    </h2>
                  </div>
                  <div className="w-[240px]">
                    <SegmentedControl
                      ariaLabel="Breakpoint preview"
                      value={viewportMode}
                      onChange={(v) => setViewportMode(v as 'phone' | 'tablet' | 'desktop')}
                      options={[
                        { id: 'phone', label: '390' },
                        { id: 'tablet', label: '820' },
                        { id: 'desktop', label: '1440' },
                      ]}
                    />
                  </div>
                </div>

                {/* Live Mini Blueprint Visualizer */}
                <SurfaceCard className="p-5">
                  <div className="flex items-center justify-between border-b border-[var(--border-default)] pb-3 mb-4">
                    <div className="flex items-center gap-2 text-sm font-medium text-[var(--text-default)]">
                      {viewportMode === 'phone' ? (
                        <Smartphone className="size-4 text-[#fa500f]" />
                      ) : viewportMode === 'tablet' ? (
                        <Tablet className="size-4 text-[#fa500f]" />
                      ) : (
                        <Monitor className="size-4 text-[#fa500f]" />
                      )}
                      <span>
                        {viewportMode === 'phone'
                          ? 'Phone Blueprint (390 × 844)'
                          : viewportMode === 'tablet'
                            ? 'Tablet Blueprint (820 × 1180)'
                            : 'Desktop Blueprint (1440 × 900)'}
                      </span>
                    </div>
                    <Badge variant="green" dot>
                      Zero Overflow Verified
                    </Badge>
                  </div>

                  <div className="mx-auto overflow-hidden rounded-xl border border-[var(--border-default)] bg-[var(--bg-subtle)] p-4 transition-all"
                    style={{ maxWidth: viewportMode === 'phone' ? 320 : viewportMode === 'tablet' ? 520 : '100%' }}
                  >
                    <div className="flex h-36 gap-3">
                      {viewportMode === 'desktop' && (
                        <div className="w-40 shrink-0 rounded-lg border border-[var(--border-default)] bg-[var(--bg-sidebar)] p-2.5 flex flex-col justify-between">
                          <span className="font-mono text-[10px] text-[var(--text-muted)]">SIDEBAR 260px</span>
                          <span className="rounded bg-[var(--state-soft)] px-2 py-1 text-[10px]">Active Thread</span>
                        </div>
                      )}
                      <div className="flex flex-1 flex-col justify-between rounded-lg border border-[var(--border-default)] bg-[var(--bg-default)] p-3">
                        <div className="flex items-center justify-between">
                          <span className="font-mono text-[10px] text-[var(--text-muted)]">
                            {viewportMode === 'desktop' ? 'CANVAS' : 'DRAWER + CANVAS'}
                          </span>
                          <TemporaryChatIcon className="size-3.5 text-[#fa500f]" />
                        </div>
                        <div className="h-8 rounded-lg border border-[var(--border-default)] bg-[var(--bg-card)] px-2.5 flex items-center text-[11px] text-[var(--text-muted)]">
                          Ask Soodoh anything...
                        </div>
                      </div>
                    </div>
                  </div>
                </SurfaceCard>

                <DataTable
                  columns={bpCols}
                  rows={BREAKPOINT_ROWS}
                  getRowKey={(r) => r.id}
                  renderMobileCard={(r) => (
                    <div className="rounded-xl border border-[var(--border-default)] bg-[var(--bg-card)] p-3.5 space-y-1">
                      <div className="flex items-center justify-between">
                        <span className="text-sm font-medium text-[var(--text-default)]">{r.name}</span>
                        <Badge variant="neutral">{r.width}</Badge>
                      </div>
                      <p className="text-xs text-[var(--text-subtle)]">{r.sidebar}</p>
                    </div>
                  )}
                />
              </section>

              {/* 05. Local Soodoh Agent UI Rules */}
              <section id="design-agent" className="scroll-mt-24 space-y-6">
                <div>
                  <Badge variant="orange">05 · Local Agent Invariants</Badge>
                  <h2 className="mt-2 text-[28px] sm:text-[34px] font-normal tracking-[-0.02em] text-[var(--text-default)]">
                    Built for Deterministic Local Software
                  </h2>
                  <p className="mt-1 text-sm text-[var(--text-subtle)]">
                    Every panel inside Soodoh Local obeys zero-hardcoded-color variable tokens, instant keyboard HITL confirmations, and compact micro-latencies.
                  </p>
                </div>

                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <SurfaceCard>
                    <Badge variant="orange">HITL Safety Contract</Badge>
                    <h3 className="mt-3 text-base font-medium text-[var(--text-default)]">
                      Destructive Actions Pause Explicitly
                    </h3>
                    <p className="mt-1.5 text-xs leading-relaxed text-[var(--text-subtle)]">
                      Shell commands and filesystem mutations render inline via ActionApprovalCard with editable arguments before POSTing to `/api/v2/chat/approve_action`.
                    </p>
                  </SurfaceCard>
                  <SurfaceCard>
                    <Badge variant="green" dot>
                      Token Discipline
                    </Badge>
                    <h3 className="mt-3 text-base font-medium text-[var(--text-default)]">
                      &lt; 2ms Cognitive Retrieval Budget
                    </h3>
                    <p className="mt-1.5 text-xs leading-relaxed text-[var(--text-subtle)]">
                      MemoryLayerCard surfaces L1–L9 provenance, confidence gating (`&gt;= 0.6` -&gt; consolidated at `evidence_count &gt;= 2`), and DuckDB/FTS5 latencies without bloat.
                    </p>
                  </SurfaceCard>
                </div>

                <LocalRuntimeStatus />
              </section>
            </div>
          </div>
        </div>

        {/* Bottom Dark Band */}
        <DarkBand
          eyebrow="START IMPLEMENTING"
          headline="Put the design system to work."
          action={
            <Button variant="accent" onClick={() => onNavigate('/components')}>
              Explore Components
            </Button>
          }
        >
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
            <EndpointTile
              path="/components"
              title="Components Explorer"
              badge="45+ Exports"
              description="Copy interactive JSX snippets and live test every Soodoh UI module."
              icon={<Layers className="size-4 text-[#fa500f]" />}
              onClick={() => onNavigate('/components')}
            />
            <EndpointTile
              path="/chat"
              title="Soodoh Chat"
              badge="Reference App"
              description="Production workspace assembling all tokens, hover chrome, and drawers."
              icon={<Zap className="size-4 text-[#fa500f]" />}
              onClick={() => onNavigate('/chat')}
            />
            <EndpointTile
              path="/temporary"
              title="Temporary Chat"
              badge="Ephemeral"
              description="Dedicated non-persisted prompt session with dashed bubble icon."
              icon={<TemporaryChatIcon className="size-4 text-[#fa500f]" />}
              onClick={() => onNavigate('/temporary')}
            />
          </div>
        </DarkBand>
      </main>

      <SiteFooter
        tagline="Soodoh Design System · Specification v0.2"
        onNavigate={onNavigate}
        links={[
          { id: 'home', label: 'Home', href: '/' },
          { id: 'chat', label: 'Chat', href: '/chat' },
          { id: 'temporary', label: 'Temporary Chat', href: '/temporary' },
          { id: 'components', label: 'Components', href: '/components' },
          { id: 'design', label: 'Design System', href: '/design' },
        ]}
      />

      <Toast open={Boolean(toastMsg)} message={toastMsg} onClose={() => setToastMsg('')} />
    </div>
  );
}
