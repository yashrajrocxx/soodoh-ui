import React, { useMemo, useState } from 'react';
import {
  ArrowRight,
  Bot,
  Box,
  Check,
  Copy,
  Database,
  Layers,
  LayoutTemplate,
  MessageSquare,
  Plug,
  Search,
  Sparkles,
  Terminal,
  Zap,
} from 'lucide-react';
import {
  ActionApprovalCard,
  AppCard,
  AppsGridIcon,
  ArtifactDrawer,
  Badge,
  Button,
  ChatComposer,
  ChatMessageBubble,
  ChatTopBar,
  CodeBlock,
  CodeModelCubeIcon,
  ComponentWorkbench,
  ConnectorCard,
  ContextNodesIcon,
  DarkBand,
  DataTable,
  EmptyState,
  EndpointTile,
  FilterTabs,
  GoogleCalendarIcon,
  HeroSection,
  Input,
  KpiCard,
  LocalRuntimeStatus,
  MemoryLayerCard,
  Modal,
  PillarShowcase,
  PopoverMenu,
  ProseMarkdown,
  ScheduledTaskCard,
  SearchInput,
  SearchModal,
  SegmentedControl,
  SendArrowIcon,
  SettingsCard,
  SiteFooter,
  SiteNavbar,
  SkillRow,
  SoodohColorBars,
  SoodohLogo,
  SoodohMark,
  SpectrumDivider,
  SuggestionList,
  SurfaceCard,
  Switch,
  TemporaryChatIcon,
  TerminalBlock,
  Toast,
  ToolDisclosure,
  WORK_SUGGESTIONS,
  EXTRA_WORK_SUGGESTIONS,
  CODE_SUGGESTIONS,
  INITIAL_THREADS,
  type ApprovalStatus,
  type CodeModelId,
  type DataTableColumn,
  type ModelId,
  type SurfaceMode,
  type ThemePreference,
  type ButtonSize,
  type ButtonVariant,
  type ChatMessageItem,
} from '../lib/index';
import { DemoHeader } from './DemoHeader';

interface ComponentsPageProps {
  onNavigate: (path: string) => void;
  theme: ThemePreference;
  onThemeChange: (next: ThemePreference) => void;
}

type CategoryId =
  | 'all'
  | 'agent'
  | 'chat'
  | 'marketing'
  | 'workspace'
  | 'controls'
  | 'data'
  | 'overlays'
  | 'icons';

interface CatalogItem {
  id: string;
  title: string;
  category: Exclude<CategoryId, 'all'>;
}

const CATALOG_ITEMS: CatalogItem[] = [
  { id: 'comp-hitl', title: 'ActionApprovalCard (HITL)', category: 'agent' },
  { id: 'comp-memory', title: 'MemoryLayerCard (L1–L9)', category: 'agent' },
  { id: 'comp-runtime', title: 'LocalRuntimeStatus', category: 'agent' },
  { id: 'comp-terminal', title: 'TerminalBlock', category: 'agent' },
  { id: 'comp-composer', title: 'ChatComposer', category: 'chat' },
  { id: 'comp-bubble', title: 'ChatMessageBubble & Prose', category: 'chat' },
  { id: 'comp-suggestions', title: 'SuggestionList', category: 'chat' },
  { id: 'comp-topbar', title: 'ChatTopBar', category: 'chat' },
  { id: 'comp-tool', title: 'ToolDisclosure', category: 'chat' },
  { id: 'comp-workspace-cards', title: 'App, Task, Skill & Connector', category: 'workspace' },
  { id: 'comp-hero', title: 'HeroSection & Spectrum', category: 'marketing' },
  { id: 'comp-navbar-footer', title: 'SiteNavbar & SiteFooter', category: 'marketing' },
  { id: 'comp-pillar', title: 'PillarShowcase', category: 'marketing' },
  { id: 'comp-darkband', title: 'DarkBand & EndpointTile', category: 'marketing' },
  { id: 'comp-buttons', title: 'Button & Switch', category: 'controls' },
  { id: 'comp-inputs', title: 'Input & SearchInput', category: 'controls' },
  { id: 'comp-tabs', title: 'FilterTabs & SegmentedControl', category: 'controls' },
  { id: 'comp-badges-cards', title: 'Badge, KPI & SurfaceCard', category: 'data' },
  { id: 'comp-datatable', title: 'DataTable & CodeBlock', category: 'data' },
  { id: 'comp-empty', title: 'EmptyState', category: 'data' },
  { id: 'comp-overlays', title: 'Modal, Popover & Drawer', category: 'overlays' },
  { id: 'comp-icons', title: 'Brand & SoodohIcons', category: 'icons' },
];

const QUICK_IMPORT = `import {
  Button,
  ChatComposer,
  ChatMessageBubble,
  HeroSection,
  SiteNavbar,
  DarkBand,
} from "soodoh-ui";
import "soodoh-ui/styles.css";`;

const SAMPLE_TABLE_ROWS = [
  { id: 'r1', primitive: 'ChatComposer', group: 'Chat', size: '6.4 kB', status: 'Stable' },
  { id: 'r2', primitive: 'HeroSection', group: 'Marketing', size: '2.1 kB', status: 'Stable' },
  { id: 'r3', primitive: 'DataTable', group: 'Display', size: '3.2 kB', status: 'Stable' },
  { id: 'r4', primitive: 'ArtifactDrawer', group: 'Overlay', size: '2.8 kB', status: 'Stable' },
];

export function ComponentsPage({ onNavigate, theme, onThemeChange }: ComponentsPageProps) {
  const onToggleTheme = () => onThemeChange(theme === 'dark' ? 'light' : 'dark');
  const [category, setCategory] = useState<CategoryId>('all');
  const [search, setSearch] = useState('');
  const [activeAnchor, setActiveAnchor] = useState<string>('comp-composer');
  const [toastMsg, setToastMsg] = useState('');

  // Interactive workbench state — Chat
  const [composerSurface, setComposerSurface] = useState<SurfaceMode>('work');
  const [composerValue, setComposerValue] = useState('');
  const [workModel, setWorkModel] = useState<ModelId>('balanced');
  const [codeModel, setCodeModel] = useState<CodeModelId>('soodoh-coder-2');
  const [enabledTools, setEnabledTools] = useState<string[]>(['web']);
  const [demoMessages, setDemoMessages] = useState<ChatMessageItem[]>([
    {
      id: 'm1',
      role: 'user',
      content: 'Summarize the Soodoh spacing & elevation rules for popovers.',
      createdAt: '14:21',
    },
    {
      id: 'm2',
      role: 'assistant',
      content: `### Popover & Shadow Rules\n\nAll floating menus use crisp borders paired with warm tactile elevation:\n- Border: \`0.5px solid var(--border-default)\` inside \`var(--bg-card)\`\n- Composer glow: \`.soodoh-composer-shadow\`\n- Action chrome remains hidden until **hover or focus-within**.\n\n\`\`\`tsx\n<PopoverMenu trigger={<Button>Open</Button>} items={items} />\n\`\`\``,
      createdAt: '14:21',
      feedback: null,
    },
  ]);
  const [suggestionMode, setSuggestionMode] = useState<'work' | 'code'>('work');
  const [topBarCollapsed, setTopBarCollapsed] = useState(true);
  const [topBarPinned, setTopBarPinned] = useState(false);
  const [topBarTemp, setTopBarTemp] = useState(false);

  // Interactive workbench state — Local Agent
  const [hitlStatus, setHitlStatus] = useState<ApprovalStatus>('pending');
  const [runtimeTier, setRuntimeTier] = useState<'fast' | 'mid' | 'long' | 'reasoning' | 'memory'>('fast');
  const [vramPurge, setVramPurge] = useState(true);
  const [termStatus, setTermStatus] = useState<'running' | 'done' | 'failed'>('done');

  // Interactive workbench state — Workspace cards
  const [appInstalled, setAppInstalled] = useState(false);
  const [taskEnabled, setTaskEnabled] = useState(true);
  const [skillEnabled, setSkillEnabled] = useState(true);
  const [connectorState, setConnectorState] = useState<'connected' | 'needs_attention' | 'available'>(
    'needs_attention',
  );

  // Interactive workbench state — Controls & Overlays
  const [btnVariant, setBtnVariant] = useState<ButtonVariant>('primary');
  const [btnSize, setBtnSize] = useState<ButtonSize>('md');
  const [switchOn, setSwitchOn] = useState(true);
  const [inputVal, setInputVal] = useState('soodoh-ui-workspace');
  const [inputError, setInputError] = useState(false);
  const [searchInputVal, setSearchInputVal] = useState('');
  const [filterTabVal, setFilterTabVal] = useState('all');
  const [segVal, setSegVal] = useState('work');
  const [modalOpen, setModalOpen] = useState(false);
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [searchModalOpen, setSearchModalOpen] = useState(false);
  const [lastNavPreview, setLastNavPreview] = useState('/components');

  const notify = (msg: string) => setToastMsg(msg);

  const visibleIds = useMemo(() => {
    const q = search.trim().toLowerCase();
    return new Set(
      CATALOG_ITEMS.filter((item) => {
        const matchCat = category === 'all' || item.category === category;
        const matchSearch = !q || item.title.toLowerCase().includes(q) || item.category.includes(q);
        return matchCat && matchSearch;
      }).map((item) => item.id),
    );
  }, [category, search]);

  const show = (id: string) => visibleIds.has(id);

  const copyText = async (text: string, label: string) => {
    try {
      await navigator.clipboard.writeText(text);
    } catch {
      /* noop */
    }
    notify(`Copied ${label}`);
  };

  const scrollTo = (id: string) => {
    setActiveAnchor(id);
    const el = document.getElementById(id);
    if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  const tableCols: DataTableColumn<(typeof SAMPLE_TABLE_ROWS)[number]>[] = [
    {
      key: 'primitive',
      header: 'Component',
      render: (r) => <span className="font-medium text-[var(--text-default)]">{r.primitive}</span>,
    },
    {
      key: 'group',
      header: 'Package Area',
      render: (r) => <span className="text-[var(--text-subtle)]">{r.group}</span>,
    },
    {
      key: 'size',
      header: 'Gzipped',
      render: (r) => <span className="font-mono text-xs text-[var(--text-muted)]">{r.size}</span>,
    },
    {
      key: 'status',
      header: 'Status',
      align: 'right',
      render: (r) => (
        <Badge variant="green" dot>
          {r.status}
        </Badge>
      ),
    },
  ];

  const iconTiles = [
    { name: 'SoodohLogo', el: <SoodohLogo size="sm" showText={false} />, snippet: `<SoodohLogo size="md" />` },
    { name: 'SoodohMark', el: <SoodohMark className="size-6" />, snippet: `<SoodohMark className="size-6" />` },
    { name: 'SoodohColorBars', el: <SoodohColorBars />, snippet: `<SoodohColorBars />` },
    { name: 'TemporaryChatIcon', el: <TemporaryChatIcon className="size-5 text-[#fa500f]" />, snippet: `<TemporaryChatIcon className="size-4" />` },
    { name: 'AppsGridIcon', el: <AppsGridIcon className="size-5" />, snippet: `<AppsGridIcon className="size-4" />` },
    { name: 'ContextNodesIcon', el: <ContextNodesIcon className="size-5" />, snippet: `<ContextNodesIcon className="size-4" />` },
    { name: 'CodeModelCubeIcon', el: <CodeModelCubeIcon className="size-5 text-[#fa500f]" />, snippet: `<CodeModelCubeIcon className="size-4" />` },
    { name: 'GoogleCalendarIcon', el: <GoogleCalendarIcon className="size-5" />, snippet: `<GoogleCalendarIcon className="size-4" />` },
    { name: 'SendArrowIcon', el: <SendArrowIcon className="size-5" />, snippet: `<SendArrowIcon className="size-4" />` },
  ];

  return (
    <div className="min-h-screen bg-[var(--bg-subtle)] text-[var(--text-default)]">
      <DemoHeader currentRoute="components" onNavigate={onNavigate} theme={theme} onToggleTheme={onToggleTheme} />

      <main>
        {/* Editorial Studio Header */}
        <HeroSection
          eyebrow="SOODOH UI · EXTRACTED COMPONENT EXPLORER"
          headline={
            <>
              Every Soodoh primitive,
              <br />
              extracted &amp; ready to reuse.
            </>
          }
          subtitle="Browse interactive Preview and TSX Code tabs for every component from the homepage, AI chat workspace, and design system—ready to drop into your own React app."
          actions={
            <div className="flex flex-wrap items-center gap-2.5">
              <Button
                variant="primary"
                size="lg"
                leadingIcon={<Copy className="size-4 stroke-[1.65]" />}
                onClick={() => copyText(QUICK_IMPORT, 'import snippet')}
              >
                Copy Import
              </Button>
              <Button
                variant="outline"
                size="lg"
                trailingIcon={<ArrowRight className="size-4 stroke-[1.65]" />}
                onClick={() => onNavigate('/design')}
              >
                Design Tokens
              </Button>
            </div>
          }
          media={
            <div className="overflow-hidden rounded-xl border border-[var(--border-default)] bg-[var(--bg-default)]">
              <div className="flex items-center justify-between border-b border-[var(--border-default)] px-4 py-3 sm:px-5">
                <div className="flex items-center gap-2">
                  <Box className="size-4 stroke-[1.65] text-[#fa500f]" />
                  <span className="font-mono text-xs font-medium text-[var(--text-default)]">
                    soodoh-ui@0.2.4
                  </span>
                </div>
                <span className="rounded bg-[var(--state-soft)] px-2 py-0.5 font-mono text-[11px] text-[var(--text-subtle)]">
                  45+ Exports
                </span>
              </div>
              <div className="grid grid-cols-2 gap-px bg-[var(--border-default)] sm:grid-cols-4">
                {[
                  { k: 'Local Agent', v: '4', icon: <Terminal className="size-3.5 stroke-[1.65] text-[var(--text-muted)]" /> },
                  { k: 'Chat & AI', v: '7', icon: <MessageSquare className="size-3.5 stroke-[1.65] text-[var(--text-muted)]" /> },
                  { k: 'Marketing', v: '7', icon: <LayoutTemplate className="size-3.5 stroke-[1.65] text-[var(--text-muted)]" /> },
                  { k: 'UI & Icons', v: '27', icon: <Layers className="size-3.5 stroke-[1.65] text-[var(--text-muted)]" /> },
                ].map((stat) => (
                  <div key={stat.k} className="bg-[var(--bg-default)] p-3.5">
                    <div className="flex items-center justify-between text-[var(--text-muted)]">
                      <span className="text-[11px]">{stat.k}</span>
                      {stat.icon}
                    </div>
                    <p className="mt-1 font-mono text-lg font-medium tabular-nums text-[var(--text-default)]">
                      {stat.v}
                    </p>
                  </div>
                ))}
              </div>
              <div className="border-t border-[var(--border-default)] bg-[var(--bg-subtle)] p-4">
                <CodeBlock filename="install.tsx" code={QUICK_IMPORT} />
              </div>
            </div>
          }
        />

        {/* Sticky Filter Bar */}
        <div className="sticky top-14 z-30 border-b border-[var(--border-default)] bg-[var(--bg-subtle)]/95 backdrop-blur-md">
          <div className="mx-auto flex max-w-[1200px] flex-col gap-3 px-4 py-3 sm:px-6 lg:flex-row lg:items-center lg:justify-between lg:px-8">
            <div className="min-w-0 overflow-x-auto pb-0.5 lg:pb-0">
              <FilterTabs
                activeId={category}
                onChange={(v) => setCategory(v as CategoryId)}
                tabs={[
                  { id: 'all', label: 'All', count: CATALOG_ITEMS.length },
                  { id: 'agent', label: 'Local Agent', count: 4 },
                  { id: 'chat', label: 'Chat & AI', count: 5 },
                  { id: 'marketing', label: 'Marketing', count: 4 },
                  { id: 'workspace', label: 'Workspace', count: 1 },
                  { id: 'controls', label: 'Controls', count: 3 },
                  { id: 'data', label: 'Display', count: 3 },
                  { id: 'overlays', label: 'Overlays', count: 1 },
                  { id: 'icons', label: 'Icons', count: 1 },
                ]}
              />
            </div>
            <div className="w-full lg:w-[270px] shrink-0">
              <SearchInput
                value={search}
                onChange={setSearch}
                placeholder="Filter components..."
              />
            </div>
          </div>
        </div>

        {/* Explorer Body: Responsive Quick Jump + Sticky Left Sidebar + Interactive Workbenches */}
        <div className="mx-auto max-w-[1200px] px-4 py-8 sm:px-6 sm:py-10 lg:px-8 lg:py-12">
          {/* Phone & Tablet Quick-Jump Pills */}
          <div className="mb-6 flex items-center gap-2 overflow-x-auto pb-1 lg:hidden soodoh-scrollbar">
            <span className="shrink-0 font-mono text-[11px] uppercase tracking-[0.06em] text-[var(--text-muted)]">
              Jump:
            </span>
            {CATALOG_ITEMS.filter((item) => visibleIds.has(item.id)).map((item) => (
              <button
                key={`mob-${item.id}`}
                type="button"
                onClick={() => scrollTo(item.id)}
                className={`shrink-0 rounded-lg border px-2.5 py-1 text-xs font-medium transition-colors ${
                  activeAnchor === item.id
                    ? 'border-[#fa500f]/45 bg-[#fa500f]/10 text-[#fa500f]'
                    : 'border-[var(--border-default)] bg-[var(--bg-card)] text-[var(--text-subtle)]'
                }`}
              >
                {item.title}
              </button>
            ))}
          </div>

          <div className="flex items-start gap-8">
            {/* Desktop Sticky Component Index Rail */}
            <aside className="hidden w-[236px] shrink-0 lg:sticky lg:top-[128px] lg:block">
              <div className="rounded-2xl border border-[var(--border-default)] bg-[var(--bg-card)] p-3">
                <div className="flex items-center justify-between px-2.5 pb-2 text-[11px] font-mono uppercase tracking-[0.06em] text-[var(--text-muted)]">
                  <span>Component Index</span>
                  <span>{visibleIds.size}</span>
                </div>
                <nav aria-label="Component sections" className="max-h-[calc(100vh-200px)] space-y-0.5 overflow-y-auto soodoh-scrollbar pr-0.5">
                  {CATALOG_ITEMS.filter((item) => visibleIds.has(item.id)).map((item) => {
                    const active = activeAnchor === item.id;
                    return (
                      <button
                        key={item.id}
                        type="button"
                        onClick={() => scrollTo(item.id)}
                        className={`flex w-full items-center justify-between rounded-lg px-2.5 py-1.5 text-left text-[13px] transition-colors cursor-pointer ${
                          active
                            ? 'bg-[var(--state-soft)] font-medium text-[var(--text-default)]'
                            : 'text-[var(--text-subtle)] hover:bg-[var(--state-ghost-hover)] hover:text-[var(--text-default)]'
                        }`}
                      >
                        <span className="truncate">{item.title}</span>
                        {active && <span className="size-1.5 shrink-0 rounded-full bg-[#fa500f]" />}
                      </button>
                    );
                  })}
                </nav>
              </div>
            </aside>

            {/* Right Workbenches */}
            <div className="min-w-0 flex-1 space-y-7">
              {visibleIds.size === 0 && (
                <EmptyState
                  icon={<Search className="size-5" />}
                  title="No matching components"
                  description={`No primitives match "${search}". Try clearing your search filter or switching tabs.`}
                  action={
                    <Button
                      variant="primary"
                      size="sm"
                      onClick={() => {
                        setSearch('');
                        setCategory('all');
                      }}
                    >
                      Reset filters
                    </Button>
                  }
                />
              )}

              {/* ---------------- CHAT & AI ---------------- */}
              {show('comp-composer') && (
                <ComponentWorkbench
                  id="comp-composer"
                  title="ChatComposer"
                  description="Signature Soodoh omnibox composer supporting Work & Code modes, model switching, slash commands (/), tool popovers, and dynamic warm elevation."
                  badges={[
                    { label: 'Chat & AI', variant: 'orange' },
                    { label: 'Work / Code', variant: 'neutral' },
                  ]}
                  filename="ChatComposerDemo.tsx"
                  surface="subtle"
                  controls={
                    <>
                      <div className="w-[160px]">
                        <SegmentedControl
                          ariaLabel="Composer surface"
                          value={composerSurface}
                          onChange={(v) => setComposerSurface(v as SurfaceMode)}
                          options={[
                            { id: 'work', label: 'Work' },
                            { id: 'code', label: 'Code' },
                          ]}
                        />
                      </div>
                      <span className="text-[var(--text-muted)]">
                        Tip: type <code className="font-mono">/</code> inside the input to trigger slash commands
                      </span>
                    </>
                  }
                  code={`import { ChatComposer } from "soodoh-ui";

<ChatComposer
  variant="${composerSurface}"
  value={prompt}
  onChange={setPrompt}
  model="${workModel}"
  onModelChange={setWorkModel}
  codeModel="${codeModel}"
  onCodeModelChange={setCodeModel}
  enabledTools={enabledTools}
  onToggleTool={toggleTool}
  onSubmit={(p) => handleSend(p)}
/>`}
                >
                  <div className="mx-auto max-w-[680px]">
                    <ChatComposer
                      variant={composerSurface}
                      value={composerValue}
                      onChange={setComposerValue}
                      model={workModel}
                      onModelChange={setWorkModel}
                      codeModel={codeModel}
                      onCodeModelChange={setCodeModel}
                      enabledTools={enabledTools}
                      onToggleTool={(id) =>
                        setEnabledTools((prev) =>
                          prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id],
                        )
                      }
                      onSubmit={(prompt) => {
                        if (!prompt.trim()) return;
                        notify(`Submitted in ${composerSurface} mode: "${prompt.trim()}"`);
                        setComposerValue('');
                      }}
                    />
                  </div>
                </ComponentWorkbench>
              )}

              {show('comp-bubble') && (
                <ComponentWorkbench
                  id="comp-bubble"
                  title="ChatMessageBubble & ProseMarkdown"
                  description="Editorial user message pill and rich assistant markdown renderer with hover-only Edit, Copy, Thumbs Up/Down, Retry, and Read Aloud actions."
                  badges={[
                    { label: 'Chat & AI', variant: 'orange' },
                    { label: 'Hover Chrome', variant: 'neutral' },
                  ]}
                  filename="MessagesDemo.tsx"
                  controls={
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() =>
                        setDemoMessages((prev) => [
                          ...prev,
                          {
                            id: `m-${Date.now()}`,
                            role: prev.length % 2 === 0 ? 'user' : 'assistant',
                            content:
                              prev.length % 2 === 0
                                ? 'Add one more architectural summary bullet.'
                                : 'Added! Every exported card reads **CSS variables** so Light and Dark switch instantaneously.',
                            createdAt: 'Just now',
                          },
                        ])
                      }
                    >
                      Append Sample Turn
                    </Button>
                  }
                  code={`import { ChatMessageBubble, ProseMarkdown } from "soodoh-ui";

<ChatMessageBubble
  message={{
    id: "m1",
    role: "assistant",
    content: "### Ready to ship\\nRendered with **ProseMarkdown**.",
    createdAt: "14:21",
  }}
  isLastAssistant
  onCopy={(text) => copy(text)}
  onFeedback={(id, vote) => rateMessage(id, vote)}
  onRegenerate={(id) => retryTurn(id)}
/>`}
                >
                  <div className="mx-auto max-w-[700px] space-y-5">
                    {demoMessages.map((msg, idx) => (
                      <ChatMessageBubble
                        key={msg.id}
                        message={msg}
                        isLastAssistant={idx === demoMessages.length - 1 && msg.role === 'assistant'}
                        onCopy={() => notify('Copied message to clipboard')}
                        onEdit={() => notify(`Editing ${msg.id}`)}
                        onDelete={(id) =>
                          setDemoMessages((prev) => (prev.length > 1 ? prev.filter((m) => m.id !== id) : prev))
                        }
                        onRegenerate={() => notify('Regenerating assistant turn...')}
                        onFeedback={(id, vote) => {
                          setDemoMessages((prev) =>
                            prev.map((m) => (m.id === id ? { ...m, feedback: m.feedback === vote ? null : vote } : m)),
                          );
                          notify(`Recorded ${vote} feedback`);
                        }}
                        onSpeak={() => notify('Voice synthesis preview triggered')}
                      />
                    ))}
                  </div>
                </ComponentWorkbench>
              )}

              {show('comp-suggestions') && (
                <ComponentWorkbench
                  id="comp-suggestions"
                  title="SuggestionList"
                  description="Empty-canvas prompt starters supporting automatic Discover More expansion and Work / Code iconography."
                  badges={[{ label: 'Chat & AI', variant: 'orange' }]}
                  filename="SuggestionListDemo.tsx"
                  controls={
                    <div className="w-[160px]">
                      <SegmentedControl
                        ariaLabel="Suggestion mode"
                        value={suggestionMode}
                        onChange={(v) => setSuggestionMode(v as 'work' | 'code')}
                        options={[
                          { id: 'work', label: 'Work' },
                          { id: 'code', label: 'Code' },
                        ]}
                      />
                    </div>
                  }
                  code={`import { SuggestionList, WORK_SUGGESTIONS, EXTRA_WORK_SUGGESTIONS } from "soodoh-ui";

<SuggestionList
  mode="${suggestionMode}"
  items={WORK_SUGGESTIONS}
  extraItems={EXTRA_WORK_SUGGESTIONS}
  onSelect={(item) => setPrompt(item.prompt ?? item.label)}
/>`}
                >
                  <div className="mx-auto max-w-[600px]">
                    <SuggestionList
                      mode={suggestionMode}
                      items={
                        suggestionMode === 'work'
                          ? WORK_SUGGESTIONS.map((s) => ({ id: s.id, label: s.text, prompt: s.prompt }))
                          : CODE_SUGGESTIONS.map((s) => ({ id: s.id, label: s.text, prompt: s.prompt }))
                      }
                      extraItems={
                        suggestionMode === 'work'
                          ? EXTRA_WORK_SUGGESTIONS.map((s) => ({ id: s.id, label: s.text, prompt: s.prompt }))
                          : []
                      }
                      onSelect={(item) => notify(`Selected prompt: ${item.label}`)}
                    />
                  </div>
                </ComponentWorkbench>
              )}

              {show('comp-topbar') && (
                <ComponentWorkbench
                  id="comp-topbar"
                  title="ChatTopBar"
                  description="Sticky 52px frosted canvas header bar housing the collapsed sidebar expand control, Pin/Share thread actions, and the isolated Temporary Chat toggle."
                  badges={[{ label: 'Chat & AI', variant: 'orange' }]}
                  filename="ChatTopBarDemo.tsx"
                  surface="subtle"
                  controls={
                    <div className="flex flex-wrap items-center gap-4">
                      <label className="flex items-center gap-2 text-xs text-[var(--text-subtle)]">
                        <Switch checked={topBarCollapsed} onChange={setTopBarCollapsed} ariaLabel="Collapsed toggle" />
                        <span>Sidebar collapsed</span>
                      </label>
                      <label className="flex items-center gap-2 text-xs text-[var(--text-subtle)]">
                        <Switch checked={topBarTemp} onChange={setTopBarTemp} ariaLabel="Temp toggle" variant="orange" />
                        <span>Temporary mode</span>
                      </label>
                    </div>
                  }
                  code={`import { ChatTopBar } from "soodoh-ui";

<ChatTopBar
  title="Release Checklist & UI Audit"
  isSidebarCollapsed={collapsed}
  onExpandSidebar={() => setCollapsed(false)}
  pinned={pinned}
  onTogglePin={() => setPinned((p) => !p)}
  onShare={() => shareThread()}
  isTemporaryChat={isTemporary}
  onToggleTemporaryChat={() => setIsTemporary((t) => !t)}
/>`}
                >
                  <div className="overflow-hidden rounded-xl border border-[var(--border-default)] bg-[var(--bg-default)]">
                    <ChatTopBar
                      title="Q4 Product Architecture & UI Audit"
                      isSidebarCollapsed={topBarCollapsed}
                      onExpandSidebar={() => notify('Expanded left sidebar')}
                      onOpenMobileSidebar={() => notify('Opened mobile drawer')}
                      pinned={topBarPinned}
                      onTogglePin={() => setTopBarPinned((p) => !p)}
                      onShare={() => notify('Copied shareable link')}
                      isTemporaryChat={topBarTemp}
                      onToggleTemporaryChat={() => setTopBarTemp((t) => !t)}
                    />
                  </div>
                </ComponentWorkbench>
              )}

              {show('comp-tool') && (
                <ComponentWorkbench
                  id="comp-tool"
                  title="ToolDisclosure"
                  description="Collapsible execution trace disclosure for inspectable AI tool calls, latency metadata, and terminal output."
                  badges={[{ label: 'Chat & AI', variant: 'orange' }]}
                  filename="ToolDisclosureDemo.tsx"
                  code={`import { ToolDisclosure } from "soodoh-ui";

<ToolDisclosure
  title="Analyze Repository Components"
  meta="0.14s"
  status="done"
  defaultOpen
  output={\`✓ Extracted 40+ exports into src/lib/index.ts\`}
/>`}
                >
                  <ToolDisclosure
                    title="Trace · Bundle Exports & CSS Audit"
                    meta="0.14s"
                    defaultOpen
                    output={`> soodoh check --exports --tokens\n✓ Verified 40+ library symbols cleanly typed\n✓ Light & Dark custom properties paired in src/css/styles.css\n✓ 0 hardcoded viewport overflows detected`}
                  />
                </ComponentWorkbench>
              )}

              {/* ---------------- LOCAL SOODOH AGENT ---------------- */}
              {show('comp-hitl') && (
                <ComponentWorkbench
                  id="comp-hitl"
                  title="ActionApprovalCard (HITL Gate)"
                  description="Human-in-the-Loop confirmation card for sensitive local shell, filesystem, and browser actions with inline command editing before approval."
                  badges={[
                    { label: 'Local Agent', variant: 'orange' },
                    { label: 'Safety Gate', variant: 'neutral' },
                  ]}
                  filename="ActionApprovalDemo.tsx"
                  surface="subtle"
                  controls={
                    <div className="flex flex-wrap items-center gap-2">
                      {(['pending', 'approved', 'rejected'] as ApprovalStatus[]).map((st) => (
                        <button
                          key={st}
                          type="button"
                          onClick={() => setHitlStatus(st)}
                          className={`rounded-md px-2.5 py-1 text-xs capitalize cursor-pointer transition-colors ${
                            hitlStatus === st
                              ? 'bg-[#fa500f] text-white'
                              : 'bg-[var(--state-soft)] text-[var(--text-subtle)]'
                          }`}
                        >
                          {st}
                        </button>
                      ))}
                    </div>
                  }
                  code={`import { ActionApprovalCard } from "soodoh-ui";

<ActionApprovalCard
  toolName="shell.exec"
  command="uv run python -m src.memory.tests.run_all"
  reason="Confirm local test runner execution before committing."
  status={status}
  onApprove={(cmd) => executeLocalCommand(cmd)}
  onReject={() => abortAction()}
/>`}
                >
                  <ActionApprovalCard
                    toolName="shell.exec"
                    command="uv run python -m src.memory.tests.run_all"
                    reason="Runs the 36-scenario Cognitive Memory master suite locally against SQLite FTS5 & DuckDB."
                    status={hitlStatus}
                    onApprove={(cmd) => {
                      setHitlStatus('approved');
                      notify(`Approved: ${cmd}`);
                    }}
                    onReject={() => {
                      setHitlStatus('rejected');
                      notify('Rejected local command execution');
                    }}
                  />
                </ComponentWorkbench>
              )}

              {show('comp-memory') && (
                <ComponentWorkbench
                  id="comp-memory"
                  title="MemoryLayerCard (L1–L9 Inspector)"
                  description="Interactive browser for Soodoh Local's 9-layer cognitive memory architecture, candidate gating thresholds, and SQLite/DuckDB latencies."
                  badges={[
                    { label: 'Local Agent', variant: 'orange' },
                    { label: '< 2ms FTS5', variant: 'green' },
                  ]}
                  filename="MemoryLayerDemo.tsx"
                  surface="subtle"
                  code={`import { MemoryLayerCard } from "soodoh-ui";

<MemoryLayerCard
  nodeCountLabel="9 Storage Layers · SQLite FTS5 + DuckDB"
  tokenBudgetLabel="< 2ms · 31.2 tok/turn avg"
/>`}
                >
                  <MemoryLayerCard />
                </ComponentWorkbench>
              )}

              {show('comp-runtime') && (
                <ComponentWorkbench
                  id="comp-runtime"
                  title="LocalRuntimeStatus (Supervisor & 5-Tier Router)"
                  description="Live status matrix for llama.cpp, FastAPI (:8000), Browser CDP (:9222), SearXNG, interactive 5-tier model routing, and atomic VRAM purge."
                  badges={[{ label: 'Local Agent', variant: 'orange' }]}
                  filename="LocalRuntimeDemo.tsx"
                  surface="subtle"
                  code={`import { LocalRuntimeStatus } from "soodoh-ui";

<LocalRuntimeStatus
  activeTier={tier}
  onSelectTier={setTier}
  vramPurgeOnExit={purge}
  onToggleVramPurge={setPurge}
/>`}
                >
                  <LocalRuntimeStatus
                    activeTier={runtimeTier}
                    onSelectTier={(t) => {
                      setRuntimeTier(t);
                      notify(`Switched local router tier -> ${t}`);
                    }}
                    vramPurgeOnExit={vramPurge}
                    onToggleVramPurge={(v) => {
                      setVramPurge(v);
                      notify(`Atomic VRAM purge ${v ? 'enabled' : 'disabled'}`);
                    }}
                  />
                </ComponentWorkbench>
              )}

              {show('comp-terminal') && (
                <ComponentWorkbench
                  id="comp-terminal"
                  title="TerminalBlock"
                  description="Responsive command execution buffer with searchable stdout lines, wrap toggle, status badges, and one-click copy."
                  badges={[{ label: 'Local Agent', variant: 'orange' }]}
                  filename="TerminalBlockDemo.tsx"
                  surface="subtle"
                  controls={
                    <div className="flex flex-wrap items-center gap-2">
                      {(['done', 'running', 'failed'] as const).map((st) => (
                        <button
                          key={st}
                          type="button"
                          onClick={() => setTermStatus(st)}
                          className={`rounded-md px-2.5 py-1 text-xs capitalize cursor-pointer transition-colors ${
                            termStatus === st
                              ? 'bg-[#fa500f] text-white'
                              : 'bg-[var(--state-soft)] text-[var(--text-subtle)]'
                          }`}
                        >
                          {st}
                        </button>
                      ))}
                    </div>
                  }
                  code={`import { TerminalBlock } from "soodoh-ui";

<TerminalBlock
  command="uv run python -m src.memory.tests.run_all"
  status="${termStatus}"
  duration="1.98s"
  output={"36/36 Cognitive Memory tests passed"}
/>`}
                >
                  <TerminalBlock
                    command="uv run python -m src.memory.tests.run_all"
                    status={termStatus}
                    duration="1.98s"
                    cwd="~/Projects/Soodoh-local"
                    output={`[init] Loading SQLite FTS5 + DuckDB OLAP cognitive graph...\n[run] EventDetector fast-path regex bench: 0.08ms/turn\n[run] CandidateMemory gating (conf >= 0.6): 0 hallucinations\n[run] Adversarial Torture Benchmark: 60/60 PASS (0.0% false memory)\n✓ Master suite completed: 36/36 passing in 1.98s`}
                  />
                </ComponentWorkbench>
              )}

              {/* ---------------- WORKSPACE CARDS ---------------- */}
              {show('comp-workspace-cards') && (
                <ComponentWorkbench
                  id="comp-workspace-cards"
                  title="AppCard, ScheduledTaskCard, SkillRow & ConnectorCard"
                  description="Standalone workspace cards extracted from Apps, Scheduled Tasks, Skills, and Connectors so you can assemble custom AI directories."
                  badges={[{ label: 'Workspace', variant: 'blue' }]}
                  filename="WorkspaceCardsDemo.tsx"
                  code={`import { AppCard, ScheduledTaskCard, SkillRow, ConnectorCard } from "soodoh-ui";

<AppCard
  name="Linear Triage"
  category="Engineering"
  description="Turn chat threads into prioritized sprint tickets."
  installed={installed}
  onToggleInstall={() => setInstalled((v) => !v)}
/>
<ScheduledTaskCard
  title="Weekly Release Brief"
  cadence="Mon · 09:00"
  nextRun="2026-12-14 09:00 UTC"
  enabled={enabled}
  onToggle={setEnabled}
/>`}
                >
                  <div className="space-y-4">
                    <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                      <AppCard
                        name="Linear Sprint Bridge"
                        category="Engineering"
                        description="Convert architectural threads directly into scoped issues and milestone notes."
                        installed={appInstalled}
                        icon={<Zap className="size-5" />}
                        onToggleInstall={() => {
                          setAppInstalled((v) => !v);
                          notify(appInstalled ? 'App removed' : 'App installed');
                        }}
                        onOpen={() => notify('Opened Linear Sprint Bridge details')}
                      />

                      <ConnectorCard
                        name="Google Drive"
                        scopeLabel="Workspace connector"
                        description="Index internal specs, RFDs, and brand guidelines for citation-backed answers."
                        status={connectorState}
                        icon={<Database className="size-4 text-[#fa500f]" />}
                        onAction={() => {
                          const next =
                            connectorState === 'needs_attention'
                              ? 'connected'
                              : connectorState === 'connected'
                                ? 'available'
                                : 'needs_attention';
                          setConnectorState(next);
                          notify(`Connector status -> ${next}`);
                        }}
                      />
                    </div>

                    <ScheduledTaskCard
                      title="Morning Pull-Request Digest"
                      cadence="Weekdays · 08:30"
                      nextRun="Tomorrow, 08:30 AM"
                      enabled={taskEnabled}
                      onToggle={(v) => {
                        setTaskEnabled(v);
                        notify(`Scheduled digest ${v ? 'enabled' : 'paused'}`);
                      }}
                      onRunNow={() => notify('Triggered manual run')}
                    />

                    <SkillRow
                      name="Codebase Security Review"
                      trigger="/audit-sec"
                      description="Scans PR diffs for auth boundaries, XSS sinks, and secret leaks before merge."
                      enabled={skillEnabled}
                      onToggle={(v) => setSkillEnabled(v)}
                    />
                  </div>
                </ComponentWorkbench>
              )}

              {/* ---------------- MARKETING & LAYOUT ---------------- */}
              {show('comp-hero') && (
                <ComponentWorkbench
                  id="comp-hero"
                  title="HeroSection & SpectrumDivider"
                  description="Editorial landing hero banner with pill eyebrow, display typography scale, optional preview column, and Soodoh 5-band warm spectrum divider."
                  badges={[{ label: 'Marketing', variant: 'blue' }]}
                  filename="HeroSectionDemo.tsx"
                  padded={false}
                  code={`import { HeroSection, SpectrumDivider, Button } from "soodoh-ui";

<HeroSection
  eyebrow="SOODOH PLATFORM"
  headline="Built for thoughtful interfaces."
  subtitle="Warm neutrals and sovereign performance in one React package."
  actions={<Button variant="accent">Start Building</Button>}
/>
<SpectrumDivider height="md" />`}
                >
                  <div>
                    <HeroSection
                      eyebrow="SOODOH SYSTEM PREVIEW"
                      headline={
                        <span className="text-[28px] sm:text-[36px] leading-[1.1] block">
                          Editorial clarity at speed.
                        </span>
                      }
                      subtitle="Drop-in landing hero paired with the warm 5-band SpectrumDivider."
                      actions={
                        <Button variant="accent" size="sm" onClick={() => notify('Hero CTA clicked')}>
                          Launch Workspace
                        </Button>
                      }
                    />
                    <SpectrumDivider height="md" />
                  </div>
                </ComponentWorkbench>
              )}

              {show('comp-navbar-footer') && (
                <ComponentWorkbench
                  id="comp-navbar-footer"
                  title="SiteNavbar & SiteFooter"
                  description="Responsive frosted sticky navigation header with mobile menu drawer and full sunset SiteFooter."
                  badges={[{ label: 'Marketing', variant: 'blue' }]}
                  filename="NavigationShellDemo.tsx"
                  padded={false}
                  controls={
                    <span className="text-xs text-[var(--text-muted)]">
                      Active preview route: <code className="font-mono text-[var(--text-default)]">{lastNavPreview}</code>
                    </span>
                  }
                  code={`import { SiteNavbar, SiteFooter, Button } from "soodoh-ui";

<SiteNavbar
  activeId="components"
  onNavigate={(href) => navigate(href)}
  links={[
    { id: "home", label: "Home", href: "/" },
    { id: "chat", label: "Chat", href: "/chat" },
    { id: "components", label: "Components", href: "/components" },
  ]}
  actions={<Button variant="primary" size="sm">Open App</Button>}
/>`}
                >
                  <div className="space-y-6">
                    <SiteNavbar
                      activeId={lastNavPreview === '/' ? 'home' : lastNavPreview === '/chat' ? 'chat' : 'components'}
                      onNavigate={(href) => setLastNavPreview(href)}
                      links={[
                        { id: 'home', label: 'Home', href: '/' },
                        { id: 'chat', label: 'Chat', href: '/chat' },
                        { id: 'components', label: 'Components', href: '/components' },
                      ]}
                      actions={
                        <Button size="sm" variant="primary" onClick={() => notify('Navbar CTA triggered')}>
                          Open Soodoh
                        </Button>
                      }
                    />
                    <SiteFooter
                      tagline="Soodoh UI · Extracted Navigation Footer"
                      onNavigate={(href) => setLastNavPreview(href)}
                      links={[
                        { id: 'home', label: 'Home', href: '/' },
                        { id: 'chat', label: 'Chat', href: '/chat' },
                        { id: 'components', label: 'Components', href: '/components' },
                        { id: 'design', label: 'Design System', href: '/design' },
                      ]}
                    />
                  </div>
                </ComponentWorkbench>
              )}

              {show('comp-pillar') && (
                <ComponentWorkbench
                  id="comp-pillar"
                  title="PillarShowcase"
                  description="Asymmetric 5/7 split layout placing crisp editorial copy beside live cards, traces, or tables."
                  badges={[{ label: 'Marketing', variant: 'blue' }]}
                  filename="PillarShowcaseDemo.tsx"
                  padded={false}
                  code={`import { PillarShowcase, SurfaceCard, Button } from "soodoh-ui";

<PillarShowcase
  eyebrow="01 · ARCHITECTURE"
  headline="Composable from token to workspace."
  description="Pair sticky narrative rails with interactive previews."
  asideFooter={<Button variant="outline">Read Guide</Button>}
>
  <SurfaceCard>Interactive stage content</SurfaceCard>
</PillarShowcase>`}
                >
                  <div className="px-4 py-6">
                    <PillarShowcase
                      eyebrow="01 · COMPOSABLE LAYOUT"
                      headline="Split editorial storytelling with live modules."
                      description="Renders at full page width with zero hardcoded heights, adapting automatically from stacked mobile to 12-column desktop."
                      className="py-2 sm:py-4"
                      asideFooter={
                        <Button variant="outline" size="sm" onClick={() => onNavigate('/design')}>
                          Inspect Layout Rules
                        </Button>
                      }
                    >
                      <SurfaceCard>
                        <div className="flex items-center justify-between">
                          <span className="text-sm font-medium text-[var(--text-default)]">
                            Attached Content Column
                          </span>
                          <Badge variant="orange">7 / 12 Cols</Badge>
                        </div>
                        <p className="mt-2 text-xs text-[var(--text-subtle)]">
                          Any Soodoh component (DataTable, ToolDisclosure, or CodeBlock) slots into the right column cleanly.
                        </p>
                      </SurfaceCard>
                    </PillarShowcase>
                  </div>
                </ComponentWorkbench>
              )}

              {show('comp-darkband') && (
                <ComponentWorkbench
                  id="comp-darkband"
                  title="DarkBand & EndpointTile"
                  description="High-contrast dark band section and interactive route tiles extracted directly from the Soodoh homepage."
                  badges={[{ label: 'Marketing', variant: 'blue' }]}
                  filename="DarkBandDemo.tsx"
                  padded={false}
                  code={`import { DarkBand, EndpointTile } from "soodoh-ui";

<DarkBand eyebrow="ENDPOINTS" headline="Go deeper with Soodoh.">
  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
    <EndpointTile
      path="/chat"
      title="Soodoh Work"
      badge="Launch"
      description="Full conversational workspace."
      icon={<Zap className="size-4 text-[#fa500f]" />}
      onClick={() => navigate("/chat")}
    />
  </div>
</DarkBand>`}
                >
                  <DarkBand
                    eyebrow="SURFACES"
                    headline="Always-sharp sovereign dark canvas."
                    action={
                      <Button variant="accent" size="sm" onClick={() => onNavigate('/chat')}>
                        Open Chat
                      </Button>
                    }
                  >
                    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                      <EndpointTile
                        path="/chat"
                        title="Soodoh Chat"
                        badge="Primary App"
                        description="Multi-thread workspace with Work/Code switcher and collapsible Context views."
                        icon={<Zap className="size-4 text-[#fa500f]" />}
                        onClick={() => onNavigate('/chat')}
                      />
                      <EndpointTile
                        path="/temporary"
                        title="Temporary Chat"
                        badge="Ephemeral"
                        description="Session-isolated prompt mode mounted only on the dedicated endpoint."
                        icon={<TemporaryChatIcon className="size-4 text-[#fa500f]" />}
                        onClick={() => onNavigate('/temporary')}
                      />
                    </div>
                  </DarkBand>
                </ComponentWorkbench>
              )}

              {/* ---------------- CONTROLS & INPUTS ---------------- */}
              {show('comp-buttons') && (
                <ComponentWorkbench
                  id="comp-buttons"
                  title="Button & Switch"
                  description="Six Soodoh button variants across three sizes plus tactile emerald and orange boolean switches."
                  badges={[{ label: 'Controls', variant: 'green' }]}
                  filename="ButtonSwitchDemo.tsx"
                  controls={
                    <div className="flex flex-wrap items-center gap-2">
                      {(['primary', 'soft', 'outline', 'ghost', 'accent', 'danger'] as ButtonVariant[]).map((v) => (
                        <button
                          key={v}
                          type="button"
                          onClick={() => setBtnVariant(v)}
                          className={`rounded-md px-2 py-1 text-xs capitalize cursor-pointer transition-colors ${
                            btnVariant === v
                              ? 'bg-[#fa500f] text-white'
                              : 'bg-[var(--state-soft)] text-[var(--text-subtle)]'
                          }`}
                        >
                          {v}
                        </button>
                      ))}
                      <span className="mx-1 text-[var(--border-darker)]">|</span>
                      {(['sm', 'md', 'lg'] as ButtonSize[]).map((sz) => (
                        <button
                          key={sz}
                          type="button"
                          onClick={() => setBtnSize(sz)}
                          className={`rounded-md px-2 py-1 font-mono text-xs cursor-pointer transition-colors ${
                            btnSize === sz
                              ? 'bg-[var(--text-default)] text-[var(--text-inverted)]'
                              : 'bg-[var(--state-soft)] text-[var(--text-subtle)]'
                          }`}
                        >
                          {sz}
                        </button>
                      ))}
                    </div>
                  }
                  code={`import { Button, Switch } from "soodoh-ui";

<Button variant="${btnVariant}" size="${btnSize}" leadingIcon={<Sparkles className="size-4" />}>
  Run Action
</Button>
<Switch checked={enabled} onChange={setEnabled} ariaLabel="Feature toggle" variant="emerald" />`}
                >
                  <div className="flex flex-col gap-5 sm:flex-row sm:items-center sm:justify-between">
                    <div className="flex flex-wrap items-center gap-3">
                      <Button
                        variant={btnVariant}
                        size={btnSize}
                        leadingIcon={<Sparkles className="size-4" />}
                        onClick={() => notify(`Clicked ${btnVariant} (${btnSize})`)}
                      >
                        {btnVariant.charAt(0).toUpperCase() + btnVariant.slice(1)} Button
                      </Button>
                      <Button variant="outline" size={btnSize} trailingIcon={<ArrowRight className="size-4" />}>
                        Secondary
                      </Button>
                      <Button variant="ghost" size="icon" aria-label="Terminal action">
                        <Terminal className="size-4" />
                      </Button>
                    </div>

                    <div className="flex items-center gap-4 border-t border-[var(--border-default)] pt-4 sm:border-t-0 sm:border-l sm:pl-5 sm:pt-0">
                      <div className="flex items-center gap-2">
                        <Switch checked={switchOn} onChange={setSwitchOn} ariaLabel="Emerald switch" />
                        <span className="text-xs text-[var(--text-subtle)]">Emerald</span>
                      </div>
                      <div className="flex items-center gap-2">
                        <Switch
                          checked={!switchOn}
                          onChange={(v) => setSwitchOn(!v)}
                          ariaLabel="Orange switch"
                          variant="orange"
                        />
                        <span className="text-xs text-[var(--text-subtle)]">Orange</span>
                      </div>
                    </div>
                  </div>
                </ComponentWorkbench>
              )}

              {show('comp-inputs') && (
                <ComponentWorkbench
                  id="comp-inputs"
                  title="Input & SearchInput"
                  description="Accessible labelled form fields with validation error state alongside clearable search fields."
                  badges={[{ label: 'Controls', variant: 'green' }]}
                  filename="InputsDemo.tsx"
                  controls={
                    <label className="flex items-center gap-2 text-xs text-[var(--text-subtle)]">
                      <Switch checked={inputError} onChange={setInputError} ariaLabel="Simulate error" variant="orange" />
                      <span>Show validation error</span>
                    </label>
                  }
                  code={`import { Input, SearchInput } from "soodoh-ui";

<Input
  label="Workspace identifier"
  value={slug}
  onChange={(e) => setSlug(e.target.value)}
  error={hasError ? "Slug cannot contain spaces" : undefined}
/>
<SearchInput value={query} onChange={setQuery} placeholder="Filter items..." />`}
                >
                  <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
                    <Input
                      label="Workspace Slug"
                      value={inputVal}
                      onChange={(e) => setInputVal(e.target.value)}
                      error={inputError ? 'Workspace slug must match [a-z0-9-]+.' : undefined}
                      placeholder="soodoh-workspace"
                    />
                    <div className="space-y-1.5">
                      <label className="block text-xs font-medium text-[var(--text-default)]">
                        Directory Filter
                      </label>
                      <SearchInput
                        value={searchInputVal}
                        onChange={setSearchInputVal}
                        placeholder="Search models, docs, or skills..."
                      />
                    </div>
                  </div>
                </ComponentWorkbench>
              )}

              {show('comp-tabs') && (
                <ComponentWorkbench
                  id="comp-tabs"
                  title="FilterTabs & SegmentedControl"
                  description="Pill category tabs with optional counters paired with the pure CSS GPU-translated sliding segmented control."
                  badges={[{ label: 'Controls', variant: 'green' }]}
                  filename="TabsAndSegmentedDemo.tsx"
                  code={`import { FilterTabs, SegmentedControl } from "soodoh-ui";

<FilterTabs
  value={tab}
  onChange={setTab}
  tabs={[{ id: "all", label: "All", count: 18 }, { id: "active", label: "Active", count: 6 }]}
/>
<SegmentedControl
  value={mode}
  onChange={setMode}
  options={[{ id: "work", label: "Work" }, { id: "code", label: "Code" }]}
/>`}
                >
                  <div className="flex flex-col gap-5 sm:flex-row sm:items-center sm:justify-between">
                    <FilterTabs
                      activeId={filterTabVal}
                      onChange={setFilterTabVal}
                      tabs={[
                        { id: 'all', label: 'All', count: 18 },
                        { id: 'active', label: 'Active', count: 6 },
                        { id: 'drafts', label: 'Drafts', count: 2 },
                      ]}
                    />
                    <div className="w-[210px]">
                      <SegmentedControl
                        value={segVal}
                        onChange={setSegVal}
                        options={[
                          { id: 'work', label: 'Work' },
                          { id: 'code', label: 'Code' },
                        ]}
                      />
                    </div>
                  </div>
                </ComponentWorkbench>
              )}

              {/* ---------------- DISPLAY & DATA ---------------- */}
              {show('comp-badges-cards') && (
                <ComponentWorkbench
                  id="comp-badges-cards"
                  title="Badge, KpiCard, SurfaceCard & SettingsCard"
                  description="Status indicators, telemetry KPI meters, standard feature cards, and recessed settings panels."
                  badges={[{ label: 'Display', variant: 'neutral' }]}
                  filename="CardsAndBadgesDemo.tsx"
                  code={`import { Badge, KpiCard, SettingsCard, Button } from "soodoh-ui";

<KpiCard label="Context Window" value="128k" hint="0.41s avg TTFT" progress={78} />
<SettingsCard
  title="Workspace Preferences"
  description="Control persistence and telemetry defaults."
  footer={<Button variant="primary" size="sm">Save Changes</Button>}
>
  <Badge variant="green" dot>Operational</Badge>
</SettingsCard>`}
                >
                  <div className="space-y-5">
                    <div className="flex flex-wrap items-center gap-2">
                      <Badge variant="neutral">Neutral</Badge>
                      <Badge variant="blue">Blue Info</Badge>
                      <Badge variant="orange" dot>
                        Soodoh Orange
                      </Badge>
                      <Badge variant="green" dot>
                        Connected
                      </Badge>
                      <Badge variant="warning" dot>
                        Attention
                      </Badge>
                    </div>

                    <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                      <KpiCard
                        label="Active Workspace Throughput"
                        value="94.2%"
                        hint="Zero horizontal overflow across 3 viewports"
                        progress={94}
                      />
                      <SettingsCard
                        title="Telemetry & Caching"
                        description="Local workspace persistence remains private inside browser storage."
                        footer={
                          <div className="flex justify-end">
                            <Button size="sm" variant="primary" onClick={() => notify('Saved card preferences')}>
                              Save Preference
                            </Button>
                          </div>
                        }
                      >
                        <div className="flex items-center justify-between text-sm">
                          <span className="text-[var(--text-subtle)]">Persist chat history locally</span>
                          <Switch checked={switchOn} onChange={setSwitchOn} ariaLabel="Persist history" />
                        </div>
                      </SettingsCard>
                    </div>
                  </div>
                </ComponentWorkbench>
              )}

              {show('comp-datatable') && (
                <ComponentWorkbench
                  id="comp-datatable"
                  title="DataTable & CodeBlock"
                  description="Responsive table collapsing seamlessly to stacked cards on mobile alongside copy-enabled code blocks."
                  badges={[{ label: 'Display', variant: 'neutral' }]}
                  filename="DataAndCodeDemo.tsx"
                  code={`import { DataTable, CodeBlock } from "soodoh-ui";

<DataTable columns={columns} rows={rows} getRowKey={(r) => r.id} />
<CodeBlock filename="example.tsx" code={snippet} />`}
                >
                  <div className="space-y-5">
                    <DataTable
                      columns={tableCols}
                      rows={SAMPLE_TABLE_ROWS}
                      getRowKey={(r) => r.id}
                      onRowClick={(r) => notify(`Inspected ${r.primitive}`)}
                      renderMobileCard={(r) => (
                        <div className="rounded-xl border border-[var(--border-default)] bg-[var(--bg-card)] p-3.5">
                          <div className="flex items-center justify-between">
                            <span className="text-sm font-medium text-[var(--text-default)]">{r.primitive}</span>
                            <Badge variant="green" dot>
                              {r.status}
                            </Badge>
                          </div>
                          <p className="mt-1 font-mono text-xs text-[var(--text-muted)]">
                            {r.group} · {r.size}
                          </p>
                        </div>
                      )}
                    />

                    <CodeBlock
                      filename="soodoh-client.ts"
                      code={`import { createThreadWithMessage } from "soodoh-ui";\n\nconst nextThreads = createThreadWithMessage(threads, "Audit UI contrast", "work");`}
                    />
                  </div>
                </ComponentWorkbench>
              )}

              {show('comp-empty') && (
                <ComponentWorkbench
                  id="comp-empty"
                  title="EmptyState"
                  description="Centered blank-canvas prompt block used in empty Knowledge, Libraries, and filtered Views."
                  badges={[{ label: 'Display', variant: 'neutral' }]}
                  filename="EmptyStateDemo.tsx"
                  code={`import { EmptyState, Button } from "soodoh-ui";

<EmptyState
  icon={<Plug className="size-5" />}
  title="No active connectors"
  description="Connect GitHub, Linear, or Drive to index context for your workspace."
  action={<Button variant="primary" size="sm">Browse Connectors</Button>}
/>`}
                >
                  <EmptyState
                    icon={<Plug className="size-5" />}
                    title="No active connectors selected"
                    description="Link documentation repositories, sprint boards, or shared drives so Soodoh answers with grounded project context."
                    action={
                      <Button variant="primary" size="sm" onClick={() => notify('Triggered connect flow')}>
                        Add Connector
                      </Button>
                    }
                  />
                </ComponentWorkbench>
              )}

              {/* ---------------- OVERLAYS ---------------- */}
              {show('comp-overlays') && (
                <ComponentWorkbench
                  id="comp-overlays"
                  title="Modal, PopoverMenu, SearchModal, ArtifactDrawer & Toast"
                  description="Keyboard-dismissible dialogs, hairline popover menus, Command+K search palettes, and slide-over artifact panels."
                  badges={[{ label: 'Overlays', variant: 'warning' }]}
                  filename="OverlaysDemo.tsx"
                  code={`import { Modal, PopoverMenu, ArtifactDrawer, SearchModal } from "soodoh-ui";

<PopoverMenu
  trigger={<Button variant="outline">Quick Actions</Button>}
  items={[
    { id: "copy", label: "Copy ID", onClick: () => {} },
    { id: "delete", label: "Delete", danger: true, onClick: () => {} },
  ]}
/>`}
                >
                  <div className="flex flex-wrap items-center gap-3">
                    <PopoverMenu
                      trigger={
                        <Button variant="outline" size="sm">
                          Open PopoverMenu
                        </Button>
                      }
                      sectionLabel="THREAD ACTIONS"
                      items={[
                        { id: 'p1', label: 'Duplicate thread', onSelect: () => notify('Duplicated thread') },
                        { id: 'p2', label: 'Export Markdown', onSelect: () => notify('Exported Markdown') },
                        { id: 'p3', label: 'Delete thread', destructive: true, onSelect: () => notify('Deleted thread') },
                      ]}
                    />

                    <Button variant="primary" size="sm" onClick={() => setModalOpen(true)}>
                      Launch Modal
                    </Button>
                    <Button variant="soft" size="sm" onClick={() => setDrawerOpen(true)}>
                      Open ArtifactDrawer
                    </Button>
                    <Button variant="accent" size="sm" onClick={() => setSearchModalOpen(true)}>
                      Open SearchModal
                    </Button>
                  </div>
                </ComponentWorkbench>
              )}

              {/* ---------------- ICONS ---------------- */}
              {show('comp-icons') && (
                <ComponentWorkbench
                  id="comp-icons"
                  title="Brand Marks & SoodohIcons"
                  description="Click any icon tile to copy its JSX usage snippet directly to your clipboard."
                  badges={[{ label: 'Icons', variant: 'orange' }]}
                  filename="IconsDemo.tsx"
                  code={`import {
  SoodohLogo,
  SoodohMark,
  SoodohColorBars,
  TemporaryChatIcon,
  CodeModelCubeIcon,
} from "soodoh-ui";`}
                >
                  <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5">
                    {iconTiles.map((ic) => (
                      <button
                        key={ic.name}
                        type="button"
                        onClick={() => copyText(ic.snippet, ic.name)}
                        className="group flex flex-col items-center justify-center gap-2.5 rounded-xl border border-[var(--border-default)] bg-[var(--bg-subtle)] p-4 text-center transition-colors hover:border-[var(--border-darker)] hover:bg-[var(--state-ghost-hover)] cursor-pointer"
                      >
                        <div className="flex h-9 items-center justify-center text-[var(--text-default)]">
                          {ic.el}
                        </div>
                        <div className="flex items-center gap-1 font-mono text-[11px] text-[var(--text-muted)] group-hover:text-[var(--text-default)]">
                          <span className="truncate">{ic.name}</span>
                          <Check className="size-3 opacity-0 transition-opacity group-hover:opacity-60" />
                        </div>
                      </button>
                    ))}
                  </div>
                </ComponentWorkbench>
              )}
            </div>
          </div>
        </div>

        {/* Bottom Dark Band Linking to Full Workspace & Design System */}
        <DarkBand
          eyebrow="FULL WORKSPACE ASSEMBLIES"
          headline="See every component assembled live."
          action={
            <Button variant="accent" onClick={() => onNavigate('/chat')}>
              Launch Soodoh Chat
            </Button>
          }
        >
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
            <EndpointTile
              path="/chat"
              title="Full Chat Workspace"
              badge="Open App"
              description="Sidebar, MainCanvas, ChatComposer, ProjectView, and SecondaryViews working together."
              icon={<Zap className="size-4 text-[#fa500f]" />}
              onClick={() => onNavigate('/chat')}
            />
            <EndpointTile
              path="/temporary"
              title="Temporary Endpoint"
              badge="Ephemeral"
              description="Isolated ephemeral chat experience activated via TemporaryChatIcon."
              icon={<TemporaryChatIcon className="size-4 text-[#fa500f]" />}
              onClick={() => onNavigate('/temporary')}
            />
            <EndpointTile
              path="/design"
              title="Design System"
              badge="Tokens"
              description="Live color token swatches, typography scale, shadows, and breakpoint specs."
              icon={<Layers className="size-4 text-[#fa500f]" />}
              onClick={() => onNavigate('/design')}
            />
          </div>
        </DarkBand>
      </main>

      <SiteFooter
        tagline="Composable React UI Library · soodoh-ui"
        onNavigate={onNavigate}
        links={[
          { id: 'home', label: 'Home', href: '/' },
          { id: 'chat', label: 'Chat', href: '/chat' },
          { id: 'temporary', label: 'Temporary Chat', href: '/temporary' },
          { id: 'components', label: 'Components', href: '/components' },
          { id: 'design', label: 'Design System', href: '/design' },
        ]}
      />

      {/* Interactive Overlay Previews */}
      <Modal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        title="Reusable Soodoh Modal"
        description="Accessible focus trap, Escape-key closing, and crisp 0.5px borders."
        footer={
          <div className="flex justify-end gap-2">
            <Button variant="ghost" size="sm" onClick={() => setModalOpen(false)}>
              Cancel
            </Button>
            <Button
              variant="primary"
              size="sm"
              onClick={() => {
                setModalOpen(false);
                notify('Confirmed Modal action');
              }}
            >
              Confirm
            </Button>
          </div>
        }
      >
        <p className="text-sm text-[var(--text-subtle)]">
          Modals adapt to both Light and Dark themes automatically through semantic <code className="font-mono">--bg-card</code> and <code className="font-mono">--border-default</code> CSS tokens.
        </p>
      </Modal>

      <ArtifactDrawer
        open={drawerOpen}
        onClose={() => setDrawerOpen(false)}
        title="SoodohButton.tsx"
        codeContent={`import { Button } from "soodoh-ui";\n\nexport function Example() {\n  return <Button variant="accent">Ship Now</Button>;\n}`}
        previewContent={
          <div className="p-4">
            <ProseMarkdown content={`### Generated Artifact\nPreview panel inside **ArtifactDrawer** supporting Code, Preview, and Diff tabs.`} />
          </div>
        }
        diffContent={`+ <Button variant="accent">Ship Now</Button>\n- <button className="old">Ship Now</button>`}
      />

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
          notify('Created new chat from SearchModal');
        }}
      />

      <Toast open={Boolean(toastMsg)} message={toastMsg} onClose={() => setToastMsg('')} />
    </div>
  );
}
