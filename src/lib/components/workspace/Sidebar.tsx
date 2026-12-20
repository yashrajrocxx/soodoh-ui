import React, { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import {
  ArrowDown,
  ArrowUp,
  ChevronDown,
  ChevronRight,
  CircleHelp,
  Clock,
  Filter,
  Folder,
  FolderPlus,
  Laptop,
  Moon,
  MoreVertical,
  PanelLeft,
  Pencil,
  Pin,
  Plus,
  Search,
  Settings,
  SquarePen,
  Sun,
  Terminal,
  Trash2,
  X,
} from '../PixelIcons';
import {
  ChatThread,
  NavView,
  ProjectItem,
  SIDEBAR_MAX_WIDTH,
  SIDEBAR_MIN_WIDTH,
  clampSidebarWidth,
  getInitials,
} from '../../data/workspaceData';
import {
  AppsGridIcon,
  ContextNodesIcon,
  SoodohMark,
} from '../SoodohIcons';
import { AccountMenu, ThemePreference, type ExploreRouteLink } from './AccountMenu';
import type { SettingsTabId, UserProfile } from './SettingsDialog';
import { getTactileButtonClassName } from '../ui/TactileButton';
import {
  DropdownMenu,
  DropdownMenuDivider,
  DropdownMenuItem,
  DropdownMenuLink,
} from '../ui/DropdownMenu';

interface SidebarProps {
  width: number;
  onWidthChange: (next: number) => void;
  collapsed: boolean;
  onToggleCollapse: () => void;
  mobileOpen: boolean;
  onCloseMobile: () => void;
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

const CONTEXT_SUBITEMS: { id: NavView; label: string }[] = [
  { id: 'skills', label: 'Skills' },
  { id: 'agents', label: 'Agents' },
  { id: 'knowledge', label: 'Knowledge' },
  { id: 'connectors', label: 'Connectors' },
  { id: 'libraries', label: 'Libraries' },
  { id: 'instructions', label: 'Instructions' },
];

export const Sidebar = React.memo(function Sidebar({
  width,
  onWidthChange,
  collapsed,
  onToggleCollapse,
  mobileOpen,
  onCloseMobile,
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
  const activeContextIndex = CONTEXT_SUBITEMS.findIndex((item) => item.id === activeView);
  const isContextSubActive = activeContextIndex >= 0;
  const [contextExpanded, setContextExpanded] = useState(isContextSubActive);
  const [projectsExpanded, setProjectsExpanded] = useState(true);
  const [chatsExpanded, setChatsExpanded] = useState(true);
  const [accountMenuOpen, setAccountMenuOpen] = useState(false);
  const [mobileAccountMenuOpen, setMobileAccountMenuOpen] = useState(false);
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
  const [projectDraftError, setProjectDraftError] = useState<string | null>(null);
  const [isResizing, setIsResizing] = useState(false);
  const [helpNoticeOpen, setHelpNoticeOpen] = useState(false);
  const [mobileMoreContextOpen, setMobileMoreContextOpen] = useState(isContextSubActive);

  const accountMenuRef = useRef<HTMLDivElement>(null);
  const mobileAccountMenuRef = useRef<HTMLDivElement>(null);
  const longPressTimerRef = useRef<number | null>(null);
  const longPressOriginRef = useRef<{ x: number; y: number } | null>(null);
  const longPressTriggeredRef = useRef(false);

  const clearLongPress = () => {
    if (longPressTimerRef.current !== null) {
      window.clearTimeout(longPressTimerRef.current);
      longPressTimerRef.current = null;
    }
    longPressOriginRef.current = null;
  };

  useEffect(() => () => clearLongPress(), []);

  const openThreadMenuAt = (threadId: string, clientX: number, clientY: number) => {
    setOpenProjectMenu(null);
    const menuWidth = 224;
    const menuHeight = 148;
    const left = Math.max(12, Math.min(clientX - 12, window.innerWidth - menuWidth - 12));
    const top = Math.max(12, Math.min(clientY + 6, window.innerHeight - menuHeight - 12));
    setOpenThreadMenu({ id: threadId, top, left });
  };

  const handleThreadPointerDown = (
    threadId: string,
    e: React.PointerEvent<HTMLElement>
  ) => {
    if (e.pointerType === 'mouse' && e.button !== 0) return;
    longPressTriggeredRef.current = false;
    clearLongPress();
    const { clientX, clientY } = e;
    longPressOriginRef.current = { x: clientX, y: clientY };
    longPressTimerRef.current = window.setTimeout(() => {
      longPressTriggeredRef.current = true;
      longPressTimerRef.current = null;
      try {
        navigator.vibrate?.(12);
      } catch {
        // Ignore unsupported vibration API
      }
      openThreadMenuAt(threadId, clientX, clientY);
    }, 420);
  };

  const handleThreadPointerMove = (e: React.PointerEvent<HTMLElement>) => {
    const origin = longPressOriginRef.current;
    if (!origin) return;
    if (Math.hypot(e.clientX - origin.x, e.clientY - origin.y) > 8) {
      clearLongPress();
    }
  };

  useEffect(() => {
    if (isContextSubActive) {
      setContextExpanded(true);
      setMobileMoreContextOpen(true);
    }
  }, [isContextSubActive]);

  // Close desktop floating menus when sidebar collapses
  useEffect(() => {
    if (collapsed) {
      setAccountMenuOpen(false);
      setOpenThreadMenu(null);
      setOpenProjectMenu(null);
      setHelpNoticeOpen(false);
    }
  }, [collapsed]);

  // Close mobile drawer menus when drawer closes
  useEffect(() => {
    if (!mobileOpen) {
      setMobileAccountMenuOpen(false);
      setOpenThreadMenu(null);
      setOpenProjectMenu(null);
      setHelpNoticeOpen(false);
    }
  }, [mobileOpen]);

  // Close popovers on outside click or Escape (only attach listeners while a menu is open)
  const anyMenuOpen =
    accountMenuOpen ||
    mobileAccountMenuOpen ||
    openThreadMenu !== null ||
    openProjectMenu !== null ||
    helpNoticeOpen;

  useEffect(() => {
    if (!anyMenuOpen) return undefined;
    function handleOutsideClick(e: MouseEvent) {
      const target = e.target as Node;
      if (accountMenuRef.current && !accountMenuRef.current.contains(target)) {
        setAccountMenuOpen(false);
      }
      if (mobileAccountMenuRef.current && !mobileAccountMenuRef.current.contains(target)) {
        setMobileAccountMenuOpen(false);
      }
      setOpenThreadMenu((prev) => (prev ? null : prev));
      setOpenProjectMenu((prev) => (prev ? null : prev));
    }
    function handleKeyDown(e: KeyboardEvent) {
      if (e.key === 'Escape') {
        setAccountMenuOpen(false);
        setMobileAccountMenuOpen(false);
        setOpenThreadMenu(null);
        setOpenProjectMenu(null);
        setHelpNoticeOpen(false);
      }
    }
    document.addEventListener('mousedown', handleOutsideClick);
    document.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('mousedown', handleOutsideClick);
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, [anyMenuOpen]);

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
    if (!cleaned) {
      setProjectDraftError('Enter a project name.');
      return;
    }
    onCreateProject(cleaned);
    setProjectDraft('');
    setProjectDraftError(null);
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
    <div className="relative flex h-full w-full flex-col bg-[var(--bg-sidebar)] text-[var(--text-default)] select-none">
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

        {/* Primary Navigation + Scrollable Projects & Chats */}
        <div className="min-h-0 flex-1 pt-1 flex flex-col overflow-hidden">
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
                    <span className="truncate leading-5">New Chat</span>
                  </button>
                </li>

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
                        transition={{ duration: 0.13, ease: [0.22, 1, 0.36, 1] }}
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

                          {CONTEXT_SUBITEMS.map((sub) => {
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
                        className={`size-3 text-[var(--text-muted)] transition-[transform,opacity] duration-150 ease-[cubic-bezier(0.32,0.72,0,1)] ${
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
                    <form noValidate onSubmit={handleProjectSubmit} className="px-1.5 pb-1.5 pt-0.5">
                      <div className="flex items-center gap-1.5 rounded-md border border-[var(--border-darker)] bg-[var(--bg-input)] px-2 py-1">
                        <FolderPlus className="size-3.5 text-[var(--text-muted)] shrink-0" />
                        <input
                          type="text"
                          value={projectDraft}
                          onChange={(e) => {
                            setProjectDraft(e.target.value);
                            setProjectDraftError(null);
                          }}
                          onKeyDown={(e) => {
                            if (e.key === 'Escape') {
                              setAddingProject(false);
                              setProjectDraft('');
                              setProjectDraftError(null);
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
                      {projectDraftError && (
                        <p role="alert" className="mt-1 px-1 text-[11px] text-[#dc2626] dark:text-[#f87171]">
                          {projectDraftError}
                        </p>
                      )}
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
                      <span>Chats</span>
                      <ChevronDown
                        className={`size-3 text-[var(--text-muted)] transition-[transform,opacity] duration-150 ease-[cubic-bezier(0.32,0.72,0,1)] ${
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
                      <button
                        type="button"
                        aria-label="New Chat from section"
                        title="New Chat"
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
                                      onPointerDown={(e) => handleThreadPointerDown(thread.id, e)}
                                      onPointerMove={handleThreadPointerMove}
                                      onPointerUp={clearLongPress}
                                      onPointerCancel={clearLongPress}
                                      onPointerLeave={clearLongPress}
                                      onContextMenu={(e) => {
                                        e.preventDefault();
                                        clearLongPress();
                                        openThreadMenuAt(thread.id, e.clientX, e.clientY);
                                      }}
                                      onClick={() => {
                                        if (longPressTriggeredRef.current) {
                                          longPressTriggeredRef.current = false;
                                          return;
                                        }
                                        onSelectThread(thread.id);
                                        onCloseMobile();
                                      }}
                                      className="flex-1 min-w-0 truncate text-left text-[13.5px] leading-5 font-normal cursor-pointer focus-visible:outline-none select-none [-webkit-touch-callout:none]"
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
            data-popup-trigger=""
            data-state={accountMenuOpen ? 'open' : 'closed'}
            onClick={() => setAccountMenuOpen((v) => !v)}
            className={`apple-press-soft flex min-h-11 w-full items-center justify-start gap-3 overflow-hidden rounded-[8px] px-2 py-1.5 text-left transition-colors duration-75 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--border-darker)] cursor-pointer ${
              accountMenuOpen
                ? 'bg-[var(--bg-state-ghost-press)]'
                : 'hover:bg-[var(--state-ghost-hover)]'
            }`}
          >
            <div className="flex size-8 shrink-0 items-center justify-center rounded-[8px] bg-[var(--secondary-200)] text-xs font-semibold text-[var(--text-subtle)] dark:text-[#b4b4b8]">
              {getInitials(profile.firstName, profile.lastName)}
            </div>
            <div className="grid flex-1 min-w-0 content-center text-left leading-tight">
              <span className="truncate text-[13.5px] font-medium text-[var(--text-default)]">
                {`${profile.firstName} ${profile.lastName}`.trim() || 'Soodoh User'}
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

          <AnimatePresence>
            {helpNoticeOpen && (
              <DropdownMenu
                key="sidebar-help-menu"
                transformOrigin="bottom center"
                aria-label="Help Center options"
                className="absolute bottom-[calc(100%+8px)] left-0 right-0 z-50"
              >
                <DropdownMenuLink
                  href="https://soodoh.ai/help"
                  label="Documentation & Guides"
                  onClick={() => setHelpNoticeOpen(false)}
                />
                <DropdownMenuItem
                  label="Workspace Settings"
                  onClick={() => {
                    setHelpNoticeOpen(false);
                    onCloseMobile();
                    onOpenSettings('preferences');
                  }}
                />
              </DropdownMenu>
            )}
          </AnimatePresence>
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

      {/* Mobile Offcanvas Drawer Overlay */}
      <AnimatePresence>
        {mobileOpen && (
          <div className="fixed inset-0 z-50 flex md:hidden">
            <motion.div
              key="mobile-sidebar-backdrop"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.12, ease: 'easeOut' }}
              className="fixed inset-0 bg-black/45"
              onClick={onCloseMobile}
              aria-hidden="true"
            />
            <motion.aside
              key="mobile-sidebar-drawer"
              aria-label="Mobile navigation"
              initial={{ x: '-100%' }}
              animate={{ x: 0 }}
              exit={{ x: '-100%' }}
              transition={{ duration: 0.2, ease: [0.22, 1, 0.36, 1] }}
              className="relative z-10 flex h-dvh w-[84vw] max-w-[320px] flex-col border-r border-[var(--border-default)] bg-[var(--bg-sidebar)] shadow-2xl will-change-transform"
            >
              {/* Static Brand Header + Search + Close */}
              <div className="flex shrink-0 items-center justify-between px-4 pt-4 pb-2.5">
                <div className="flex items-center gap-2.5 select-none ps-1">
                  <span className="flex size-7 shrink-0 items-center justify-center rounded-[6px] bg-[#fa500f]">
                    <SoodohMark className="w-[13px] h-[16px] text-white" />
                  </span>
                  <span className="text-[21px] leading-none font-semibold tracking-[-0.025em] text-[var(--text-default)]">
                    soodoh
                  </span>
                </div>
                <div className="flex items-center gap-0.5">
                  <button
                    type="button"
                    aria-label="Search chats"
                    onClick={() => {
                      onCloseMobile();
                      onOpenSearch();
                    }}
                    className="apple-press flex size-9 items-center justify-center rounded-full text-[var(--text-muted)] hover:bg-[var(--state-soft)] hover:text-[var(--text-default)] cursor-pointer"
                  >
                    <Search className="size-[17px]" />
                  </button>
                  <button
                    type="button"
                    aria-label="Close sidebar"
                    onClick={onCloseMobile}
                    className="apple-press flex size-9 items-center justify-center rounded-full text-[var(--text-muted)] hover:bg-[var(--state-soft)] hover:text-[var(--text-default)] cursor-pointer"
                  >
                    <X className="size-[17px]" />
                  </button>
                </div>
              </div>

              {/* Scrollable Recents & More Lists */}
              <div className="relative flex-1 min-h-0 flex flex-col">
              <div className="flex-1 min-h-0 overflow-y-auto overscroll-contain px-3 pt-1.5 pb-6 soodoh-scrollbar">
                {/* Recents Section */}
                <div>
                  <div className="mb-1 px-2.5 text-[12px] font-medium text-[var(--text-muted)]">
                    Recents
                  </div>
                  <div className="flex flex-col gap-0.5">
                    {threads.length === 0 ? (
                      <p className="px-2.5 py-2 text-[13.5px] text-[var(--text-muted)]">
                        No recent chats yet
                      </p>
                    ) : (
                      threads.slice(0, 6).map((thread) => {
                        const isActive = activeView === 'chat' && activeThreadId === thread.id;
                        const isRenaming = renamingThreadId === thread.id;
                        const isMenuOpen = openThreadMenu?.id === thread.id;

                        if (isRenaming) {
                          return (
                            <form
                              key={thread.id}
                              onSubmit={(e) => {
                                e.preventDefault();
                                commitRename(thread.id);
                              }}
                              className="px-1 py-0.5"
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
                                className="h-9 w-full rounded-xl border border-[var(--border-darker)] bg-[var(--bg-input)] px-2.5 text-[14.5px] text-[var(--text-default)] focus:outline-none focus:ring-2 focus:ring-[#fa500f]/25"
                              />
                            </form>
                          );
                        }

                        return (
                          <button
                            key={thread.id}
                            type="button"
                            data-mobile-chat-item={thread.id}
                            onPointerDown={(e) => handleThreadPointerDown(thread.id, e)}
                            onPointerMove={handleThreadPointerMove}
                            onPointerUp={clearLongPress}
                            onPointerCancel={clearLongPress}
                            onPointerLeave={clearLongPress}
                            onContextMenu={(e) => {
                              e.preventDefault();
                              clearLongPress();
                              openThreadMenuAt(thread.id, e.clientX, e.clientY);
                            }}
                            onClick={() => {
                              if (longPressTriggeredRef.current) {
                                longPressTriggeredRef.current = false;
                                return;
                              }
                              onSelectThread(thread.id);
                              onCloseMobile();
                            }}
                            className={`apple-press-soft flex w-full items-center justify-between gap-2.5 rounded-xl px-2.5 py-1.5 text-left cursor-pointer select-none [-webkit-touch-callout:none] ${
                              isActive || isMenuOpen
                                ? 'bg-[var(--state-soft)] text-[var(--text-default)] font-medium'
                                : 'text-[var(--text-default)] hover:bg-[var(--state-ghost-hover)]'
                            }`}
                          >
                            <span className="truncate text-[14.5px] leading-[21px]">
                              {thread.title}
                            </span>
                            <span className="flex shrink-0 items-center gap-1.5">
                              {thread.pinned && (
                                <Pin className="size-3.5 text-[#fa500f]" aria-label="Pinned" />
                              )}
                              {thread.projectId && (
                                <Folder className="size-4 text-[var(--text-muted)]" />
                              )}
                            </span>
                          </button>
                        );
                      })
                    )}

                    <button
                      type="button"
                      onClick={() => {
                        onCloseMobile();
                        onOpenSearch();
                      }}
                      className="apple-press-soft mt-0.5 flex w-full items-center justify-between rounded-xl px-2.5 py-1.5 text-left text-[13.5px] text-[var(--text-muted)] hover:bg-[var(--state-ghost-hover)] hover:text-[var(--text-default)] cursor-pointer"
                    >
                      <span>View all</span>
                      <ChevronRight className="size-4 shrink-0" />
                    </button>
                  </div>
                </div>

                {/* More Section — houses every destination and setting from the removed bottom navbar */}
                <div className="mt-4">
                  <div className="mb-1 px-2.5 text-[12px] font-medium text-[var(--text-muted)]">
                    More
                  </div>
                  <div className="flex flex-col gap-0.5">
                    <button
                      type="button"
                      aria-current={activeView === 'projects-hub' || activeView === 'project' ? 'page' : undefined}
                      onClick={() => {
                        onSelectView('projects-hub');
                        onCloseMobile();
                      }}
                      className={`apple-press-soft flex w-full items-center gap-3 rounded-xl px-2.5 py-2 text-left text-[14px] cursor-pointer ${
                        activeView === 'projects-hub' || activeView === 'project'
                          ? 'bg-[var(--state-soft)] text-[var(--text-default)] font-medium'
                          : 'text-[var(--text-default)] hover:bg-[var(--state-ghost-hover)]'
                      }`}
                    >
                      <Folder className="size-[17px] shrink-0 text-[var(--text-subtle)]" />
                      <span className="flex-1 truncate">Projects</span>
                      <span className="font-mono text-[11px] tabular-nums text-[var(--text-muted)]">
                        {projects.length}
                      </span>
                    </button>

                    {/* Expandable Context Group */}
                    <div>
                      <button
                        type="button"
                        aria-expanded={mobileMoreContextOpen}
                        onClick={() => setMobileMoreContextOpen((prev) => !prev)}
                        className={`apple-press-soft flex w-full items-center gap-3 rounded-xl px-2.5 py-2 text-left text-[14px] cursor-pointer ${
                          activeView === 'context-hub' || isContextSubActive
                            ? 'text-[var(--text-default)] font-medium'
                            : 'text-[var(--text-default)] hover:bg-[var(--state-ghost-hover)]'
                        }`}
                      >
                        <ContextNodesIcon className="size-[17px] shrink-0 text-[var(--text-subtle)]" />
                        <span className="flex-1 truncate">Context</span>
                        <ChevronDown
                          className={`size-4 shrink-0 text-[var(--text-muted)] transition-transform duration-200 ease-[cubic-bezier(0.32,0.72,0,1)] ${
                            mobileMoreContextOpen ? 'rotate-180' : ''
                          }`}
                        />
                      </button>

                      <AnimatePresence initial={false}>
                        {mobileMoreContextOpen && (
                          <motion.div
                            key="mob-more-context-list"
                            initial={{ height: 0, opacity: 0 }}
                            animate={{ height: 'auto', opacity: 1 }}
                            exit={{ height: 0, opacity: 0 }}
                            transition={{ duration: 0.13, ease: [0.22, 1, 0.36, 1] }}
                            className="overflow-hidden"
                          >
                            <ul className="relative m-0 flex list-none flex-col gap-0.5 py-0.5">
                              <li aria-hidden="true" className="pointer-events-none absolute inset-y-1 start-[18px] z-10 w-px bg-[var(--basic-gray-alpha-4)]" />
                              {CONTEXT_SUBITEMS.map((sub) => {
                                const isSubActive = activeView === sub.id;
                                return (
                                  <li key={`mob-ctx-${sub.id}`} className="relative">
                                    {isSubActive && (
                                      <span
                                        aria-hidden="true"
                                        className="pointer-events-none absolute start-[18px] top-1/2 z-20 h-[56%] w-[1.5px] -translate-y-1/2 rounded-full bg-[#fa500f]"
                                      />
                                    )}
                                    <button
                                      type="button"
                                      aria-current={isSubActive ? 'page' : undefined}
                                      onClick={() => {
                                        onSelectView(sub.id);
                                        onCloseMobile();
                                      }}
                                      className={`apple-press-soft flex h-8 w-full items-center rounded-xl pe-3 ps-9 text-left text-[13.5px] cursor-pointer ${
                                        isSubActive
                                          ? 'bg-[var(--state-soft)] text-[var(--text-default)] font-medium'
                                          : 'text-[var(--text-subtle)] hover:bg-[var(--state-ghost-hover)] hover:text-[var(--text-default)]'
                                      }`}
                                    >
                                      <span className="truncate">{sub.label}</span>
                                    </button>
                                  </li>
                                );
                              })}
                            </ul>
                          </motion.div>
                        )}
                      </AnimatePresence>
                    </div>

                    <button
                      type="button"
                      aria-current={activeView === 'apps' ? 'page' : undefined}
                      onClick={() => {
                        onSelectView('apps');
                        onCloseMobile();
                      }}
                      className={`apple-press-soft flex w-full items-center gap-3 rounded-xl px-2.5 py-2 text-left text-[14px] cursor-pointer ${
                        activeView === 'apps'
                          ? 'bg-[var(--state-soft)] text-[var(--text-default)] font-medium'
                          : 'text-[var(--text-default)] hover:bg-[var(--state-ghost-hover)]'
                      }`}
                    >
                      <AppsGridIcon className="size-[17px] shrink-0 text-[var(--text-subtle)]" />
                      <span className="flex-1 truncate">Apps</span>
                    </button>

                    <button
                      type="button"
                      aria-current={activeView === 'scheduled' ? 'page' : undefined}
                      onClick={() => {
                        onSelectView('scheduled');
                        onCloseMobile();
                      }}
                      className={`apple-press-soft flex w-full items-center gap-3 rounded-xl px-2.5 py-2 text-left text-[14px] cursor-pointer ${
                        activeView === 'scheduled'
                          ? 'bg-[var(--state-soft)] text-[var(--text-default)] font-medium'
                          : 'text-[var(--text-default)] hover:bg-[var(--state-ghost-hover)]'
                      }`}
                    >
                      <Clock className="size-[17px] shrink-0 text-[var(--text-subtle)]" />
                      <span className="flex-1 truncate">Scheduled</span>
                    </button>

                    <button
                      type="button"
                      aria-current={activeView === 'extensions' ? 'page' : undefined}
                      onClick={() => {
                        onSelectView('extensions');
                        onCloseMobile();
                      }}
                      className={`apple-press-soft flex w-full items-center gap-3 rounded-xl px-2.5 py-2 text-left text-[14px] cursor-pointer ${
                        activeView === 'extensions'
                          ? 'bg-[var(--state-soft)] text-[var(--text-default)] font-medium'
                          : 'text-[var(--text-default)] hover:bg-[var(--state-ghost-hover)]'
                      }`}
                    >
                      <Terminal className="size-[17px] shrink-0 text-[var(--text-subtle)]" />
                      <span className="flex-1 truncate">Extensions</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => {
                        onCloseMobile();
                        onOpenSettings('profile');
                      }}
                      className="apple-press-soft flex w-full items-center gap-3 rounded-xl px-2.5 py-2 text-left text-[14px] text-[var(--text-default)] hover:bg-[var(--state-ghost-hover)] cursor-pointer"
                    >
                      <Settings className="size-[17px] shrink-0 text-[var(--text-subtle)]" />
                      <span className="flex-1 truncate">Settings</span>
                      <ChevronRight className="size-4 shrink-0 text-[var(--text-muted)]" />
                    </button>
                  </div>

                  {/* Compact Light / Dark / System Theme Switcher tucked neatly inside More */}
                  <div className="mt-3.5 px-1.5">
                    <div className="mb-1.5 text-[12px] font-medium text-[var(--text-muted)]">
                      Appearance
                    </div>
                    <div
                      role="radiogroup"
                      aria-label="Theme preference"
                      className="grid grid-cols-3 gap-1 rounded-xl border border-[var(--border-default)]/80 bg-[var(--bg-subtle)] p-1"
                    >
                      {(
                        [
                          { id: 'light', label: 'Light', Icon: Sun },
                          { id: 'dark', label: 'Dark', Icon: Moon },
                          { id: 'system', label: 'System', Icon: Laptop },
                        ] as const
                      ).map(({ id, label, Icon }) => {
                        const active = theme === id;
                        return (
                          <button
                            key={id}
                            type="button"
                            role="radio"
                            aria-checked={active}
                            onClick={() => onThemeChange(id)}
                            className={`apple-press flex h-8 items-center justify-center gap-1.5 rounded-lg text-xs font-medium cursor-pointer ${
                              active
                                ? 'bg-[var(--bg-card)] text-[var(--text-default)] shadow-xs'
                                : 'text-[var(--text-muted)] hover:text-[var(--text-default)]'
                            }`}
                          >
                            <Icon className="size-3.5" />
                            <span>{label}</span>
                          </button>
                        );
                      })}
                    </div>
                  </div>
                </div>
              </div>
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-x-0 bottom-0 h-5 bg-gradient-to-t from-[var(--bg-sidebar)] to-transparent"
              />
              </div>

              {/* Pinned Bottom Action Bar: Profile Account Menu Trigger (left) + New Chat (right) */}
              <div className="relative flex shrink-0 items-center justify-between gap-2.5 border-t border-[var(--border-default)]/80 bg-[var(--bg-sidebar)] px-4 pt-3 pb-[max(14px,env(safe-area-inset-bottom))]">
                <div className="relative flex min-w-0 flex-1" ref={mobileAccountMenuRef}>
                  <button
                    type="button"
                    aria-label="Open account menu"
                    aria-haspopup="menu"
                    aria-expanded={mobileAccountMenuOpen}
                    data-popup-trigger=""
                    data-state={mobileAccountMenuOpen ? 'open' : 'closed'}
                    onClick={() => setMobileAccountMenuOpen((v) => !v)}
                    className={`apple-press-soft flex min-w-0 flex-1 items-center gap-2.5 rounded-[10px] px-1.5 py-1 text-left transition-colors duration-75 cursor-pointer ${
                      mobileAccountMenuOpen
                        ? 'bg-[var(--bg-state-ghost-press)]'
                        : 'hover:bg-[var(--state-ghost-hover)]'
                    }`}
                  >
                    <div className="flex size-9 shrink-0 items-center justify-center rounded-[8px] bg-[var(--secondary-200)] text-xs font-semibold text-[var(--text-subtle)] dark:text-[#b4b4b8]">
                      {getInitials(profile.firstName, profile.lastName)}
                    </div>
                    <div className="grid min-w-0 flex-1 leading-tight">
                      <span className="truncate text-[13.5px] font-medium text-[var(--text-default)]">
                        {`${profile.firstName} ${profile.lastName}`.trim() || 'Soodoh User'}
                      </span>
                      <span className="mt-0.5 truncate text-[11.5px] text-[var(--text-muted)]">
                        {activeWorkspace}
                      </span>
                    </div>
                  </button>

                  <AccountMenu
                    open={mobileAccountMenuOpen}
                    onClose={() => setMobileAccountMenuOpen(false)}
                    profile={profile}
                    activeOrganization={activeOrganization}
                    onSelectOrganization={onSelectOrganization}
                    activeWorkspace={activeWorkspace}
                    onSelectWorkspace={onSelectWorkspace}
                    theme={theme}
                    onThemeChange={onThemeChange}
                    onOpenSettings={(tab) => {
                      setMobileAccountMenuOpen(false);
                      onCloseMobile();
                      onOpenSettings(tab);
                    }}
                    onLogOut={() => {
                      setMobileAccountMenuOpen(false);
                      onCloseMobile();
                      onLogOut();
                    }}
                    exploreLinks={exploreLinks}
                  />
                </div>
                <button
                  type="button"
                  aria-label="New chat"
                  onClick={() => {
                    setMobileAccountMenuOpen(false);
                    onNewChat();
                    onCloseMobile();
                  }}
                  className={getTactileButtonClassName({
                    variant: 'primary',
                    size: 'icon',
                    className: 'size-10 rounded-[10px]',
                  })}
                >
                  <SquarePen className="size-[19px]" />
                </button>
              </div>
            </motion.aside>
          </div>
        )}
      </AnimatePresence>
      {/* Floating Project Context Menu (fixed so it overlaps sidebar edge cleanly) */}
      <AnimatePresence>
        {openProjectMenu && activeMenuProject && (
          <DropdownMenu
            key={`proj-menu-${activeMenuProject.id}`}
            transformOrigin="top left"
            aria-label={`Project menu for ${activeMenuProject.name}`}
            onMouseDown={(e) => e.stopPropagation()}
            style={{ top: openProjectMenu.top, left: openProjectMenu.left }}
            className="fixed z-[60] w-56"
          >
            <DropdownMenuItem
              icon={<Pencil className="size-4" />}
              label="Rename"
              onClick={() => {
                setRenamingProjectId(activeMenuProject.id);
                setProjectRenameDraft(activeMenuProject.name);
                setOpenProjectMenu(null);
              }}
            />

            <DropdownMenuDivider />

            <DropdownMenuItem
              icon={<ArrowUp className="size-4" />}
              label="Move up"
              disabled={activeMenuProjectIndex <= 0}
              aria-disabled={activeMenuProjectIndex <= 0}
              onClick={() => {
                onMoveProject(activeMenuProject.id, 'up');
                setOpenProjectMenu(null);
              }}
            />

            <DropdownMenuItem
              icon={<ArrowDown className="size-4" />}
              label="Move down"
              disabled={activeMenuProjectIndex >= projects.length - 1}
              aria-disabled={activeMenuProjectIndex >= projects.length - 1}
              onClick={() => {
                onMoveProject(activeMenuProject.id, 'down');
                setOpenProjectMenu(null);
              }}
            />

            <DropdownMenuDivider />

            <DropdownMenuItem
              icon={<Trash2 className="size-4" />}
              label="Delete"
              destructive
              onClick={() => {
                onDeleteProject(activeMenuProject.id);
                setOpenProjectMenu(null);
              }}
            />
          </DropdownMenu>
        )}
      </AnimatePresence>

      {/* Floating Chat Context Menu */}
      <AnimatePresence>
        {openThreadMenu && activeMenuThread && (
          <DropdownMenu
            key={`thread-menu-${activeMenuThread.id}`}
            transformOrigin="top left"
            aria-label={`Chat menu for ${activeMenuThread.title}`}
            onMouseDown={(e) => e.stopPropagation()}
            style={{ top: openThreadMenu.top, left: openThreadMenu.left }}
            className="fixed z-[60] w-56"
          >
            <DropdownMenuItem
              icon={<Pencil className="size-4" />}
              label="Rename"
              onClick={() => {
                setRenamingThreadId(activeMenuThread.id);
                setRenameDraft(activeMenuThread.title);
                setOpenThreadMenu(null);
              }}
            />

            <DropdownMenuItem
              icon={<Pin className="size-4" />}
              label={activeMenuThread.pinned ? 'Unpin chat' : 'Pin chat'}
              onClick={() => {
                onTogglePinThread(activeMenuThread.id);
                setOpenThreadMenu(null);
              }}
            />

            <DropdownMenuDivider />

            <DropdownMenuItem
              icon={<Trash2 className="size-4" />}
              label="Delete"
              destructive
              onClick={() => {
                onDeleteThread(activeMenuThread.id);
                setOpenThreadMenu(null);
              }}
            />
          </DropdownMenu>
        )}
      </AnimatePresence>
    </>
  );
});
