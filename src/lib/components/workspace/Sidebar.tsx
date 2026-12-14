import React, { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import {
  ArrowDown,
  ArrowUp,
  ChevronDown,
  CircleHelp,
  Clock,
  Filter,
  Folder,
  FolderPlus,
  MoreVertical,
  PanelLeft,
  Pencil,
  Pin,
  Plus,
  Search,
  Trash2,
  X,
} from 'lucide-react';
import {
  ChatThread,
  NavView,
  ProjectItem,
  SIDEBAR_MAX_WIDTH,
  SIDEBAR_MIN_WIDTH,
  SurfaceMode,
  clampSidebarWidth,
} from '../../data/workspaceData';
import {
  AppsGridIcon,
  ContextNodesIcon,
  SoodohMark,
} from '../SoodohIcons';
import { AccountMenu, ThemePreference, type ExploreRouteLink } from './AccountMenu';
import type { SettingsTabId, UserProfile } from './SettingsDialog';
import { getInitials } from './SettingsDialog';

interface SidebarProps {
  width: number;
  onWidthChange: (next: number) => void;
  collapsed: boolean;
  onToggleCollapse: () => void;
  mobileOpen: boolean;
  onCloseMobile: () => void;
  surface: SurfaceMode;
  onSurfaceChange: (surface: SurfaceMode) => void;
  activeView: NavView;
  onSelectView: (view: NavView) => void;
  activeThreadId: string | null;
  onSelectThread: (threadId: string) => void;
  onNewChat: () => void;
  threads: ChatThread[];
  pinnedOnly: boolean;
  onTogglePinnedOnly: () => void;
  onTogglePinThread: (threadId: string) => void;
  onRenameThread: (threadId: string, title: string) => void;
  onDeleteThread: (threadId: string) => void;
  projects: ProjectItem[];
  activeProjectId: string | null;
  onSelectProject: (projectId: string) => void;
  onCreateProject: (name: string) => void;
  onRenameProject: (projectId: string, name: string) => void;
  onMoveProject: (projectId: string, direction: 'up' | 'down') => void;
  onDeleteProject: (projectId: string) => void;
  onOpenSearch: () => void;
  profile: UserProfile;
  activeOrganization: string;
  onSelectOrganization: (org: string) => void;
  activeWorkspace: string;
  onSelectWorkspace: (ws: string) => void;
  theme: ThemePreference;
  onThemeChange: (theme: ThemePreference) => void;
  onOpenSettings: (tab: SettingsTabId) => void;
  onLogOut: () => void;
  exploreLinks?: ExploreRouteLink[];
}

const WORK_CONTEXT_SUBITEMS: { id: NavView; label: string }[] = [
  { id: 'skills', label: 'Skills' },
  { id: 'agents', label: 'Agents' },
  { id: 'knowledge', label: 'Knowledge' },
  { id: 'connectors', label: 'Connectors' },
  { id: 'libraries', label: 'Libraries' },
  { id: 'instructions', label: 'Instructions' },
];

const CODE_CONTEXT_SUBITEMS: { id: NavView; label: string }[] = [
  { id: 'skills', label: 'Skills' },
  { id: 'agents', label: 'Agents' },
  { id: 'connectors', label: 'Connectors' },
];

export function Sidebar({
  width,
  onWidthChange,
  collapsed,
  onToggleCollapse,
  mobileOpen,
  onCloseMobile,
  surface,
  onSurfaceChange,
  activeView,
  onSelectView,
  activeThreadId,
  onSelectThread,
  onNewChat,
  threads,
  pinnedOnly,
  onTogglePinnedOnly,
  onTogglePinThread,
  onRenameThread,
  onDeleteThread,
  projects,
  activeProjectId,
  onSelectProject,
  onCreateProject,
  onRenameProject,
  onMoveProject,
  onDeleteProject,
  onOpenSearch,
  profile,
  activeOrganization,
  onSelectOrganization,
  activeWorkspace,
  onSelectWorkspace,
  theme,
  onThemeChange,
  onOpenSettings,
  onLogOut,
  exploreLinks,
}: SidebarProps) {
  const contextSubitems = surface === 'code' ? CODE_CONTEXT_SUBITEMS : WORK_CONTEXT_SUBITEMS;
  const activeContextIndex = contextSubitems.findIndex((item) => item.id === activeView);
  const isContextSubActive = activeContextIndex >= 0;
  const [contextExpanded, setContextExpanded] = useState(isContextSubActive);
  const [projectsExpanded, setProjectsExpanded] = useState(true);
  const [chatsExpanded, setChatsExpanded] = useState(true);
  const [accountMenuOpen, setAccountMenuOpen] = useState(false);
  const [openThreadMenu, setOpenThreadMenu] = useState<{
    id: string;
    top: number;
    left: number;
  } | null>(null);
  const [openProjectMenu, setOpenProjectMenu] = useState<{
    id: string;
    top: number;
    left: number;
  } | null>(null);
  const [renamingThreadId, setRenamingThreadId] = useState<string | null>(null);
  const [renameDraft, setRenameDraft] = useState('');
  const [renamingProjectId, setRenamingProjectId] = useState<string | null>(null);
  const [projectRenameDraft, setProjectRenameDraft] = useState('');
  const [addingProject, setAddingProject] = useState(false);
  const [projectDraft, setProjectDraft] = useState('');
  const [isResizing, setIsResizing] = useState(false);
  const [helpNoticeOpen, setHelpNoticeOpen] = useState(false);

  const accountMenuRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (isContextSubActive) {
      setContextExpanded(true);
    }
  }, [isContextSubActive]);

  // Close floating menus whenever sidebar collapses or mobile drawer closes
  useEffect(() => {
    if (collapsed || !mobileOpen) {
      setAccountMenuOpen(false);
      setOpenThreadMenu(null);
      setOpenProjectMenu(null);
      setHelpNoticeOpen(false);
    }
  }, [collapsed, mobileOpen]);

  // Close popovers on outside click
  useEffect(() => {
    function handleOutsideClick(e: MouseEvent) {
      if (accountMenuRef.current && !accountMenuRef.current.contains(e.target as Node)) {
        setAccountMenuOpen(false);
      }
      setOpenThreadMenu(null);
      setOpenProjectMenu(null);
    }
    document.addEventListener('mousedown', handleOutsideClick);
    return () => document.removeEventListener('mousedown', handleOutsideClick);
  }, []);

  // Drag resize sidebar width
  useEffect(() => {
    if (!isResizing) return;
    function onPointerMove(e: PointerEvent) {
      onWidthChange(clampSidebarWidth(e.clientX));
    }
    function onPointerUp() {
      setIsResizing(false);
    }
    window.addEventListener('pointermove', onPointerMove);
    window.addEventListener('pointerup', onPointerUp);
    return () => {
      window.removeEventListener('pointermove', onPointerMove);
      window.removeEventListener('pointerup', onPointerUp);
    };
  }, [isResizing, onWidthChange]);

  const handleProjectSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const cleaned = projectDraft.trim();
    if (!cleaned) return;
    onCreateProject(cleaned);
    setProjectDraft('');
    setAddingProject(false);
  };

  const commitRename = (threadId: string) => {
    if (renameDraft.trim()) {
      onRenameThread(threadId, renameDraft.trim());
    }
    setRenamingThreadId(null);
    setRenameDraft('');
  };

  const commitProjectRename = (projectId: string) => {
    if (projectRenameDraft.trim()) {
      onRenameProject(projectId, projectRenameDraft.trim());
    }
    setRenamingProjectId(null);
    setProjectRenameDraft('');
  };

  const isNewChatActive = activeView === 'chat' && activeThreadId === null;

  const activeMenuProjectIndex = openProjectMenu
    ? projects.findIndex((p) => p.id === openProjectMenu.id)
    : -1;
  const activeMenuProject =
    activeMenuProjectIndex >= 0 ? projects[activeMenuProjectIndex] : null;
  const activeMenuThread = openThreadMenu
    ? threads.find((t) => t.id === openThreadMenu.id) ?? null
    : null;

  const sidebarInner = (
    <div className="flex h-full w-full flex-col bg-[var(--bg-sidebar)] text-[var(--text-default)] select-none">
      {/* Top Content Area */}
      <div className="flex flex-1 min-h-0 flex-col overflow-hidden">
        {/* Header Bar: Static Soodoh brand title + Search + Collapse */}
        <div className="flex shrink-0 w-full items-center justify-between h-[52px] px-3.5 py-2">
          <div className="flex flex-1 min-w-0 items-center">
            <div className="flex h-8 min-w-8 items-center px-0.5">
              <span
                className="flex items-center justify-center shrink-0 m-1 size-6 overflow-hidden rounded-[4px]"
                style={{ backgroundColor: '#FA500F' }}
              >
                <SoodohMark className="w-[13px] h-[16px] text-white" />
              </span>
              <span className="min-w-0 truncate ps-1 pe-1 py-1 text-[15px] leading-5 font-medium text-[var(--text-default)]">
                soodoh
              </span>
            </div>
          </div>

          <div className="flex items-center gap-0.5 shrink-0">
            <button
              type="button"
              aria-label="Search"
              onClick={() => {
                onCloseMobile();
                onOpenSearch();
              }}
              title="Search (⌘K)"
              className="flex size-8 items-center justify-center rounded-md text-[var(--text-muted)] transition-colors hover:bg-[var(--state-ghost-hover)] hover:text-[var(--text-default)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--border-darker)] cursor-pointer"
            >
              <Search className="size-[15px] stroke-[1.75]" />
            </button>
            <button
              type="button"
              aria-label={mobileOpen ? 'Close sidebar' : 'Collapse sidebar'}
              onClick={() => {
                if (mobileOpen) {
                  onCloseMobile();
                } else {
                  onToggleCollapse();
                }
              }}
              title={mobileOpen ? 'Close sidebar' : 'Collapse sidebar'}
              className="flex size-8 items-center justify-center rounded-md text-[var(--text-muted)] transition-colors hover:bg-[var(--state-ghost-hover)] hover:text-[var(--text-default)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--border-darker)] cursor-pointer"
            >
              {mobileOpen ? (
                <X className="size-4 stroke-[1.75]" />
              ) : (
                <PanelLeft className="size-[15px] stroke-[1.75]" />
              )}
            </button>
          </div>
        </div>

        {/* Work / Code Segmented Surface Switcher */}
        <div className="px-3.5">
          <div
            role="tablist"
            aria-label="Workspace surface"
            aria-orientation="horizontal"
            className="relative grid grid-cols-2 h-9 w-full rounded-md bg-[var(--bg-sidebar-subtle)] p-0.5 gap-1"
          >
            {/* Pure container-relative GPU pill: glides cleanly on Work/Code switch and never drifts on collapse/expand or resize */}
            <span
              aria-hidden="true"
              className={`pointer-events-none absolute top-0.5 bottom-0.5 left-0.5 w-[calc(50%-4px)] rounded-[5px] bg-[var(--bg-sidebar-tabs)] soodoh-segmented-active transition-transform duration-200 ease-[cubic-bezier(0.22,1,0.36,1)] will-change-transform ${
                surface === 'code' ? 'translate-x-[calc(100%+4px)]' : 'translate-x-0'
              }`}
            />
            {(['work', 'code'] as const).map((tabId) => {
              const selected = surface === tabId;
              return (
                <button
                  key={tabId}
                  type="button"
                  role="tab"
                  aria-selected={selected}
                  onClick={() => {
                    onSurfaceChange(tabId);
                    if (activeView !== 'chat') onSelectView('chat');
                  }}
                  className={`relative z-10 flex items-center justify-center rounded-[5px] px-2.5 py-1 text-[13.5px] font-medium transition-colors duration-150 whitespace-nowrap cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--border-darker)] ${
                    selected
                      ? 'text-[var(--text-default)]'
                      : 'text-[var(--text-subtle)] hover:text-[var(--text-default)]'
                  }`}
                >
                  {tabId === 'work' ? 'Work' : 'Code'}
                </button>
              );
            })}
          </div>
        </div>

        {/* Primary Navigation + Scrollable Projects & Chats */}
        <div className="min-h-0 flex-1 pt-2.5 flex flex-col overflow-hidden">
          <div className="flex flex-1 min-h-0 flex-col gap-4">
            {/* Primary Nav Items */}
            <nav aria-label="Primary navigation" className="shrink-0 px-3.5">
              <ul className="m-0 flex w-full list-none flex-col p-0 gap-0.5">
                <li>
                  <button
                    type="button"
                    aria-current={isNewChatActive ? 'page' : undefined}
                    onClick={() => {
                      onNewChat();
                      onCloseMobile();
                    }}
                    className={`flex h-8 w-full items-center rounded-md px-2.5 text-left text-[13.5px] font-normal transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--border-darker)] ${
                      isNewChatActive
                        ? 'bg-[var(--state-soft)] text-[var(--text-default)]'
                        : 'text-[var(--text-default)] hover:bg-[var(--state-ghost-hover)]'
                    }`}
                  >
                    <span className="flex size-4 shrink-0 items-center justify-center me-3 text-[var(--text-default)]">
                      <Plus className="size-[15px] stroke-[1.75]" />
                    </span>
                    <span className="truncate leading-5">
                      {surface === 'code' ? 'New Session' : 'New Chat'}
                    </span>
                  </button>
                </li>

                {surface === 'work' && (
                  <li>
                    <button
                      type="button"
                      aria-current={activeView === 'apps' ? 'page' : undefined}
                      onClick={() => {
                        onSelectView('apps');
                        onCloseMobile();
                      }}
                      className={`flex h-8 w-full items-center rounded-md ps-2.5 pe-1.5 text-left text-[13.5px] font-normal transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--border-darker)] ${
                        activeView === 'apps'
                          ? 'bg-[var(--state-soft)] text-[var(--text-default)]'
                          : 'text-[var(--text-default)] hover:bg-[var(--state-ghost-hover)]'
                      }`}
                    >
                      <span className="flex size-4 shrink-0 items-center justify-center me-3 text-[var(--text-default)]">
                        <AppsGridIcon className="size-[15px]" />
                      </span>
                      <span className="truncate leading-5">Apps</span>
                    </button>
                  </li>
                )}

                {/* Expandable Context Accordion */}
                <li>
                  <button
                    type="button"
                    aria-expanded={contextExpanded}
                    onClick={() => setContextExpanded((prev) => !prev)}
                    className="flex h-8 w-full items-center justify-between rounded-md ps-2.5 pe-1.5 text-left text-[13.5px] font-normal text-[var(--text-default)] transition-colors hover:bg-[var(--state-ghost-hover)] cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--border-darker)]"
                  >
                    <span className="flex items-center min-w-0">
                      <span className="flex size-4 shrink-0 items-center justify-center me-3 text-[var(--text-default)]">
                        <ContextNodesIcon className="size-[15px]" />
                      </span>
                      <span className="truncate leading-5">Context</span>
                    </span>
                  </button>

                  <AnimatePresence initial={false}>
                    {contextExpanded && (
                      <motion.div
                        key="context-sub-list"
                        initial={{ height: 0, opacity: 0 }}
                        animate={{ height: 'auto', opacity: 1 }}
                        exit={{ height: 0, opacity: 0 }}
                        transition={{ duration: 0.2, ease: [0.22, 1, 0.36, 1] }}
                        className="overflow-hidden"
                      >
                        <ul className="relative m-0 flex w-full list-none flex-col gap-0.5 p-0 py-0.5">
                          {/* Continuous vertical hairline rail */}
                          <li aria-hidden="true" className="pointer-events-none absolute inset-y-0.5 start-4 z-10 w-px bg-[var(--basic-gray-alpha-4)]" />

                          {/* Container-relative sliding active row pill & Soodoh orange indicator */}
                          {activeContextIndex >= 0 && (
                            <>
                              <li
                                aria-hidden="true"
                                className="pointer-events-none absolute inset-x-0 top-0.5 h-8 rounded-md bg-[var(--state-soft)] transition-transform duration-200 ease-[cubic-bezier(0.22,1,0.36,1)] will-change-transform"
                                style={{ transform: `translateY(${activeContextIndex * 34}px)` }}
                              />
                              <li
                                aria-hidden="true"
                                className="pointer-events-none absolute start-4 top-0.5 z-20 flex h-8 w-px items-center justify-center transition-transform duration-200 ease-[cubic-bezier(0.22,1,0.36,1)] will-change-transform"
                                style={{ transform: `translateY(${activeContextIndex * 34}px)` }}
                              >
                                <div
                                  data-sidebar="menu-sub-active-indicator"
                                  className="h-[62%] w-[1.5px] rounded-full bg-[#fa500f]"
                                />
                              </li>
                            </>
                          )}

                          {contextSubitems.map((sub) => {
                            const isSubActive = activeView === sub.id;
                            return (
                              <li key={sub.id} className="relative">
                                <button
                                  type="button"
                                  aria-current={isSubActive ? 'page' : undefined}
                                  onClick={() => {
                                    onSelectView(sub.id);
                                    onCloseMobile();
                                  }}
                                  className={`relative z-10 flex h-8 w-full items-center rounded-md pe-1.5 ps-9 text-left text-[13.5px] font-normal transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--border-darker)] ${
                                    isSubActive
                                      ? 'text-[var(--text-default)]'
                                      : 'text-[var(--text-default)] hover:bg-[var(--state-ghost-hover)]'
                                  }`}
                                >
                                  <span className="truncate leading-5">{sub.label}</span>
                                </button>
                              </li>
                            );
                          })}
                        </ul>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </li>

                {surface === 'code' ? (
                  <li>
                    <button
                      type="button"
                      aria-current={activeView === 'extensions' ? 'page' : undefined}
                      onClick={() => {
                        onSelectView('extensions');
                        onCloseMobile();
                      }}
                      className={`flex h-8 w-full items-center rounded-md ps-2.5 pe-1.5 text-left text-[13.5px] font-normal transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--border-darker)] ${
                        activeView === 'extensions'
                          ? 'bg-[var(--state-soft)] text-[var(--text-default)]'
                          : 'text-[var(--text-default)] hover:bg-[var(--state-ghost-hover)]'
                      }`}
                    >
                      <span className="flex size-4 shrink-0 items-center justify-center me-3 text-[var(--text-default)]">
                        <AppsGridIcon className="size-[15px]" />
                      </span>
                      <span className="truncate leading-5">Extensions</span>
                    </button>
                  </li>
                ) : (
                  <li>
                    <button
                      type="button"
                      aria-current={activeView === 'scheduled' ? 'page' : undefined}
                      onClick={() => {
                        onSelectView('scheduled');
                        onCloseMobile();
                      }}
                      className={`flex h-8 w-full items-center rounded-md ps-2.5 pe-1.5 text-left text-[13.5px] font-normal transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--border-darker)] ${
                        activeView === 'scheduled'
                          ? 'bg-[var(--state-soft)] text-[var(--text-default)]'
                          : 'text-[var(--text-default)] hover:bg-[var(--state-ghost-hover)]'
                      }`}
                    >
                      <span className="flex size-4 shrink-0 items-center justify-center me-3 text-[var(--text-default)]">
                        <Clock className="size-[15px] stroke-[1.75]" />
                      </span>
                      <span className="truncate leading-5">Scheduled</span>
                    </button>
                  </li>
                )}
              </ul>
            </nav>

            {/* Scrollable Projects & Chats */}
            <div
              onScroll={() => {
                if (openProjectMenu) setOpenProjectMenu(null);
                if (openThreadMenu) setOpenThreadMenu(null);
              }}
              className="min-h-0 flex-1 overflow-y-auto overflow-x-hidden soodoh-scrollbar px-3.5"
            >
              <div className="flex flex-col gap-3 pb-12">
                {/* Projects Section */}
                <div className="flex flex-col">
                  <div className="group/proj flex h-8 w-full items-center justify-between rounded-md ps-2.5 pe-1.5">
                    <button
                      type="button"
                      aria-expanded={projectsExpanded}
                      onClick={() => setProjectsExpanded((v) => !v)}
                      className="flex items-center gap-1 text-xs font-medium text-[var(--text-muted)] transition-colors hover:text-[var(--text-default)] cursor-pointer focus-visible:outline-none"
                    >
                      <span>Projects</span>
                      <ChevronDown
                        className={`size-3 text-[var(--text-muted)] transition-all duration-150 ${
                          projectsExpanded
                            ? 'opacity-0 group-hover/proj:opacity-100 group-focus-within/proj:opacity-100'
                            : '-rotate-90 opacity-0 group-hover/proj:opacity-100 group-focus-within/proj:opacity-100'
                        }`}
                      />
                    </button>
                    <div className="flex items-center gap-0.5 opacity-0 transition-opacity duration-150 group-hover/proj:opacity-100 focus-within:opacity-100">
                      <button
                        type="button"
                        aria-label="New Project"
                        title="New Project"
                        onClick={() => {
                          setProjectsExpanded(true);
                          setAddingProject((v) => !v);
                        }}
                        className="flex size-5 items-center justify-center rounded-sm text-[var(--text-muted)] transition-colors hover:bg-[var(--state-ghost-hover)] hover:text-[var(--text-default)] cursor-pointer"
                      >
                        <Plus className="size-3.5" />
                      </button>
                    </div>
                  </div>

                  {addingProject && (
                    <form onSubmit={handleProjectSubmit} className="px-1.5 pb-1.5 pt-0.5">
                      <div className="flex items-center gap-1.5 rounded-md border border-[var(--border-darker)] bg-[var(--bg-input)] px-2 py-1">
                        <FolderPlus className="size-3.5 text-[var(--text-muted)] shrink-0" />
                        <input
                          type="text"
                          value={projectDraft}
                          onChange={(e) => setProjectDraft(e.target.value)}
                          onKeyDown={(e) => {
                            if (e.key === 'Escape') {
                              setAddingProject(false);
                              setProjectDraft('');
                            }
                          }}
                          placeholder="Project name..."
                          autoFocus
                          aria-label="New project name"
                          className="w-full bg-transparent text-xs text-[var(--text-default)] placeholder:text-[var(--text-hint)] focus:outline-none"
                        />
                        <button
                          type="submit"
                          aria-label="Create project"
                          className="text-xs font-medium text-[#fa500f] hover:underline cursor-pointer"
                        >
                          Add
                        </button>
                      </div>
                    </form>
                  )}

                  {projectsExpanded && (
                    <div data-testid="sidebar-project-list" className="w-full pt-0.5">
                      <ul className="m-0 flex w-full list-none flex-col gap-0.5 p-0">
                        {projects.map((proj) => {
                          const isProjectActive =
                            activeView === 'project' && activeProjectId === proj.id;
                          const isRenaming = renamingProjectId === proj.id;
                          const isMenuOpen = openProjectMenu?.id === proj.id;

                          return (
                            <li key={proj.id} className="group/projitem relative">
                              {isRenaming ? (
                                <form
                                  onSubmit={(e) => {
                                    e.preventDefault();
                                    commitProjectRename(proj.id);
                                  }}
                                  className="px-1.5 py-0.5"
                                >
                                  <input
                                    type="text"
                                    value={projectRenameDraft}
                                    onChange={(e) => setProjectRenameDraft(e.target.value)}
                                    onBlur={() => commitProjectRename(proj.id)}
                                    onKeyDown={(e) => {
                                      if (e.key === 'Escape') {
                                        setRenamingProjectId(null);
                                        setProjectRenameDraft('');
                                      }
                                    }}
                                    autoFocus
                                    aria-label="Rename project"
                                    className="h-7 w-full rounded-md border border-[var(--border-darker)] bg-[var(--bg-input)] px-2 text-sm text-[var(--text-default)] focus:outline-none focus:ring-2 focus:ring-[#fa500f]/25"
                                  />
                                </form>
                              ) : (
                                <div
                                  className={`flex h-8 w-full items-center rounded-md ps-2.5 pe-1.5 transition-colors ${
                                    isProjectActive
                                      ? 'bg-[var(--state-soft)] text-[var(--text-default)]'
                                      : 'text-[var(--text-default)] hover:bg-[var(--state-ghost-hover)]'
                                  }`}
                                >
                                  <button
                                    type="button"
                                    aria-current={isProjectActive ? 'page' : undefined}
                                    onClick={() => {
                                      onSelectProject(proj.id);
                                      onCloseMobile();
                                    }}
                                    className="flex flex-1 min-w-0 items-center text-left text-[13.5px] leading-5 font-normal cursor-pointer focus-visible:outline-none"
                                  >
                                    <span className="flex size-4 shrink-0 items-center justify-center me-3 text-[var(--text-default)]">
                                      <Folder className="size-[15px] stroke-[1.65]" />
                                    </span>
                                    <span className="truncate">{proj.name}</span>
                                  </button>

                                  <div
                                    className={`ms-1 flex shrink-0 items-center gap-0.5 transition-opacity duration-150 ${
                                      isMenuOpen
                                        ? 'opacity-100'
                                        : 'opacity-0 group-hover/projitem:opacity-100 focus-within:opacity-100'
                                    }`}
                                  >
                                    <button
                                      type="button"
                                      aria-label={`More options for project ${proj.name}`}
                                      aria-haspopup="menu"
                                      aria-expanded={isMenuOpen}
                                      onMouseDown={(e) => e.stopPropagation()}
                                      onClick={(e) => {
                                        e.stopPropagation();
                                        setOpenThreadMenu(null);
                                        if (isMenuOpen) {
                                          setOpenProjectMenu(null);
                                          return;
                                        }
                                        const rect = e.currentTarget.getBoundingClientRect();
                                        const menuWidth = 208;
                                        const maxLeft = Math.max(12, window.innerWidth - menuWidth - 12);
                                        setOpenProjectMenu({
                                          id: proj.id,
                                          top: Math.min(rect.bottom + 6, window.innerHeight - 196),
                                          left: Math.min(rect.left - 12, maxLeft),
                                        });
                                      }}
                                      className={`flex size-6 items-center justify-center rounded-md transition-colors cursor-pointer ${
                                        isMenuOpen
                                          ? 'bg-[var(--state-soft-hover)] text-[var(--text-default)]'
                                          : 'text-[var(--text-muted)] hover:bg-[var(--state-soft-hover)] hover:text-[var(--text-default)]'
                                      }`}
                                    >
                                      <MoreVertical className="size-3.5 stroke-[1.75]" />
                                    </button>
                                  </div>
                                </div>
                              )}
                            </li>
                          );
                        })}
                      </ul>
                    </div>
                  )}
                </div>

                {/* Chats / Sessions Section */}
                <div className="flex flex-col">
                  <div className="group/chats flex h-8 w-full items-center justify-between rounded-md ps-2.5 pe-1.5">
                    <button
                      type="button"
                      aria-expanded={chatsExpanded}
                      onClick={() => setChatsExpanded((v) => !v)}
                      className="flex items-center gap-1 text-xs font-medium text-[var(--text-muted)] transition-colors hover:text-[var(--text-default)] cursor-pointer focus-visible:outline-none"
                    >
                      <span>{surface === 'code' ? 'Sessions' : 'Chats'}</span>
                      <ChevronDown
                        className={`size-3 text-[var(--text-muted)] transition-all duration-150 ${
                          chatsExpanded
                            ? 'opacity-0 group-hover/chats:opacity-100 group-focus-within/chats:opacity-100'
                            : '-rotate-90 opacity-0 group-hover/chats:opacity-100 group-focus-within/chats:opacity-100'
                        }`}
                      />
                    </button>
                    <div
                      className={`flex items-center gap-0.5 transition-opacity duration-150 ${
                        pinnedOnly
                          ? 'opacity-100'
                          : 'opacity-0 group-hover/chats:opacity-100 focus-within:opacity-100'
                      }`}
                    >
                      {surface === 'work' && (
                        <button
                          type="button"
                          aria-label={pinnedOnly ? 'Show all chats' : 'Filter pinned chats'}
                          title={pinnedOnly ? 'Showing pinned only' : 'Filter pinned chats'}
                          onClick={onTogglePinnedOnly}
                          className={`flex size-5 items-center justify-center rounded-sm transition-colors cursor-pointer ${
                            pinnedOnly
                              ? 'bg-[#fa500f]/12 text-[#fa500f]'
                              : 'text-[var(--text-muted)] hover:bg-[var(--state-ghost-hover)] hover:text-[var(--text-default)]'
                          }`}
                        >
                          <Filter className="size-3" />
                        </button>
                      )}
                      <button
                        type="button"
                        aria-label={surface === 'code' ? 'New Session from section' : 'New Chat from section'}
                        title={surface === 'code' ? 'New Session' : 'New Chat'}
                        onClick={() => {
                          onNewChat();
                          onCloseMobile();
                        }}
                        className="flex size-5 items-center justify-center rounded-sm text-[var(--text-muted)] transition-colors hover:bg-[var(--state-ghost-hover)] hover:text-[var(--text-default)] cursor-pointer"
                      >
                        <Plus className="size-3.5" />
                      </button>
                    </div>
                  </div>

                  {chatsExpanded && (
                    <div data-testid="sidebar-chat-list" className="w-full pt-0.5">
                      {threads.length === 0 ? (
                        pinnedOnly ? (
                          <p className="px-2.5 py-2 text-xs text-[var(--text-muted)]">
                            No pinned chats yet.
                          </p>
                        ) : null
                      ) : (
                        <ul className="m-0 flex w-full list-none flex-col gap-0.5 p-0">
                          {threads.map((thread) => {
                            const isActive = activeView === 'chat' && activeThreadId === thread.id;
                            const isRenaming = renamingThreadId === thread.id;
                            const isMenuOpen = openThreadMenu?.id === thread.id;

                            return (
                              <li key={thread.id} className="group/chatitem relative">
                                {isRenaming ? (
                                  <form
                                    onSubmit={(e) => {
                                      e.preventDefault();
                                      commitRename(thread.id);
                                    }}
                                    className="px-1.5 py-0.5"
                                  >
                                    <input
                                      type="text"
                                      value={renameDraft}
                                      onChange={(e) => setRenameDraft(e.target.value)}
                                      onBlur={() => commitRename(thread.id)}
                                      onKeyDown={(e) => {
                                        if (e.key === 'Escape') {
                                          setRenamingThreadId(null);
                                          setRenameDraft('');
                                        }
                                      }}
                                      autoFocus
                                      aria-label="Rename chat"
                                      className="h-7 w-full rounded-md border border-[var(--border-darker)] bg-[var(--bg-input)] px-2 text-sm text-[var(--text-default)] focus:outline-none focus:ring-2 focus:ring-[#fa500f]/25"
                                    />
                                  </form>
                                ) : (
                                  <div
                                    className={`flex h-8 w-full items-center rounded-md ps-2.5 pe-1.5 transition-colors ${
                                      isActive
                                        ? 'bg-[var(--state-soft)] text-[var(--text-default)]'
                                        : 'text-[var(--text-default)] hover:bg-[var(--state-ghost-hover)]'
                                    }`}
                                  >
                                    <button
                                      type="button"
                                      onClick={() => {
                                        onSelectThread(thread.id);
                                        onCloseMobile();
                                      }}
                                      className="flex-1 min-w-0 truncate text-left text-[13.5px] leading-5 font-normal cursor-pointer focus-visible:outline-none"
                                    >
                                      {thread.title}
                                    </button>

                                    <div
                                      className={`ms-1 flex shrink-0 items-center gap-0.5 transition-opacity duration-150 ${
                                        isMenuOpen
                                          ? 'opacity-100'
                                          : 'opacity-0 group-hover/chatitem:opacity-100 focus-within:opacity-100'
                                      }`}
                                    >
                                      <button
                                        type="button"
                                        aria-label={thread.pinned ? `Unpin ${thread.title}` : `Pin ${thread.title}`}
                                        aria-pressed={thread.pinned}
                                        onClick={(e) => {
                                          e.stopPropagation();
                                          onTogglePinThread(thread.id);
                                        }}
                                        className={`flex size-6 items-center justify-center rounded-md transition-colors cursor-pointer ${
                                          thread.pinned
                                            ? 'text-[#fa500f] hover:bg-[var(--state-soft-hover)]'
                                            : 'text-[var(--text-muted)] hover:bg-[var(--state-soft-hover)] hover:text-[var(--text-default)]'
                                        }`}
                                      >
                                        <Pin className="size-3.5 stroke-[1.65]" />
                                      </button>
                                      <button
                                        type="button"
                                        aria-label={`More options for ${thread.title}`}
                                        aria-haspopup="menu"
                                        aria-expanded={isMenuOpen}
                                        onMouseDown={(e) => e.stopPropagation()}
                                        onClick={(e) => {
                                          e.stopPropagation();
                                          setOpenProjectMenu(null);
                                          if (isMenuOpen) {
                                            setOpenThreadMenu(null);
                                            return;
                                          }
                                          const rect = e.currentTarget.getBoundingClientRect();
                                          const menuWidth = 208;
                                          const maxLeft = Math.max(12, window.innerWidth - menuWidth - 12);
                                          setOpenThreadMenu({
                                            id: thread.id,
                                            top: Math.min(rect.bottom + 6, window.innerHeight - 160),
                                            left: Math.min(rect.left - 12, maxLeft),
                                          });
                                        }}
                                        className={`flex size-6 items-center justify-center rounded-md transition-colors cursor-pointer ${
                                          isMenuOpen
                                            ? 'bg-[var(--state-soft-hover)] text-[var(--text-default)]'
                                            : 'text-[var(--text-muted)] hover:bg-[var(--state-soft-hover)] hover:text-[var(--text-default)]'
                                        }`}
                                      >
                                        <MoreVertical className="size-3.5 stroke-[1.75]" />
                                      </button>
                                    </div>
                                  </div>
                                )}
                              </li>
                            );
                          })}
                        </ul>
                      )}
                    </div>
                  )}
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Pinned Sidebar Footer */}
      <div className="relative flex flex-col gap-2 bg-[var(--bg-sidebar)] px-3 py-2.5 before:pointer-events-none before:absolute before:inset-x-0 before:top-0 before:h-[0.5px] before:bg-[var(--border-default)] before:content-['']">
        {/* User Account Button */}
        <div className="relative" ref={accountMenuRef}>
          <button
            type="button"
            aria-label="Open account menu"
            aria-haspopup="menu"
            aria-expanded={accountMenuOpen}
            onClick={() => setAccountMenuOpen((v) => !v)}
            className="flex min-h-11 w-full items-center justify-start gap-3 overflow-hidden rounded-lg px-2 py-1.5 text-left transition-colors hover:bg-[var(--state-ghost-hover)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--border-darker)] cursor-pointer"
          >
            <div className="flex size-8 shrink-0 items-center justify-center rounded-lg bg-[var(--secondary-200)] text-xs font-semibold text-[var(--text-subtle)] dark:text-[#b4b4b8]">
              {getInitials(profile.firstName, profile.lastName)}
            </div>
            <div className="grid flex-1 min-w-0 content-center text-left leading-tight">
              <span className="truncate text-[13.5px] font-medium text-[var(--text-default)]">
                {`${profile.firstName} ${profile.lastName}`.trim() || 'Yashraj Mangnale'}
              </span>
              <span className="truncate text-xs text-[var(--text-muted)] mt-0.5">
                {activeWorkspace}
              </span>
            </div>
          </button>

          <AccountMenu
            open={accountMenuOpen}
            onClose={() => setAccountMenuOpen(false)}
            profile={profile}
            activeOrganization={activeOrganization}
            onSelectOrganization={onSelectOrganization}
            activeWorkspace={activeWorkspace}
            onSelectWorkspace={onSelectWorkspace}
            theme={theme}
            onThemeChange={onThemeChange}
            onOpenSettings={(tab) => {
              onCloseMobile();
              onOpenSettings(tab);
            }}
            onLogOut={() => {
              onCloseMobile();
              onLogOut();
            }}
            exploreLinks={exploreLinks}
          />
        </div>

        {/* Mobile-only Help Center Footer Action (matches mobile drawer reference) */}
        <div className="relative md:hidden pt-1 border-t border-[var(--border-default)]">
          <button
            type="button"
            aria-expanded={helpNoticeOpen}
            onClick={() => setHelpNoticeOpen((v) => !v)}
            className="flex h-9 w-full items-center justify-center gap-2 rounded-md border border-[var(--border-darker)]/80 bg-[var(--bg-sidebar)] px-3 text-[13.5px] font-medium text-[var(--text-default)] transition-colors hover:bg-[var(--state-ghost-hover)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--border-darker)] cursor-pointer"
          >
            <CircleHelp className="size-4 shrink-0 text-[var(--text-default)] stroke-[1.65]" />
            <span>Help Center</span>
          </button>

          {helpNoticeOpen && (
            <div
              role="menu"
              aria-label="Help Center options"
              className="animate-soodoh-fade absolute bottom-[calc(100%+8px)] left-0 right-0 z-50 rounded-xl border border-[var(--border-default)] bg-[var(--bg-card)] p-1.5 shadow-xl"
            >
              <a
                href="https://help.soodoh.ai"
                target="_blank"
                rel="noopener noreferrer"
                onClick={() => setHelpNoticeOpen(false)}
                className="flex w-full items-center justify-between rounded-lg px-2.5 py-2 text-xs font-medium text-[var(--text-default)] hover:bg-[var(--bg-subtle)]"
              >
                <span>Documentation &amp; Guides</span>
              </a>
              <button
                type="button"
                onClick={() => {
                  setHelpNoticeOpen(false);
                  onCloseMobile();
                  onOpenSettings('preferences');
                }}
                className="flex w-full items-center justify-between rounded-lg px-2.5 py-2 text-left text-xs font-medium text-[var(--text-default)] hover:bg-[var(--bg-subtle)] cursor-pointer"
              >
                <span>Workspace Settings</span>
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );

  return (
    <>
      {/* Desktop Sidebar */}
      <div
        className={`relative hidden md:block shrink-0 h-full ${
          isResizing
            ? 'transition-none'
            : 'transition-[width] duration-200 ease-[cubic-bezier(0.22,1,0.36,1)]'
        }`}
        style={{ width: collapsed ? 0 : width }}
      >
        <aside
          aria-label="Sidebar navigation"
          aria-hidden={collapsed}
          className={`fixed inset-y-0 start-0 z-40 hidden md:flex h-dvh will-change-transform after:pointer-events-none after:absolute after:inset-y-0 after:end-0 after:w-[0.5px] after:bg-[var(--border-default)] after:content-[''] ${
            isResizing
              ? 'transition-none'
              : 'transition-transform duration-200 ease-[cubic-bezier(0.22,1,0.36,1)]'
          } ${collapsed ? '-translate-x-full pointer-events-none' : 'translate-x-0'}`}
          style={{ width }}
        >
          {sidebarInner}

          {/* Resize Handle */}
          {!collapsed && (
            <div
              role="separator"
              aria-orientation="vertical"
              aria-label="Resize sidebar"
              aria-valuemin={SIDEBAR_MIN_WIDTH}
              aria-valuemax={SIDEBAR_MAX_WIDTH}
              aria-valuenow={width}
              tabIndex={0}
              onPointerDown={() => setIsResizing(true)}
              onKeyDown={(e) => {
                if (e.key === 'ArrowRight') onWidthChange(clampSidebarWidth(width + 16));
                if (e.key === 'ArrowLeft') onWidthChange(clampSidebarWidth(width - 16));
              }}
              className="group/resize absolute inset-y-0 -end-1 z-30 w-2 cursor-col-resize touch-none select-none focus-visible:outline-none"
            >
              <div
                className={`absolute inset-y-0 left-1/2 w-px -translate-x-1/2 transition-opacity ${
                  isResizing
                    ? 'bg-[#fa500f] opacity-100'
                    : 'bg-[var(--border-darker)] opacity-0 group-hover/resize:opacity-100'
                }`}
              />
            </div>
          )}
        </aside>
      </div>

      {/* Mobile Offcanvas Drawer Overlay (smooth slide + backdrop fade) */}
      <AnimatePresence>
        {mobileOpen && (
          <div className="fixed inset-0 z-50 flex md:hidden">
            <motion.div
              key="mobile-sidebar-backdrop"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.18, ease: 'easeOut' }}
              className="fixed inset-0 bg-black/55 backdrop-blur-[1px]"
              onClick={onCloseMobile}
              aria-hidden="true"
            />
            <motion.aside
              key="mobile-sidebar-drawer"
              aria-label="Mobile navigation"
              initial={{ x: '-100%' }}
              animate={{ x: 0 }}
              exit={{ x: '-100%' }}
              transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
              className="relative z-10 flex h-dvh w-[240px] max-w-[82vw] flex-col border-r border-[var(--border-default)] bg-[var(--bg-sidebar)] shadow-2xl will-change-transform"
            >
              {sidebarInner}
            </motion.aside>
          </div>
        )}
      </AnimatePresence>
      {/* Floating Project Context Menu (fixed so it overlaps sidebar edge cleanly like reference) */}
      {openProjectMenu && activeMenuProject && (
        <div
          role="menu"
          aria-label={`Project menu for ${activeMenuProject.name}`}
          onMouseDown={(e) => e.stopPropagation()}
          style={{ top: openProjectMenu.top, left: openProjectMenu.left }}
          className="animate-soodoh-fade fixed z-[60] w-52 rounded-xl border border-[var(--border-darker)] bg-[var(--bg-card)] p-1 shadow-2xl"
        >
          <button
            type="button"
            role="menuitem"
            onClick={() => {
              setRenamingProjectId(activeMenuProject.id);
              setProjectRenameDraft(activeMenuProject.name);
              setOpenProjectMenu(null);
            }}
            className="flex min-h-9 w-full items-center gap-2.5 rounded-lg px-2.5 py-2 text-left text-sm text-[var(--text-default)] transition-colors hover:bg-[var(--state-ghost-hover)] cursor-pointer"
          >
            <Pencil className="size-4 text-[var(--text-default)] stroke-[1.6]" />
            <span>Rename</span>
          </button>

          <div role="separator" className="-mx-1 my-1 h-px bg-[var(--border-darker)]/70" />

          <button
            type="button"
            role="menuitem"
            disabled={activeMenuProjectIndex <= 0}
            aria-disabled={activeMenuProjectIndex <= 0}
            onClick={() => {
              onMoveProject(activeMenuProject.id, 'up');
              setOpenProjectMenu(null);
            }}
            className="flex min-h-9 w-full items-center gap-2.5 rounded-lg px-2.5 py-2 text-left text-sm text-[var(--text-default)] transition-colors hover:bg-[var(--state-ghost-hover)] disabled:pointer-events-none disabled:opacity-45 cursor-pointer"
          >
            <ArrowUp className="size-4 stroke-[1.6]" />
            <span>Move up</span>
          </button>

          <button
            type="button"
            role="menuitem"
            disabled={activeMenuProjectIndex >= projects.length - 1}
            aria-disabled={activeMenuProjectIndex >= projects.length - 1}
            onClick={() => {
              onMoveProject(activeMenuProject.id, 'down');
              setOpenProjectMenu(null);
            }}
            className="flex min-h-9 w-full items-center gap-2.5 rounded-lg px-2.5 py-2 text-left text-sm text-[var(--text-default)] transition-colors hover:bg-[var(--state-ghost-hover)] disabled:pointer-events-none disabled:opacity-45 cursor-pointer"
          >
            <ArrowDown className="size-4 stroke-[1.6]" />
            <span>Move down</span>
          </button>

          <div role="separator" className="-mx-1 my-1 h-px bg-[var(--border-darker)]/70" />

          <button
            type="button"
            role="menuitem"
            onClick={() => {
              onDeleteProject(activeMenuProject.id);
              setOpenProjectMenu(null);
            }}
            className="flex min-h-9 w-full items-center gap-2.5 rounded-lg px-2.5 py-2 text-left text-sm text-[var(--text-default)] transition-colors hover:bg-[#ef4444]/10 hover:text-[#ef4444] cursor-pointer"
          >
            <Trash2 className="size-4 stroke-[1.6]" />
            <span>Delete</span>
          </button>
        </div>
      )}
      {/* Floating Chat Context Menu (matches Project menu 1:1) */}
      {openThreadMenu && activeMenuThread && (
        <div
          role="menu"
          aria-label={`Chat menu for ${activeMenuThread.title}`}
          onMouseDown={(e) => e.stopPropagation()}
          style={{ top: openThreadMenu.top, left: openThreadMenu.left }}
          className="animate-soodoh-fade fixed z-[60] w-52 rounded-xl border border-[var(--border-darker)] bg-[var(--bg-card)] p-1 shadow-2xl"
        >
          <button
            type="button"
            role="menuitem"
            onClick={() => {
              setRenamingThreadId(activeMenuThread.id);
              setRenameDraft(activeMenuThread.title);
              setOpenThreadMenu(null);
            }}
            className="flex min-h-9 w-full items-center gap-2.5 rounded-lg px-2.5 py-2 text-left text-sm text-[var(--text-default)] transition-colors hover:bg-[var(--state-ghost-hover)] cursor-pointer"
          >
            <Pencil className="size-4 text-[var(--text-default)] stroke-[1.6]" />
            <span>Rename</span>
          </button>

          <button
            type="button"
            role="menuitem"
            onClick={() => {
              onTogglePinThread(activeMenuThread.id);
              setOpenThreadMenu(null);
            }}
            className="flex min-h-9 w-full items-center gap-2.5 rounded-lg px-2.5 py-2 text-left text-sm text-[var(--text-default)] transition-colors hover:bg-[var(--state-ghost-hover)] cursor-pointer"
          >
            <Pin className="size-4 text-[var(--text-default)] stroke-[1.6]" />
            <span>{activeMenuThread.pinned ? 'Unpin chat' : 'Pin chat'}</span>
          </button>

          <div role="separator" className="-mx-1 my-1 h-px bg-[var(--border-darker)]/70" />

          <button
            type="button"
            role="menuitem"
            onClick={() => {
              onDeleteThread(activeMenuThread.id);
              setOpenThreadMenu(null);
            }}
            className="flex min-h-9 w-full items-center gap-2.5 rounded-lg px-2.5 py-2 text-left text-sm text-[var(--text-default)] transition-colors hover:bg-[#ef4444]/10 hover:text-[#ef4444] cursor-pointer"
          >
            <Trash2 className="size-4 stroke-[1.6]" />
            <span>Delete</span>
          </button>
        </div>
      )}
    </>
  );
}
