import React, { useEffect, useMemo, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import {
  AlertTriangle,
  ArrowUpDown,
  Check,
  ChevronDown,
  Filter,
  Globe,
  Plug,
  Plus,
  Search,
  Store,
  X,
} from '../../PixelIcons';
import { GoogleCalendarIcon } from '../../SoodohIcons';
import {
  BACKDROP_TRANSITION,
  CHECK_POP_MOTION,
  MODAL_TRANSITION,
  POPOVER_TRANSITION,
} from '../../../data/motionTokens';
import { TactileButton } from '../../ui/TactileButton';
import { DropdownMenu, DropdownMenuItem } from '../../ui/DropdownMenu';

export interface ConnectorItem {
  id: string;
  name: string;
  description: string;
  scope: 'my' | 'shared';
  status: 'connected' | 'needs_attention' | 'available';
  iconType: 'gmail' | 'calendar' | 'drive' | 'slack' | 'notion' | 'linear' | 'github' | 'jira' | 'confluence' | 'outlook' | 'sharepoint' | 'salesforce' | 'hubspot' | 'asana' | 'figma' | 'custom';
}

const INITIAL_CONNECTORS: ConnectorItem[] = [
  {
    id: 'gmail',
    name: 'Gmail',
    description: 'Read and send emails with Gmail.',
    scope: 'my',
    status: 'needs_attention',
    iconType: 'gmail',
  },
  {
    id: 'google-calendar',
    name: 'Google Calendar',
    description: 'Manage your Google Calendar events.',
    scope: 'my',
    status: 'connected',
    iconType: 'calendar',
  },
  {
    id: 'google-drive',
    name: 'Google Drive',
    description: 'Search, read, and manage your Google Drive files.',
    scope: 'my',
    status: 'connected',
    iconType: 'drive',
  },
  {
    id: 'slack',
    name: 'Slack',
    description: 'Search channels, summarize threads, and pull team context.',
    scope: 'shared',
    status: 'connected',
    iconType: 'slack',
  },
  {
    id: 'notion',
    name: 'Notion',
    description: 'Query workspace pages, product specs, and project databases.',
    scope: 'shared',
    status: 'connected',
    iconType: 'notion',
  },
  {
    id: 'linear',
    name: 'Linear',
    description: 'Track issues, sprint cycles, and engineering roadmaps.',
    scope: 'shared',
    status: 'available',
    iconType: 'linear',
  },
  {
    id: 'github',
    name: 'GitHub',
    description: 'Inspect pull requests, issues, commits, and repository docs.',
    scope: 'shared',
    status: 'connected',
    iconType: 'github',
  },
  {
    id: 'jira',
    name: 'Jira',
    description: 'Search tickets, sprint backlogs, and release status.',
    scope: 'shared',
    status: 'available',
    iconType: 'jira',
  },
  {
    id: 'confluence',
    name: 'Confluence',
    description: 'Reference engineering runbooks and organizational wikis.',
    scope: 'shared',
    status: 'available',
    iconType: 'confluence',
  },
  {
    id: 'outlook',
    name: 'Microsoft Outlook',
    description: 'Read mail threads and check upcoming calendar invites.',
    scope: 'shared',
    status: 'available',
    iconType: 'outlook',
  },
  {
    id: 'sharepoint',
    name: 'SharePoint',
    description: 'Browse shared team documents and intranet pages.',
    scope: 'shared',
    status: 'available',
    iconType: 'sharepoint',
  },
  {
    id: 'salesforce',
    name: 'Salesforce',
    description: 'Pull account summaries, pipeline stages, and opportunity notes.',
    scope: 'shared',
    status: 'available',
    iconType: 'salesforce',
  },
  {
    id: 'hubspot',
    name: 'HubSpot',
    description: 'Review CRM contacts, deals, and recent customer touchpoints.',
    scope: 'shared',
    status: 'available',
    iconType: 'hubspot',
  },
  {
    id: 'asana',
    name: 'Asana',
    description: 'Check project timelines, owners, and milestone progress.',
    scope: 'shared',
    status: 'available',
    iconType: 'asana',
  },
  {
    id: 'figma',
    name: 'Figma',
    description: 'Inspect design frames, comments, and component specs.',
    scope: 'shared',
    status: 'available',
    iconType: 'figma',
  },
];

function GmailIcon() {
  return (
    <svg viewBox="0 0 24 24" className="size-5" aria-hidden="true">
      <path d="M2 7.2V18a1.5 1.5 0 0 0 1.5 1.5H6V11.3L2 8.2V7.2z" fill="#4285F4" />
      <path d="M22 7.2V18a1.5 1.5 0 0 1-1.5 1.5H18V11.3l4-3.1V7.2z" fill="#34A853" />
      <path d="M18 11.3V6l3.3-2.5A1.3 1.3 0 0 1 22 4.6v3.6l-4 3.1z" fill="#FBBC04" />
      <path d="M6 11.3V6l6 4.5L18 6v5.3l-6 4.5-6-4.5z" fill="#EA4335" />
      <path d="M2 4.6a1.3 1.3 0 0 1 2.1-1L6 6v5.3L2 8.2V4.6z" fill="#C5221F" />
    </svg>
  );
}

function GoogleDriveIcon() {
  return (
    <svg viewBox="0 0 24 24" className="size-5" aria-hidden="true">
      <path d="M8.5 3.5h7l6 10.4h-7L8.5 3.5z" fill="#FBBC04" />
      <path d="M2.5 13.9l3.5 6.1h12l3.5-6.1h-19z" fill="#4285F4" />
      <path d="M8.5 3.5l-6 10.4 3.5 6.1 6-10.4L8.5 3.5z" fill="#0F9D58" />
    </svg>
  );
}

function ConnectorGlyph({ item }: { item: ConnectorItem }) {
  if (item.iconType === 'gmail') return <GmailIcon />;
  if (item.iconType === 'calendar') return <GoogleCalendarIcon className="size-5" />;
  if (item.iconType === 'drive') return <GoogleDriveIcon />;
  if (item.iconType === 'custom') return <Globe className="size-5 text-[#fa500f]" />;

  const badgeColors: Record<string, string> = {
    slack: 'text-[#E01E5A]',
    notion: 'text-[var(--text-default)]',
    linear: 'text-[#5E6AD2]',
    github: 'text-[var(--text-default)]',
    jira: 'text-[#2684FF]',
    confluence: 'text-[#2684FF]',
    outlook: 'text-[#1473E6]',
    sharepoint: 'text-[#038387]',
    salesforce: 'text-[#00A1E0]',
    hubspot: 'text-[#FF7A59]',
    asana: 'text-[#F06A6A]',
    figma: 'text-[#A259FF]',
  };
  return (
    <span className={`text-xs font-bold tracking-tight ${badgeColors[item.iconType] ?? 'text-[var(--text-default)]'}`}>
      {item.name.slice(0, 2).toUpperCase()}
    </span>
  );
}

type ConnectorTab = 'my' | 'shared' | 'all';
type SortMode = 'status' | 'name-asc' | 'name-desc';
type StatusFilter = 'all' | 'connected' | 'needs_attention' | 'available';

export function ConnectorsView() {
  const [connectors, setConnectors] = useState<ConnectorItem[]>(INITIAL_CONNECTORS);
  const [activeTab, setActiveTab] = useState<ConnectorTab>('my');
  const [searchQuery, setSearchQuery] = useState('');
  const [sortBy, setSortBy] = useState<SortMode>('status');
  const [statusFilter, setStatusFilter] = useState<StatusFilter>('all');

  const [newMenuOpen, setNewMenuOpen] = useState(false);
  const [sortOpen, setSortOpen] = useState(false);
  const [filterOpen, setFilterOpen] = useState(false);
  const [customModalOpen, setCustomModalOpen] = useState(false);
  const [selectedConnector, setSelectedConnector] = useState<ConnectorItem | null>(null);

  const [customName, setCustomName] = useState('');
  const [customUrl, setCustomUrl] = useState('');
  const [customDesc, setCustomDesc] = useState('');
  const [customError, setCustomError] = useState('');

  const newMenuRef = useRef<HTMLDivElement>(null);
  const sortRef = useRef<HTMLDivElement>(null);
  const filterRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    function handleOutside(e: MouseEvent) {
      if (newMenuRef.current && !newMenuRef.current.contains(e.target as Node)) {
        setNewMenuOpen(false);
      }
      if (sortRef.current && !sortRef.current.contains(e.target as Node)) {
        setSortOpen(false);
      }
      if (filterRef.current && !filterRef.current.contains(e.target as Node)) {
        setFilterOpen(false);
      }
    }
    document.addEventListener('mousedown', handleOutside);
    return () => document.removeEventListener('mousedown', handleOutside);
  }, []);

  const myCount = connectors.filter((c) => c.scope === 'my').length;
  const sharedCount = connectors.filter((c) => c.scope === 'shared').length;
  const allCount = connectors.length;

  const filteredConnectors = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    const list = connectors.filter((c) => {
      if (activeTab === 'my' && c.scope !== 'my') return false;
      if (activeTab === 'shared' && c.scope !== 'shared') return false;
      if (statusFilter !== 'all' && c.status !== statusFilter) return false;
      if (q) {
        return c.name.toLowerCase().includes(q) || c.description.toLowerCase().includes(q);
      }
      return true;
    });

    return [...list].sort((a, b) => {
      if (sortBy === 'name-asc') return a.name.localeCompare(b.name);
      if (sortBy === 'name-desc') return b.name.localeCompare(a.name);
      const order = { needs_attention: 0, connected: 1, available: 2 };
      return order[a.status] - order[b.status] || a.name.localeCompare(b.name);
    });
  }, [connectors, activeTab, searchQuery, sortBy, statusFilter]);

  const needsAttention = filteredConnectors.filter((c) => c.status === 'needs_attention');
  const connected = filteredConnectors.filter((c) => c.status === 'connected');
  const available = filteredConnectors.filter((c) => c.status === 'available');

  const updateStatus = (id: string, nextStatus: ConnectorItem['status']) => {
    setConnectors((prev) =>
      prev.map((c) => (c.id === id ? { ...c, status: nextStatus } : c))
    );
    setSelectedConnector((curr) => (curr && curr.id === id ? { ...curr, status: nextStatus } : curr));
  };

  const handleAddCustom = (e: React.FormEvent) => {
    e.preventDefault();
    const name = customName.trim();
    const url = customUrl.trim();
    if (!name || !url) {
      setCustomError('Please enter a connector name and MCP server URL.');
      return;
    }
    const created: ConnectorItem = {
      id: `custom-${Date.now()}`,
      name,
      description: customDesc.trim() || `Custom MCP connector (${url}).`,
      scope: 'my',
      status: 'connected',
      iconType: 'custom',
    };
    setConnectors((prev) => [created, ...prev]);
    setCustomName('');
    setCustomUrl('');
    setCustomDesc('');
    setCustomError('');
    setActiveTab('my');
    setCustomModalOpen(false);
  };

  const renderConnectorCard = (item: ConnectorItem) => (
    <button
      key={item.id}
      type="button"
      onClick={() => setSelectedConnector(item)}
      className="group flex items-center gap-3.5 rounded-xl px-2.5 py-2.5 text-left transition-colors hover:bg-[var(--state-ghost-hover)] cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--border-darker)]"
    >
      <div className="relative flex size-10 shrink-0 items-center justify-center rounded-lg border border-[var(--border-default)] bg-[var(--bg-default)]">
        <ConnectorGlyph item={item} />
        {item.status === 'needs_attention' && (
          <span
            aria-label="Needs attention"
            className="absolute -right-1 -top-1 flex size-3.5 items-center justify-center rounded-full bg-[#f59e0b] text-[#141413]"
          >
            <AlertTriangle className="size-2.5 stroke-[2.5]" />
          </span>
        )}
      </div>

      <div className="min-w-0 flex-1">
        <div className="flex items-center gap-2">
          <span className="truncate text-[14px] font-medium text-[var(--text-default)]">
            {item.name}
          </span>
          {item.status === 'needs_attention' && (
            <span className="rounded px-1.5 py-0.5 text-[11px] font-medium bg-[#f59e0b]/15 text-[#f59e0b]">
              Reconnect
            </span>
          )}
        </div>
        <p className="mt-0.5 truncate text-[13px] text-[var(--text-muted)]">{item.description}</p>
      </div>
    </button>
  );

  return (
    <div className="mx-auto w-full max-w-[1024px] px-4 sm:px-6 lg:px-10 pt-5 md:pt-[52px] pb-8 md:pb-16">
      {/* Header Row */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
        <div>
          <h1 className="text-[22px] sm:text-[24px] leading-7 sm:leading-8 font-medium tracking-[-0.015em] text-[var(--text-default)]">
            Connectors
          </h1>
          <p className="mt-1 text-[13.5px] text-[var(--text-muted)]">
            Get improved, personalized answers by connecting your knowledge
          </p>
        </div>

        <div className="relative shrink-0" ref={newMenuRef}>
          <TactileButton
            variant="primary"
            size="sm"
            aria-haspopup="menu"
            aria-expanded={newMenuOpen}
            data-popup-trigger=""
            data-state={newMenuOpen ? 'open' : 'closed'}
            onClick={() => setNewMenuOpen((v) => !v)}
          >
            <Plus className="size-4" />
            <span>New connector</span>
          </TactileButton>

          <AnimatePresence>
            {newMenuOpen && (
              <DropdownMenu
                key="connectors-new-menu"
                transformOrigin="top right"
                aria-label="New connector options"
                className="absolute left-0 sm:left-auto sm:right-0 top-10 z-40 w-56 max-w-[calc(100vw-2rem)]"
              >
                <DropdownMenuItem
                  icon={<Store className="size-4" />}
                  label="Browse marketplace"
                  onClick={() => {
                    setActiveTab('all');
                    setNewMenuOpen(false);
                  }}
                />
                <DropdownMenuItem
                  icon={<Plug className="size-4" />}
                  label="Add custom connector"
                  onClick={() => {
                    setCustomError('');
                    setCustomModalOpen(true);
                    setNewMenuOpen(false);
                  }}
                />
              </DropdownMenu>
            )}
          </AnimatePresence>
        </div>
      </div>

      {/* Search + Sort + Filter Row */}
      <div className="mt-5 flex flex-col sm:flex-row sm:items-center gap-2.5">
        <div className="relative min-w-0 flex-1">
          <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-[var(--text-muted)]" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search connectors..."
            aria-label="Search connectors"
            className="h-[38px] w-full rounded-md border border-[var(--border-default)]/70 bg-[var(--bg-input-soft)] pl-9 pr-8 text-[13.5px] text-[var(--text-default)] placeholder:text-[var(--text-muted)] focus:border-[var(--border-darker)] focus:outline-none"
          />
          {searchQuery && (
            <button
              type="button"
              aria-label="Clear connector search"
              onClick={() => setSearchQuery('')}
              className="absolute right-2.5 top-1/2 -translate-y-1/2 text-[var(--text-muted)] hover:text-[var(--text-default)] cursor-pointer"
            >
              <X className="size-3.5" />
            </button>
          )}
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <div className="relative flex-1 sm:flex-initial" ref={sortRef}>
            <button
              type="button"
              aria-haspopup="menu"
              aria-expanded={sortOpen}
              onClick={() => setSortOpen((v) => !v)}
              className="apple-press-soft inline-flex h-[38px] w-full sm:w-auto items-center justify-between sm:justify-start gap-2 rounded-md border border-[var(--border-default)]/70 bg-[var(--bg-input-soft)] px-3 text-[13.5px] font-medium text-[var(--text-default)] hover:bg-[var(--state-soft-hover)] cursor-pointer"
            >
              <span className="inline-flex items-center gap-2">
                <ArrowUpDown className="size-3.5 text-[var(--text-muted)]" />
                <span>Sort by</span>
              </span>
              <ChevronDown
                className={`size-3.5 text-[var(--text-muted)] transition-transform duration-200 ease-[cubic-bezier(0.32,0.72,0,1)] ${
                  sortOpen ? 'rotate-180' : ''
                }`}
              />
            </button>

            <AnimatePresence>
            {sortOpen && (
              <motion.div
                key="connectors-sort-menu"
                {...POPOVER_TRANSITION}
                style={{ transformOrigin: 'top right' }}
                role="menu"
                className="absolute left-0 sm:left-auto sm:right-0 top-11 z-40 w-44 max-w-[calc(100vw-2rem)] rounded-xl border border-[var(--border-default)] bg-[var(--bg-card)] p-1.5 shadow-xl"
              >
              {(
                [
                  ['status', 'Status'],
                  ['name-asc', 'Name (A–Z)'],
                  ['name-desc', 'Name (Z–A)'],
                ] as [SortMode, string][]
              ).map(([id, label]) => (
                <button
                  key={id}
                  type="button"
                  role="menuitemradio"
                  aria-checked={sortBy === id}
                  onClick={() => {
                    setSortBy(id);
                    setSortOpen(false);
                  }}
                  className="flex w-full items-center justify-between rounded-lg px-2.5 py-1.5 text-left text-[13px] text-[var(--text-default)] hover:bg-[var(--state-ghost-hover)] cursor-pointer"
                >
                  <span>{label}</span>
                  {sortBy === id && (
                    <motion.span {...CHECK_POP_MOTION} className="inline-flex">
                      <Check className="size-3.5 text-[#fa500f]" />
                    </motion.span>
                  )}
                </button>
              ))}
            </motion.div>
          )}
          </AnimatePresence>
        </div>

          <div className="relative flex-1 sm:flex-initial" ref={filterRef}>
            <button
              type="button"
              aria-haspopup="menu"
              aria-expanded={filterOpen}
              onClick={() => setFilterOpen((v) => !v)}
              className="apple-press-soft inline-flex h-[38px] w-full sm:w-auto items-center justify-between sm:justify-start gap-2 rounded-md border border-[var(--border-default)]/70 bg-[var(--bg-input-soft)] px-3 text-[13.5px] font-medium text-[var(--text-default)] hover:bg-[var(--state-soft-hover)] cursor-pointer"
            >
              <span className="inline-flex items-center gap-2">
                <Filter className="size-3.5 text-[var(--text-muted)]" />
                <span>Filter by</span>
                {statusFilter !== 'all' && (
                  <span className="flex size-4 items-center justify-center rounded-full bg-[#fa500f] text-[10px] font-semibold text-white">
                    1
                  </span>
                )}
              </span>
              <ChevronDown
                className={`size-3.5 text-[var(--text-muted)] transition-transform duration-200 ease-[cubic-bezier(0.32,0.72,0,1)] ${
                  filterOpen ? 'rotate-180' : ''
                }`}
              />
            </button>

            <AnimatePresence>
            {filterOpen && (
              <motion.div
                key="connectors-filter-menu"
                {...POPOVER_TRANSITION}
                style={{ transformOrigin: 'top right' }}
                role="menu"
                className="absolute right-0 top-11 z-40 w-48 max-w-[calc(100vw-2rem)] rounded-xl border border-[var(--border-default)] bg-[var(--bg-card)] p-1.5 shadow-xl"
              >
                {(
                  [
                    ['all', 'All statuses'],
                    ['connected', 'Connected'],
                    ['needs_attention', 'Needs attention'],
                    ['available', 'Available'],
                  ] as [StatusFilter, string][]
                ).map(([id, label]) => (
                  <button
                    key={id}
                    type="button"
                    role="menuitemradio"
                    aria-checked={statusFilter === id}
                    onClick={() => {
                      setStatusFilter(id);
                      setFilterOpen(false);
                    }}
                    className="flex w-full items-center justify-between rounded-lg px-2.5 py-1.5 text-left text-[13px] text-[var(--text-default)] hover:bg-[var(--state-ghost-hover)] cursor-pointer"
                  >
                    <span>{label}</span>
                    {statusFilter === id && (
                      <motion.span {...CHECK_POP_MOTION} className="inline-flex">
                        <Check className="size-3.5 text-[#fa500f]" />
                      </motion.span>
                    )}
                  </button>
                ))}
              </motion.div>
            )}
            </AnimatePresence>
          </div>
        </div>
      </div>

      {/* Tabs Row */}
      <div
        role="tablist"
        aria-label="Connector scope"
        className="mt-5 flex w-full min-w-0 flex-nowrap items-center gap-1.5 overflow-x-auto overscroll-x-contain [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
      >
        {(
          [
            ['my', 'My connectors', myCount],
            ['shared', 'Shared with me', sharedCount],
            ['all', 'All', allCount],
          ] as [ConnectorTab, string, number][]
        ).map(([id, label, count]) => (
          <button
            key={id}
            type="button"
            role="tab"
            aria-selected={activeTab === id}
            onClick={() => setActiveTab(id)}
            className={`inline-flex h-8 shrink-0 whitespace-nowrap items-center gap-1.5 rounded-md px-3 text-[13.5px] font-medium transition-colors cursor-pointer ${
              activeTab === id
                ? 'bg-[var(--state-soft)] text-[var(--text-default)]'
                : 'text-[var(--text-muted)] hover:bg-[var(--state-ghost-hover)] hover:text-[var(--text-default)]'
            }`}
          >
            <span>{label}</span>
            <span className="text-[12.5px] text-[var(--text-muted)]">{count}</span>
          </button>
        ))}
      </div>

      {/* Grouped 2-Column Grids */}
      <div className="mt-6 space-y-7">
        {needsAttention.length > 0 && (
          <section>
            <div className="mb-2.5 px-1 text-[13px] font-medium">
              <span className="text-[var(--text-subtle)]">Needs attention</span>{' '}
              <span className="text-[var(--text-muted)]">{needsAttention.length}</span>
            </div>
            <div className="grid grid-cols-1 gap-x-10 gap-y-2 md:grid-cols-2">
              {needsAttention.map(renderConnectorCard)}
            </div>
          </section>
        )}

        {connected.length > 0 && (
          <section>
            <div className="mb-2.5 px-1 text-[13px] font-medium">
              <span className="text-[var(--text-subtle)]">Connected</span>{' '}
              <span className="text-[var(--text-muted)]">{connected.length}</span>
            </div>
            <div className="grid grid-cols-1 gap-x-10 gap-y-2 md:grid-cols-2">
              {connected.map(renderConnectorCard)}
            </div>
          </section>
        )}

        {available.length > 0 && (
          <section>
            <div className="mb-2.5 px-1 text-[13px] font-medium">
              <span className="text-[var(--text-subtle)]">Available</span>{' '}
              <span className="text-[var(--text-muted)]">{available.length}</span>
            </div>
            <div className="grid grid-cols-1 gap-x-10 gap-y-2 md:grid-cols-2">
              {available.map(renderConnectorCard)}
            </div>
          </section>
        )}

        {filteredConnectors.length === 0 && (
          <div className="rounded-xl border border-[var(--border-default)] bg-[var(--bg-default)] px-6 py-10 text-center">
            <p className="text-sm font-medium text-[var(--text-default)]">No connectors found</p>
            <p className="mt-1 text-xs text-[var(--text-muted)]">
              Adjust your search or filter to view available connectors.
            </p>
          </div>
        )}
      </div>

      {/* Connector Detail / Reconnect Modal */}
      <AnimatePresence>
      {selectedConnector && (
        <motion.div
          key="connector-detail-backdrop"
          {...BACKDROP_TRANSITION}
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 backdrop-blur-[2px]"
          onClick={() => setSelectedConnector(null)}
        >
          <motion.div
            key="connector-detail-panel"
            {...MODAL_TRANSITION}
            role="dialog"
            aria-modal="true"
            aria-label={selectedConnector.name}
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-md max-h-[90dvh] overflow-y-auto soodoh-scrollbar rounded-2xl border border-[var(--border-default)] bg-[var(--bg-card)] p-4 sm:p-6 shadow-2xl"
          >
            <div className="flex items-start justify-between gap-3">
              <div className="flex items-center gap-3">
                <div className="flex size-10 items-center justify-center rounded-lg border border-[var(--border-default)] bg-[var(--bg-default)]">
                  <ConnectorGlyph item={selectedConnector} />
                </div>
                <div>
                  <h2 className="text-base font-semibold text-[var(--text-default)]">
                    {selectedConnector.name}
                  </h2>
                  <p className="text-xs text-[var(--text-muted)]">
                    {selectedConnector.status === 'needs_attention'
                      ? 'Authorization expired · Needs attention'
                      : selectedConnector.status === 'connected'
                      ? 'Connected · Active in chats'
                      : 'Available to connect'}
                  </p>
                </div>
              </div>
              <button
                type="button"
                aria-label="Close connector details"
                onClick={() => setSelectedConnector(null)}
                className="flex size-7 items-center justify-center rounded-md text-[var(--text-muted)] hover:bg-[var(--state-ghost-hover)] hover:text-[var(--text-default)] cursor-pointer"
              >
                <X className="size-4" />
              </button>
            </div>

            <p className="mt-4 text-sm leading-relaxed text-[var(--text-subtle)]">
              {selectedConnector.description}
            </p>

            <div className="mt-5 flex items-center justify-end gap-2 border-t border-[var(--border-default)] pt-4">
              {selectedConnector.status === 'connected' ? (
                <TactileButton
                  variant="soft"
                  size="sm"
                  onClick={() => updateStatus(selectedConnector.id, 'available')}
                >
                  Disconnect
                </TactileButton>
              ) : (
                <TactileButton
                  variant="primary"
                  size="sm"
                  onClick={() => updateStatus(selectedConnector.id, 'connected')}
                >
                  {selectedConnector.status === 'needs_attention' ? 'Reconnect' : 'Connect'}
                </TactileButton>
              )}
            </div>
          </motion.div>
        </motion.div>
      )}
      </AnimatePresence>

      {/* Add Custom Connector Modal */}
      <AnimatePresence>
      {customModalOpen && (
        <motion.div
          key="custom-connector-backdrop"
          {...BACKDROP_TRANSITION}
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 backdrop-blur-[2px]"
          onClick={() => setCustomModalOpen(false)}
        >
          <motion.div
            key="custom-connector-panel"
            {...MODAL_TRANSITION}
            role="dialog"
            aria-modal="true"
            aria-label="Add custom connector"
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-md max-h-[90dvh] overflow-y-auto soodoh-scrollbar rounded-2xl border border-[var(--border-default)] bg-[var(--bg-card)] p-4 sm:p-6 shadow-2xl"
          >
            <div className="flex items-center justify-between">
              <h2 className="text-base font-semibold text-[var(--text-default)]">
                Add custom connector
              </h2>
              <button
                type="button"
                aria-label="Close custom connector dialog"
                onClick={() => setCustomModalOpen(false)}
                className="flex size-7 items-center justify-center rounded-md text-[var(--text-muted)] hover:bg-[var(--state-ghost-hover)] hover:text-[var(--text-default)] cursor-pointer"
              >
                <X className="size-4" />
              </button>
            </div>
            <p className="mt-1 text-xs text-[var(--text-muted)]">
              Connect a private MCP endpoint to expose custom tools and internal data.
            </p>

            <form onSubmit={handleAddCustom} className="mt-4 space-y-3.5">
              <div>
                <label
                  htmlFor="connector-name-input"
                  className="mb-1 block text-xs font-medium text-[var(--text-subtle)]"
                >
                  Connector name
                </label>
                <input
                  id="connector-name-input"
                  type="text"
                  value={customName}
                  onChange={(e) => {
                    setCustomName(e.target.value);
                    setCustomError('');
                  }}
                  placeholder="e.g., Internal Analytics MCP"
                  autoFocus
                  className="h-9 w-full rounded-lg border border-[var(--border-darker)] bg-[var(--bg-input)] px-3 text-sm text-[var(--text-default)] placeholder:text-[var(--text-hint)] focus:outline-none focus:border-[#fa500f]"
                />
              </div>

              <div>
                <label
                  htmlFor="connector-url-input"
                  className="mb-1 block text-xs font-medium text-[var(--text-subtle)]"
                >
                  Server URL
                </label>
                <input
                  id="connector-url-input"
                  type="url"
                  value={customUrl}
                  onChange={(e) => {
                    setCustomUrl(e.target.value);
                    setCustomError('');
                  }}
                  placeholder="https://mcp.example.com/sse"
                  className="h-9 w-full rounded-lg border border-[var(--border-darker)] bg-[var(--bg-input)] px-3 text-sm text-[var(--text-default)] placeholder:text-[var(--text-hint)] focus:outline-none focus:border-[#fa500f]"
                />
              </div>

              <div>
                <label
                  htmlFor="connector-desc-input"
                  className="mb-1 block text-xs font-medium text-[var(--text-subtle)]"
                >
                  Description
                </label>
                <input
                  id="connector-desc-input"
                  type="text"
                  value={customDesc}
                  onChange={(e) => setCustomDesc(e.target.value)}
                  placeholder="Optional summary of what this connector provides"
                  className="h-9 w-full rounded-lg border border-[var(--border-darker)] bg-[var(--bg-input)] px-3 text-sm text-[var(--text-default)] placeholder:text-[var(--text-hint)] focus:outline-none focus:border-[#fa500f]"
                />
              </div>

              {customError && <p className="text-xs text-[#ef4444]">{customError}</p>}

              <div className="flex justify-end gap-2 pt-2">
                <TactileButton
                  variant="soft"
                  size="sm"
                  onClick={() => setCustomModalOpen(false)}
                >
                  Cancel
                </TactileButton>
                <TactileButton type="submit" variant="primary" size="sm">
                  Add connector
                </TactileButton>
              </div>
            </form>
          </motion.div>
        </motion.div>
      )}
      </AnimatePresence>
    </div>
  );
}
