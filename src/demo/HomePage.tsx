import React, { useState } from 'react';
import {
  ArrowRight,
  Brain,
  Check,
  Copy,
  Cpu,
  Globe,
  Layers,
  Lock,
  ShieldCheck,
  Terminal,
  Zap,
} from 'lucide-react';
import {
  ActionApprovalCard,
  Button,
  ChatComposer,
  CodeBlock,
  DarkBand,
  DataTable,
  EndpointTile,
  HeroSection,
  LocalRuntimeStatus,
  MemoryLayerCard,
  PillarShowcase,
  SegmentedControl,
  SiteFooter,
  SoodohLogo,
  SoodohMark,
  SuggestionList,
  SurfaceCard,
  Switch,
  TemporaryChatIcon,
  TerminalBlock,
  Toast,
  WORK_SUGGESTIONS,
  CODE_SUGGESTIONS,
  type ApprovalStatus,
  type CodeModelId,
  type DataTableColumn,
  type ModelId,
  type ThemePreference,
} from '../lib/index';
import { DemoHeader } from './DemoHeader';

interface BenchmarkRow {
  id: string;
  suite: string;
  metric: string;
  result: string;
  overhead: string;
  status: string;
}

const BENCHMARKS: BenchmarkRow[] = [
  {
    id: 'torture',
    suite: 'Adversarial Torture (60)',
    metric: 'False Memory Rate',
    result: '0.0% (60/60)',
    overhead: 'F1 1.00',
    status: 'PASS',
  },
  {
    id: 'retrieval',
    suite: 'SQLite FTS5 Retrieval',
    metric: 'Pre-Turn Context',
    result: '< 2 ms (30–50 tok)',
    overhead: '98% Saved',
    status: 'PASS',
  },
  {
    id: 'observer',
    suite: 'Adaptive Observer Gate',
    metric: '0-Token CPU Turns',
    result: '60.0% Bypass',
    overhead: '31.2 tok/turn',
    status: 'PASS',
  },
  {
    id: 'duckdb-scale',
    suite: '5,000,000-Node Graph',
    metric: 'Active Python RAM',
    result: '294.11 MB (+49.6 MB)',
    overhead: 'Constant Mem',
    status: 'PASS',
  },
  {
    id: 'suite',
    suite: 'FastAPI Master Suite',
    metric: '36 Regression Checks',
    result: '100.0% (1.98s)',
    overhead: '0 Failures',
    status: 'PASS',
  },
];

const INSTALL_SNIPPET = `# 1. Bootstrap native desktop shell, llama.cpp & SearXNG
uv run soodoh install && uv run soodoh

# 2. Or drop Soodoh UI components into any React frontend
import {
  ActionApprovalCard,
  MemoryLayerCard,
  LocalRuntimeStatus,
  ChatComposer,
} from "soodoh-ui";
import "soodoh-ui/styles.css";`;

const ARIA_SAMPLE = `[1] h1 "Q4 Quarterly Filing — Holdings"
[2] button "Download Balance Sheet (PDF)"
[3] textbox "Filter symbol" (placeholder="e.g. NVDA")
[4] link "Segment Revenue Notes" -> /filings/q4/notes`;

const RAW_DOM_SAMPLE = `<div class="header-wrap_93x flex items-center justify-between px-4">
  <script async src="/chunk-vendor.89f2a.js"></script>
  <nav aria-hidden="true" class="promo-ribbon_22b">...</nav>
  <!-- 39,200 tokens of wrapper divs, CSS-in-JS & tracker scripts -->
</div>`;

const TERMINAL_PRESETS = {
  check: {
    cmd: 'uv run soodoh check',
    duration: '0.18s',
    cwd: '~/Soodoh-local',
    out: `[check] Python 3.14 + uv runtime .................. ok\n[check] SQLite FTS5 (mmap 64MB) + DuckDB OLAP ..... ok\n[check] llama-server 127.0.0.1:8080 ............... connected\n[check] Chromium CDP :9222 (ARIA ~800 tok tree) ... ready\n✓ All pre-flight workstation checks passed`,
  },
  tests: {
    cmd: 'uv run python -m src.memory.tests.test_torture_benchmark',
    duration: '1.98s',
    cwd: '~/Soodoh-local',
    out: `================================================================\nRUNNING ADVERSARIAL TORTURE BENCHMARK (60 Scenarios)\n================================================================\nOverall Accuracy:                   60/60 (100.0%)\nFalse Memory Rate (Hallucinations):  0/60 (0.0%)\nNEW_RULE (F1 1.00) | PREFERENCE_OVERRIDE (F1 1.00) | NO_EVENT (F1 1.00)\n✓ Master Regression Suite: 36/36 PASS`,
  },
  paths: {
    cmd: 'uv run soodoh paths',
    duration: '0.04s',
    cwd: '~/Soodoh-local',
    out: `SOODOH_DATA_DIR   ~/.local/share/soodoh  (or %LOCALAPPDATA%\\Soodoh)\nMEMORY_DB         ~/.local/share/soodoh/knowledge/brain.db\nCONFIG_FILE       ~/.config/soodoh/config.json\nLLAMA_SERVER_BIN  discovered in DATA_ROOT/llama.cpp -> PATH`,
  },
} as const;

export interface HomePageProps {
  theme: ThemePreference;
  onThemeChange: (next: ThemePreference) => void;
  onNavigate: (path: string, initialPrompt?: string) => void;
}

export function HomePage({ theme, onThemeChange, onNavigate }: HomePageProps) {
  const [heroPrompt, setHeroPrompt] = useState('');
  const [heroModel, setHeroModel] = useState<ModelId>('fast');
  const [heroCodeModel, setHeroCodeModel] = useState<CodeModelId>('soodoh-flash');
  const [heroTools, setHeroTools] = useState<string[]>(['web']);
  const [pillarSurface, setPillarSurface] = useState<'work' | 'code'>('work');

  const [archMode, setArchMode] = useState<'sfa' | 'bloated'>('sfa');
  const [termTab, setTermTab] = useState<'check' | 'tests' | 'paths'>('check');
  const [zeroRetention, setZeroRetention] = useState(true);
  const [activeTier, setActiveTier] = useState<'fast' | 'mid' | 'long' | 'reasoning' | 'memory'>('fast');
  const [vramPurge, setVramPurge] = useState(true);
  const [hitlStatus, setHitlStatus] = useState<ApprovalStatus>('pending');
  const [toastMsg, setToastMsg] = useState('');

  const toggleTool = (id: string) =>
    setHeroTools((prev) => (prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]));

  const copyCli = async () => {
    try {
      await navigator.clipboard.writeText('uv run soodoh install && uv run soodoh');
    } catch {
      /* noop */
    }
    setToastMsg('Copied: uv run soodoh install && uv run soodoh');
  };

  const benchmarkCols: DataTableColumn<BenchmarkRow>[] = [
    {
      key: 'suite',
      header: 'Benchmark Suite',
      widthClass: 'w-[28%]',
      render: (r) => <span className="font-medium text-[var(--text-default)]">{r.suite}</span>,
    },
    {
      key: 'metric',
      header: 'Target Metric',
      widthClass: 'w-[20%]',
      render: (r) => <span className="text-[var(--text-subtle)]">{r.metric}</span>,
    },
    {
      key: 'result',
      header: 'Measured',
      widthClass: 'w-[22%]',
      render: (r) => <span className="font-mono text-xs text-[var(--text-default)]">{r.result}</span>,
    },
    {
      key: 'overhead',
      header: 'Economics',
      widthClass: 'w-[18%]',
      render: (r) => (
        <span className="rounded bg-[var(--state-soft)] px-2 py-0.5 font-mono text-[11px] text-[var(--text-subtle)]">
          {r.overhead}
        </span>
      ),
    },
    {
      key: 'status',
      header: 'Status',
      widthClass: 'w-[12%]',
      align: 'right',
      render: (r) => (
        <span className="inline-flex items-center gap-1.5 font-mono text-xs font-medium text-[#16a34a] dark:text-[#4ade80]">
          <span className="size-1.5 rounded-full bg-current" />
          {r.status}
        </span>
      ),
    },
  ];

  const previewSuggestions = (pillarSurface === 'code' ? CODE_SUGGESTIONS : WORK_SUGGESTIONS)
    .slice(0, 3)
    .map((s) => ({ id: s.id, label: s.text, prompt: s.prompt }));

  const activeTerm = TERMINAL_PRESETS[termTab];

  return (
    <div className="min-h-dvh flex flex-col bg-[var(--bg-subtle)] text-[var(--text-default)]">
      <DemoHeader
        currentRoute="home"
        onNavigate={(p) => onNavigate(p)}
        theme={theme}
        onToggleTheme={() => onThemeChange(theme === 'dark' ? 'light' : 'dark')}
      />

      <main className="flex-1">
        {/* 1. Editorial Hero */}
        <HeroSection
          eyebrow="Soodoh v0.6 · System-First Cognitive Engine"
          headline="The model is a tool. Your workstation is the OS."
          subtitle="Most agent wrappers treat LLMs like an operating system—stuffing 40,000-token HTML DOMs and state into fragile prompts. Soodoh executes 9-layer SQLite + DuckDB memory, ARIA browser mapping, and shell safety deterministically on local silicon."
          actions={
            <div className="space-y-4 w-full">
              <div className="flex flex-wrap items-center gap-2.5">
                <Button
                  variant="primary"
                  size="lg"
                  trailingIcon={<ArrowRight className="size-4 stroke-[1.65]" />}
                  onClick={() => onNavigate('/chat')}
                >
                  Open Workspace
                </Button>
                <Button
                  variant="soft"
                  size="lg"
                  leadingIcon={<TemporaryChatIcon className="size-4 text-[#fa500f]" />}
                  onClick={() => onNavigate('/temporary')}
                >
                  Temporary Chat
                </Button>
                <Button variant="outline" size="lg" onClick={() => onNavigate('/components')}>
                  Explore UI
                </Button>
              </div>

              {/* Quick CLI pill */}
              <div className="inline-flex max-w-full items-center gap-2 rounded-lg border border-[var(--border-default)] bg-[var(--bg-default)] px-3 py-1.5">
                <Terminal className="size-3.5 shrink-0 stroke-[1.65] text-[#fa500f]" />
                <code className="truncate font-mono text-xs text-[var(--text-default)]">
                  uv run soodoh install &amp;&amp; uv run soodoh
                </code>
                <button
                  type="button"
                  onClick={copyCli}
                  aria-label="Copy install command"
                  className="ml-1 flex size-6 shrink-0 items-center justify-center rounded text-[var(--text-muted)] hover:bg-[var(--state-ghost-hover)] hover:text-[var(--text-default)] cursor-pointer"
                >
                  <Copy className="size-3.5 stroke-[1.65]" />
                </button>
              </div>
            </div>
          }
          media={
            <div className="overflow-hidden rounded-xl border border-[var(--border-default)] bg-[var(--bg-sidebar)]">
              <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[var(--border-default)] px-4 py-3 sm:px-5">
                <SoodohLogo size="sm" />
                <div className="w-[156px]">
                  <SegmentedControl
                    value={pillarSurface}
                    onChange={(v) => setPillarSurface(v as 'work' | 'code')}
                    options={[
                      { id: 'work', label: 'Work' },
                      { id: 'code', label: 'Code' },
                    ]}
                  />
                </div>
              </div>

              <div className="space-y-4 p-4 sm:p-6">
                <div className="flex items-center gap-3">
                  <SoodohMark className="w-[30px] h-[37px] shrink-0 text-[#fa500f]" />
                  <div className="min-w-0">
                    <div className="font-mono text-[11px] text-[var(--text-muted)]">
                      127.0.0.1:8000 · Local Data Root (~/.local/share/soodoh)
                    </div>
                    <div className="text-[17px] sm:text-[19px] font-normal tracking-[-0.02em] text-[var(--text-default)]">
                      {pillarSurface === 'code'
                        ? 'Ready to inspect repo & patch files.'
                        : 'Ask anything or press / for commands.'}
                    </div>
                  </div>
                </div>

                <ChatComposer
                  value={heroPrompt}
                  onChange={setHeroPrompt}
                  onSubmit={(prompt) => onNavigate('/chat', prompt)}
                  model={heroModel}
                  onModelChange={setHeroModel}
                  codeModel={heroCodeModel}
                  onCodeModelChange={setHeroCodeModel}
                  enabledTools={heroTools}
                  onToggleTool={toggleTool}
                  variant={pillarSurface}
                  placeholder={
                    pillarSurface === 'code'
                      ? 'Describe a refactor or inspect HITL diff...'
                      : 'Try /brief, /search, or send a prompt...'
                  }
                />

                <SuggestionList
                  mode={pillarSurface}
                  items={previewSuggestions}
                  onSelect={(item) => onNavigate('/chat', item.prompt ?? item.label)}
                />
              </div>

              <div className="flex flex-wrap items-center justify-between gap-2 border-t border-[var(--border-default)] bg-[var(--bg-subtle)] px-4 py-2.5 font-mono text-[11px] text-[var(--text-muted)] sm:px-5">
                <span>CPU Gate: 0.1ms · FTS5 &lt; 2ms</span>
                <span>RAM @ 5M nodes: 294 MB · CDP :9222</span>
              </div>
            </div>
          }
        />

        {/* 2. Interactive Architecture Comparison: System-First vs Prompt-Bloated */}
        <section className="border-b border-[var(--border-default)] bg-[var(--bg-default)]">
          <div className="mx-auto max-w-[1200px] px-4 sm:px-6 lg:px-8 py-14 sm:py-20 space-y-8">
            <div className="flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
              <div className="max-w-2xl space-y-2">
                <p className="font-mono text-[11px] font-medium uppercase tracking-[0.06em] text-[#fa500f]">
                  SYSTEM-FIRST ARCHITECTURE (SFA)
                </p>
                <h2 className="text-[26px] sm:text-[34px] leading-[1.15] font-normal tracking-[-0.02em] text-[var(--text-default)]">
                  98% fewer context tokens. Zero fragile prompt state.
                </h2>
                <p className="text-[14px] sm:text-[15px] leading-relaxed text-[var(--text-subtle)]">
                  Compare how a typical LLM-as-OS agent handles web pages and memory against
                  Soodoh’s deterministic 3-boundary pipeline: Discovery → Decision → Execution.
                </p>
              </div>

              <div className="w-full sm:w-[270px] shrink-0">
                <SegmentedControl
                  ariaLabel="Compare agent architecture"
                  value={archMode}
                  onChange={(v) => setArchMode(v as 'sfa' | 'bloated')}
                  options={[
                    { id: 'sfa', label: 'Soodoh SFA' },
                    { id: 'bloated', label: 'LLM-as-OS' },
                  ]}
                />
              </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
              {/* Hairline 3-Boundary Flow */}
              <div className="lg:col-span-7 overflow-hidden rounded-xl border border-[var(--border-default)] bg-[var(--bg-subtle)]">
                <div className="grid grid-cols-1 divide-y divide-[var(--border-default)]">
                  {[
                    {
                      step: '01 · DISCOVERY',
                      comp: archMode === 'sfa' ? 'SearXNG Meta-Search (<200ms)' : 'Unfiltered Full-Page Scrape',
                      detail:
                        archMode === 'sfa'
                          ? 'Ranks candidate URLs and snippets locally with zero browser tab overhead or ad-tracker noise.'
                          : 'Opens heavy headless tabs per query and ingests entire ad-ridden landing pages before ranking.',
                      metric: archMode === 'sfa' ? '0 Browser Tabs' : '6+ Idle Tabs',
                    },
                    {
                      step: '02 · DECISION',
                      comp: archMode === 'sfa' ? 'CPU Fast-Path + 5-Tier Router' : 'Monolithic Every-Turn Prompt',
                      detail:
                        archMode === 'sfa'
                          ? '0.1ms regex event detection intercepts 60% of turns at 0 memory LLM tokens; models are invoked strictly for synthesis.'
                          : 'Every casual turn burns ~400 ingestion tokens plus massive system directives (CRITICAL MANDATORY RULES...).',
                      metric: archMode === 'sfa' ? '31.2 tok/turn' : '~400 tok/turn',
                    },
                    {
                      step: '03 · EXECUTION',
                      comp: archMode === 'sfa' ? 'ARIA Tree (~800 tok) + BM25' : 'Raw HTML Soup (15k–40k tok)',
                      detail:
                        archMode === 'sfa'
                          ? 'CDP connects over port 9222 with semantic landmark trees and delta state diffs—so even 3B–8B local weights reason cleanly.'
                          : 'Dumps 20,000+ DOM tokens and inline scripts into context, causing small local models to overflow and hallucinate.',
                      metric: archMode === 'sfa' ? '~800 tokens' : '28,400 tokens',
                    },
                  ].map((row) => (
                    <div
                      key={row.step}
                      className="flex flex-col gap-2 p-4 sm:flex-row sm:items-start sm:justify-between sm:gap-4 sm:p-5"
                    >
                      <div className="min-w-0">
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="font-mono text-[11px] font-medium text-[#fa500f]">
                            {row.step}
                          </span>
                          <span className="text-[14.5px] font-medium text-[var(--text-default)]">
                            {row.comp}
                          </span>
                        </div>
                        <p className="mt-1 text-[13px] leading-relaxed text-[var(--text-subtle)]">
                          {row.detail}
                        </p>
                      </div>
                      <span className="shrink-0 self-start rounded bg-[var(--state-soft)] px-2 py-0.5 font-mono text-[11.5px] text-[var(--text-default)]">
                        {row.metric}
                      </span>
                    </div>
                  ))}
                </div>
              </div>

              {/* Token Payload Specimen */}
              <div className="min-w-0 lg:col-span-5 space-y-3">
                <CodeBlock
                  filename={archMode === 'sfa' ? 'cdp-aria-tree.yaml (~800 tok)' : 'raw-dom-dump.html (40k tok)'}
                  code={archMode === 'sfa' ? ARIA_SAMPLE : RAW_DOM_SAMPLE}
                />
                <div className="rounded-xl border border-[var(--border-default)] bg-[var(--bg-subtle)] px-4 py-3 text-xs text-[var(--text-subtle)]">
                  {archMode === 'sfa' ? (
                    <span className="flex items-center gap-2">
                      <ShieldCheck className="size-4 shrink-0 stroke-[1.65] text-[#1ea85f]" />
                      Works identically across 3B quantized llama.cpp weights or 70B models.
                    </span>
                  ) : (
                    <span className="flex items-center gap-2">
                      <Zap className="size-4 shrink-0 stroke-[1.65] text-[#f59e0b]" />
                      Context rot &amp; 95% wasted prefill tokens on HTML wrappers.
                    </span>
                  )}
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* 3. Cognitive Memory & Deterministic Safety Pillar Showcase */}
        <PillarShowcase
          eyebrow="COGNITIVE MEMORY & SAFETY"
          headline="Forgetting by design. Corroborated before belief."
          description="Soodoh separates tentative inferences from durable knowledge. Single observations start at 0.6 confidence and consolidate during the Dream Cycle only when independently corroborated (evidence >= 2)—eliminating hallucinated preferences."
          asideFooter={
            <div className="space-y-4">
              <div className="flex items-center justify-between gap-4 rounded-xl border border-[var(--border-default)] bg-[var(--bg-default)] p-4">
                <div className="flex items-center gap-3 min-w-0">
                  <Lock className="size-4 shrink-0 stroke-[1.65] text-[#fa500f]" />
                  <div className="min-w-0">
                    <div className="text-sm font-medium text-[var(--text-default)]">
                      Zero Cloud Phone-Home
                    </div>
                    <div className="truncate text-xs text-[var(--text-muted)]">
                      SOODOH_DATA_DIR outside repo (~/.local/share/soodoh)
                    </div>
                  </div>
                </div>
                <Switch
                  variant="emerald"
                  checked={zeroRetention}
                  onChange={setZeroRetention}
                  ariaLabel="Toggle zero cloud phone-home"
                />
              </div>

              <ActionApprovalCard
                toolName="shell.exec"
                command="uv run python -m src.memory.tests.test_torture_benchmark"
                reason="Destructive or shell operations emit an action_required gate and pause for explicit confirmation."
                status={hitlStatus}
                onApprove={(cmd) => {
                  setHitlStatus('approved');
                  setToastMsg(`Executed: ${cmd}`);
                }}
                onReject={() => {
                  setHitlStatus('rejected');
                  setToastMsg('Command aborted at HITL boundary');
                }}
              />
              {hitlStatus !== 'pending' && (
                <div className="flex justify-end">
                  <Button size="sm" variant="ghost" onClick={() => setHitlStatus('pending')}>
                    Reset HITL Demo
                  </Button>
                </div>
              )}
            </div>
          }
        >
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <SurfaceCard className="p-4 sm:p-5">
              <div className="flex items-center gap-2">
                <Brain className="size-4 stroke-[1.65] text-[#fa500f]" />
                <h3 className="text-[14.5px] font-medium text-[var(--text-default)]">
                  Candidate Gating &amp; Ebbinghaus Decay
                </h3>
              </div>
              <p className="mt-2 text-[13px] leading-relaxed text-[var(--text-subtle)]">
                Ephemeral context fades naturally while superseded rules archive into immutable L8/L9
                revisions—zero destructive erasures.
              </p>
            </SurfaceCard>

            <SurfaceCard className="p-4 sm:p-5">
              <div className="flex items-center gap-2">
                <Cpu className="size-4 stroke-[1.65] text-[#fa500f]" />
                <h3 className="text-[14.5px] font-medium text-[var(--text-default)]">
                  Constant-Space 5M Node Scaling
                </h3>
              </div>
              <p className="mt-2 text-[13px] leading-relaxed text-[var(--text-subtle)]">
                SQLite 64MB memory-mapped FTS5 + streaming DuckDB iterators keep active Python RAM
                at 294 MB from 1k to 5M+ nodes.
              </p>
            </SurfaceCard>
          </div>

          <MemoryLayerCard />

          {/* Interactive CLI Runner */}
          <div className="space-y-2.5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="font-mono text-[11px] uppercase tracking-[0.06em] text-[var(--text-muted)]">
                LOCAL WORKSTATION CLI
              </span>
              <div className="flex items-center gap-1">
                {(['check', 'tests', 'paths'] as const).map((id) => (
                  <button
                    key={id}
                    type="button"
                    onClick={() => setTermTab(id)}
                    className={`h-7 rounded-md px-2.5 font-mono text-xs transition-colors cursor-pointer ${
                      termTab === id
                        ? 'bg-[var(--state-soft)] font-medium text-[var(--text-default)]'
                        : 'text-[var(--text-muted)] hover:bg-[var(--state-ghost-hover)] hover:text-[var(--text-default)]'
                    }`}
                  >
                    soodoh {id}
                  </button>
                ))}
              </div>
            </div>
            <TerminalBlock
              command={activeTerm.cmd}
              duration={activeTerm.duration}
              cwd={activeTerm.cwd}
              output={activeTerm.out}
            />
          </div>
        </PillarShowcase>

        {/* 4. Dark Band: Native Supervisor & Surfaces */}
        <DarkBand
          eyebrow="NATIVE BLINK SHELL & ENDPOINTS"
          headline="One supervisor. Zero leaked daemons."
          action={
            <Button variant="accent" onClick={() => onNavigate('/components')}>
              Open Component Explorer
            </Button>
          }
        >
          <div className="space-y-6">
            <LocalRuntimeStatus
              activeTier={activeTier}
              onSelectTier={setActiveTier}
              vramPurgeOnExit={vramPurge}
              onToggleVramPurge={setVramPurge}
            />

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
              {[
                {
                  path: '/chat',
                  title: 'Soodoh Work & Code',
                  badge: 'Primary Shell',
                  description: 'Resizable sidebar, Work/Code surfaces, Context views, and thread history.',
                  icon: <Zap className="size-4 stroke-[1.65] text-[#fa500f]" />,
                },
                {
                  path: '/temporary',
                  title: 'Temporary Chat',
                  badge: 'Zero Persistence',
                  description: 'Isolated ephemeral session triggered via the dashed bubble control.',
                  icon: <TemporaryChatIcon className="size-4 text-[#fa500f]" />,
                },
                {
                  path: '/components',
                  title: 'UI Component Library',
                  badge: '45+ Exports',
                  description: 'Preview | Code workbenches for Agent, Chat, Marketing, and UI primitives.',
                  icon: <Layers className="size-4 stroke-[1.65] text-[#fa500f]" />,
                },
                {
                  path: '/design',
                  title: 'Design System',
                  badge: 'DESIGN.md',
                  description: 'Light/Dark custom properties, typography hierarchy, and mobile breakpoints.',
                  icon: <Globe className="size-4 stroke-[1.65] text-[#fa500f]" />,
                },
              ].map((card) => (
                <EndpointTile
                  key={card.path}
                  path={card.path}
                  title={card.title}
                  badge={card.badge}
                  description={card.description}
                  icon={card.icon}
                  onClick={() => onNavigate(card.path)}
                />
              ))}
            </div>
          </div>
        </DarkBand>

        {/* 5. Empirical Scorecards + SDK Installation */}
        <section className="mx-auto max-w-[1200px] px-4 sm:px-6 lg:px-8 py-14 sm:py-20">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
            <div className="min-w-0 lg:col-span-7 space-y-4">
              <h2 className="text-[24px] sm:text-[28px] font-normal tracking-[-0.02em] text-[var(--text-default)]">
                Empirical memory &amp; token benchmarks.
              </h2>
              <p className="text-sm text-[var(--text-subtle)]">
                Directly verified against <code className="font-mono">docs/BENCHMARKS.md</code> across
                adversarial torture scenarios, 5M-node memory stress tests, and observer token suppression.
              </p>

              <DataTable
                columns={benchmarkCols}
                rows={BENCHMARKS}
                getRowKey={(r) => r.id}
                onRowClick={() => onNavigate('/chat')}
                renderMobileCard={(r) => (
                  <div className="rounded-xl border border-[var(--border-default)] bg-[var(--bg-default)] p-3.5 space-y-1.5">
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-sm font-medium text-[var(--text-default)]">{r.suite}</span>
                      <span className="rounded bg-[var(--state-soft)] px-2 py-0.5 font-mono text-[11px] text-[var(--text-subtle)]">
                        {r.overhead}
                      </span>
                    </div>
                    <div className="flex flex-wrap items-center gap-2 text-xs text-[var(--text-muted)] font-mono">
                      <span>{r.metric}</span>
                      <span>·</span>
                      <span>{r.result}</span>
                    </div>
                  </div>
                )}
              />
            </div>

            <div className="min-w-0 lg:col-span-5 space-y-4">
              <h2 className="text-[24px] sm:text-[28px] font-normal tracking-[-0.02em] text-[var(--text-default)]">
                Run locally or reuse the UI SDK.
              </h2>
              <p className="text-sm text-[var(--text-subtle)]">
                One <code className="font-mono">uv</code> command builds and supervises Soodoh locally,
                while <code className="font-mono">soodoh-ui</code> exports every component cleanly.
              </p>
              <CodeBlock filename="install-and-import.tsx" code={INSTALL_SNIPPET} />
              <div className="flex items-center gap-2 text-xs text-[var(--text-muted)]">
                <Check className="size-3.5 shrink-0 stroke-[1.65] text-[#1ea85f]" />
                <span>MIT local agent · Standalone dist/styles.css + DESIGN.md included</span>
              </div>
            </div>
          </div>
        </section>
      </main>

      <SiteFooter
        tagline="Local-First Cognitive Research Engine · Soodoh ©2026"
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
