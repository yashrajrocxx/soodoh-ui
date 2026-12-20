import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  ChatThread,
  ConnectedApp,
  INITIAL_APPS,
  INITIAL_PROJECTS,
  INITIAL_SCHEDULED_TASKS,
  INITIAL_THREADS,
  MainCanvas,
  ModelId,
  NavView,
  ProjectFile,
  ProjectItem,
  ROOT_NAV_ENTRY,
  SIDEBAR_DEFAULT_WIDTH,
  ScheduledTask,
  SearchModal,
  SettingsDialog,
  SettingsTabId,
  Sidebar,
  UserProfile,
  appendMessageToThread,
  createThreadWithMessage,
  deleteProjectById,
  deleteThreadById,
  filterAndSortThreads,
  getBackTargetLabel,
  getFallbackBackEntry,
  getNavEntryToRestore,
  moveProjectById,
  popNavEntry,
  pruneDeletedNavEntries,
  pushNavEntry,
  renameProjectById,
  renameThreadById,
  replaceTopNavEntry,
  togglePinThread,
  updateProjectDescriptionById,
  type ExploreRouteLink,
  type NavEntry,
  type ThemePreference,
} from '../lib/index';

const STORAGE_KEY = 'soodoh_workspace_state_v3';

interface PersistedState {
  threads: ChatThread[];
  projects: ProjectItem[];
  apps: ConnectedApp[];
  tasks: ScheduledTask[];
  instructions: string;
}

function loadInitialState(): PersistedState {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) {
      return {
        threads: INITIAL_THREADS,
        projects: INITIAL_PROJECTS,
        apps: INITIAL_APPS,
        tasks: INITIAL_SCHEDULED_TASKS,
        instructions:
          'Keep responses concise, structured, and action-oriented. Use bullet points for decisions and owners.',
      };
    }
    const parsed = JSON.parse(raw) as Partial<PersistedState>;
    return {
      threads:
        Array.isArray(parsed.threads) && parsed.threads.length > 0
          ? parsed.threads
          : INITIAL_THREADS,
      projects: Array.isArray(parsed.projects) ? parsed.projects : INITIAL_PROJECTS,
      apps: Array.isArray(parsed.apps) && parsed.apps.length > 0 ? parsed.apps : INITIAL_APPS,
      tasks:
        Array.isArray(parsed.tasks) && parsed.tasks.length > 0
          ? parsed.tasks
          : INITIAL_SCHEDULED_TASKS,
      instructions:
        typeof parsed.instructions === 'string'
          ? parsed.instructions
          : 'Keep responses concise, structured, and action-oriented. Use bullet points for decisions and owners.',
    };
  } catch {
    return {
      threads: INITIAL_THREADS,
      projects: INITIAL_PROJECTS,
      apps: INITIAL_APPS,
      tasks: INITIAL_SCHEDULED_TASKS,
      instructions:
        'Keep responses concise, structured, and action-oriented. Use bullet points for decisions and owners.',
    };
  }
}

interface ChatShowcasePageProps {
  initialTemporary?: boolean;
  initialPrompt?: string | null;
  onConsumeInitialPrompt?: () => void;
  theme: ThemePreference;
  onThemeChange: (next: ThemePreference) => void;
  onNavigate: (path: string) => void;
}

export function ChatShowcasePage({
  initialTemporary = false,
  initialPrompt = null,
  onConsumeInitialPrompt,
  theme,
  onThemeChange,
  onNavigate,
}: ChatShowcasePageProps) {
  const initial = useMemo(() => loadInitialState(), []);

  const [sidebarWidth, setSidebarWidth] = useState(SIDEBAR_DEFAULT_WIDTH);
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [mobileSidebarOpen, setMobileSidebarOpen] = useState(false);

  const [activeView, setActiveView] = useState<NavView>('chat');
  const [threads, setThreads] = useState<ChatThread[]>(initial.threads);
  const [activeThreadId, setActiveThreadId] = useState<string | null>(null);
  const [temporaryThread, setTemporaryThread] = useState<ChatThread | null>(null);
  const [temporaryMode, setTemporaryMode] = useState(initialTemporary);

  const [pinnedOnly, setPinnedOnly] = useState(false);
  const [projects, setProjects] = useState<ProjectItem[]>(initial.projects);
  const [activeProjectId, setActiveProjectId] = useState<string | null>(null);
  const [apps, setApps] = useState<ConnectedApp[]>(initial.apps);
  const [tasks, setTasks] = useState<ScheduledTask[]>(initial.tasks);
  const [instructions, setInstructions] = useState<string>(initial.instructions);

  const [composerValue, setComposerValue] = useState('');
  const [model, setModel] = useState<ModelId>('fast');
  const [enabledTools, setEnabledTools] = useState<string[]>([]);

  const [searchOpen, setSearchOpen] = useState(false);
  const [settingsTab, setSettingsTab] = useState<SettingsTabId | null>(null);
  const [fullVoiceMode, setFullVoiceMode] = useState(false);
  const [userProfile, setUserProfile] = useState<UserProfile>({
    firstName: 'Soodoh',
    lastName: 'User',
    email: 'hello@soodoh.ai',
    userId: 'd0227411-489a-4f10-9c7e-52f8c00dd679',
  });
  const [activeOrganization, setActiveOrganization] = useState('Soodoh User');
  const [activeWorkspace, setActiveWorkspace] = useState('Default Workspace');
  const [signedOutNotice, setSignedOutNotice] = useState(false);

  // Sync temporary mode if route toggles between /chat and /temporary
  useEffect(() => {
    setTemporaryMode(initialTemporary);
    if (initialTemporary) {
      setActiveView('chat');
      setActiveThreadId(null);
      setActiveProjectId(null);
      setTemporaryThread(null);
    }
  }, [initialTemporary]);

  // Real app navigation history stack synced with browser History API
  const [navStack, setNavStack] = useState<NavEntry[]>([ROOT_NAV_ENTRY]);
  const navStackRef = useRef<NavEntry[]>([ROOT_NAV_ENTRY]);
  const browserDepthRef = useRef(0);
  const ignorePopRef = useRef(0);
  const threadsRef = useRef<ChatThread[]>(initial.threads);
  const projectsRef = useRef<ProjectItem[]>(initial.projects);
  const overlaysRef = useRef({
    fullVoiceMode: false,
    settingsTab: null as SettingsTabId | null,
    searchOpen: false,
    mobileSidebarOpen: false,
  });

  useEffect(() => {
    navStackRef.current = navStack;
  }, [navStack]);

  useEffect(() => {
    threadsRef.current = threads;
  }, [threads]);

  useEffect(() => {
    projectsRef.current = projects;
  }, [projects]);

  useEffect(() => {
    overlaysRef.current = {
      fullVoiceMode,
      settingsTab,
      searchOpen,
      mobileSidebarOpen,
    };
  }, [fullVoiceMode, settingsTab, searchOpen, mobileSidebarOpen]);

  const applyNavEntry = useCallback((rawEntry: NavEntry) => {
    const threadValid =
      !rawEntry.threadId || threadsRef.current.some((t) => t.id === rawEntry.threadId);
    const projectValid =
      !rawEntry.projectId || projectsRef.current.some((p) => p.id === rawEntry.projectId);

    const safeEntry: NavEntry = !threadValid
      ? { view: 'chat', threadId: null, projectId: null }
      : !projectValid
        ? { view: 'projects-hub', threadId: null, projectId: null }
        : rawEntry;

    setFullVoiceMode(false);
    setTemporaryMode(false);
    setTemporaryThread(null);
    setActiveView(safeEntry.view);
    setActiveThreadId(safeEntry.threadId);
    setActiveProjectId(safeEntry.projectId);
  }, []);

  const navigateTo = useCallback(
    (next: NavEntry, mode: 'push' | 'replace' = 'push') => {
      const currentStack = navStackRef.current;
      const nextStack =
        mode === 'replace'
          ? replaceTopNavEntry(currentStack, next)
          : pushNavEntry(currentStack, next);

      if (nextStack === currentStack) {
        applyNavEntry(next);
        return;
      }

      navStackRef.current = nextStack;
      setNavStack(nextStack);
      applyNavEntry(next);

      if (typeof window !== 'undefined' && window.history) {
        if (mode === 'push' && nextStack.length > currentStack.length) {
          browserDepthRef.current += 1;
          try {
            window.history.pushState(
              { soodohNav: true, stack: nextStack, depth: browserDepthRef.current },
              ''
            );
          } catch {
            // Ignore restricted iframe history API errors
          }
        } else {
          try {
            window.history.replaceState(
              { soodohNav: true, stack: nextStack, depth: browserDepthRef.current },
              ''
            );
          } catch {
            // Ignore restricted iframe history API errors
          }
        }
      }
    },
    [applyNavEntry]
  );

  // Listen to browser/hardware Back/Forward for internal workspace views
  useEffect(() => {
    if (typeof window === 'undefined' || !window.history) return undefined;

    const onPopState = (e: PopStateEvent) => {
      if (ignorePopRef.current > 0) {
        ignorePopRef.current -= 1;
        return;
      }

      const o = overlaysRef.current;
      if (o.mobileSidebarOpen) setMobileSidebarOpen(false);
      if (o.searchOpen) setSearchOpen(false);
      if (o.settingsTab !== null) setSettingsTab(null);
      if (o.fullVoiceMode) setFullVoiceMode(false);

      const state = e.state as { soodohNav?: boolean; stack?: NavEntry[]; depth?: number } | null;
      if (state?.soodohNav && Array.isArray(state.stack) && state.stack.length > 0) {
        browserDepthRef.current = typeof state.depth === 'number' ? state.depth : 0;
        const targetStack = state.stack;
        navStackRef.current = targetStack;
        setNavStack(targetStack);
        applyNavEntry(targetStack[targetStack.length - 1]);
      }
    };

    window.addEventListener('popstate', onPopState);
    return () => window.removeEventListener('popstate', onPopState);
  }, [applyNavEntry]);

  // Persist workspace data cleanly to localStorage
  useEffect(() => {
    try {
      const payload: PersistedState = {
        threads,
        projects,
        apps,
        tasks,
        instructions,
      };
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(payload));
    } catch {
      // Ignore storage quota errors
    }
  }, [threads, projects, apps, tasks, instructions]);

  // Global keyboard shortcuts (Cmd/Ctrl+K for search, Escape for modals)
  useEffect(() => {
    function onKeyDown(e: KeyboardEvent) {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setSearchOpen((v) => !v);
      } else if (e.key === 'Escape') {
        setSearchOpen(false);
        setSettingsTab(null);
        setMobileSidebarOpen(false);
      }
    }
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  const visibleThreads = useMemo(
    () => filterAndSortThreads(threads, { pinnedOnly }),
    [threads, pinnedOnly]
  );

  const activeThread = useMemo(() => {
    if (temporaryMode) return temporaryThread;
    if (!activeThreadId) return null;
    return threads.find((t) => t.id === activeThreadId) ?? null;
  }, [temporaryMode, temporaryThread, activeThreadId, threads]);

  const activeProject = useMemo(() => {
    if (!activeProjectId) return null;
    return projects.find((p) => p.id === activeProjectId) ?? null;
  }, [activeProjectId, projects]);

  const projectThreads = useMemo(() => {
    if (!activeProjectId) return [];
    return threads
      .filter((t) => t.projectId === activeProjectId)
      .sort((a, b) => b.updatedAt - a.updatedAt);
  }, [threads, activeProjectId]);

  const handleGoBack = useCallback(() => {
    const o = overlaysRef.current;
    if (o.mobileSidebarOpen) {
      setMobileSidebarOpen(false);
      return;
    }
    if (o.searchOpen) {
      setSearchOpen(false);
      return;
    }
    if (o.settingsTab !== null) {
      setSettingsTab(null);
      return;
    }
    if (o.fullVoiceMode) {
      setFullVoiceMode(false);
      return;
    }

    const currentStack = navStackRef.current;
    const current = currentStack[currentStack.length - 1] ?? ROOT_NAV_ENTRY;
    if (currentStack.length > 1) {
      const { stack: nextStack, entry } = popNavEntry(currentStack);
      navStackRef.current = nextStack;
      setNavStack(nextStack);
      applyNavEntry(entry);

      if (typeof window !== 'undefined' && window.history) {
        if (browserDepthRef.current > 0) {
          browserDepthRef.current -= 1;
          ignorePopRef.current += 1;
          try {
            window.history.back();
          } catch {
            ignorePopRef.current = Math.max(0, ignorePopRef.current - 1);
          }
        } else {
          try {
            window.history.replaceState(
              { soodohNav: true, stack: nextStack, depth: 0 },
              ''
            );
          } catch {
            // Ignore restricted iframe history API errors
          }
        }
      }
      return;
    }

    const fallback = getFallbackBackEntry(current);
    if (fallback) {
      navigateTo(fallback, 'replace');
    }
  }, [applyNavEntry, navigateTo]);

  const handleSelectView = useCallback(
    (view: NavView) => {
      navigateTo({
        view,
        threadId: view === 'chat' ? activeThreadId : null,
        projectId: view === 'project' ? activeProjectId : null,
      });
    },
    [activeThreadId, activeProjectId, navigateTo]
  );

  const handleSelectThread = (threadId: string) => {
    navigateTo({
      view: 'chat',
      threadId,
      projectId: null,
    });
  };

  const handleSelectProject = (projectId: string) => {
    navigateTo({
      view: 'project',
      threadId: null,
      projectId,
    });
  };

  const handleCommitVoiceExchange = (rawPrompt: string, rawReply: string) => {
    const prompt = rawPrompt.trim();
    const reply = rawReply.trim();
    if (!prompt || !reply) return;

    const now = Date.now();
    const stamp = new Date(now).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    const newMessages = [
      { id: `msg-${now}-u`, role: 'user' as const, content: prompt, timestamp: stamp },
      { id: `msg-${now + 1}-a`, role: 'assistant' as const, content: reply, timestamp: stamp },
    ];
    const cleanTitle = prompt.length > 44 ? `${prompt.slice(0, 44).trim()}…` : prompt;

    if (temporaryMode) {
      setTemporaryThread((prev) =>
        prev
          ? { ...prev, updatedAt: now, messages: [...prev.messages, ...newMessages] }
          : {
              id: `temp-voice-${now}`,
              title: cleanTitle,
              pinned: false,
              updatedAt: now,
              messages: newMessages,
            }
      );
      return;
    }

    if (activeThreadId) {
      setThreads((prev) =>
        prev.map((t) =>
          t.id === activeThreadId
            ? { ...t, updatedAt: now, messages: [...t.messages, ...newMessages] }
            : t
        )
      );
      return;
    }

    const created: ChatThread = {
      id: `voice-${now}`,
      title: cleanTitle,
      pinned: false,
      updatedAt: now,
      messages: newMessages,
    };
    threadsRef.current = [created, ...threadsRef.current];
    setThreads((prev) => [created, ...prev]);
    navigateTo({ view: 'chat', threadId: created.id, projectId: null }, 'replace');
  };

  const handleSendMessage = useCallback(
    (rawPrompt: string) => {
      const prompt = rawPrompt.trim();
      if (!prompt) return;

      const targetProjectId = activeView === 'project' ? activeProjectId ?? undefined : undefined;
      setActiveView('chat');
      setComposerValue('');

      if (temporaryMode) {
        if (temporaryThread) {
          setTemporaryThread(
            appendMessageToThread(temporaryThread, prompt, model, enabledTools, Date.now(), {
              streaming: true,
            })
          );
        } else {
          setTemporaryThread(
            createThreadWithMessage(prompt, model, enabledTools, Date.now(), undefined, {
              streaming: true,
            })
          );
        }
        return;
      }

      if (activeThreadId && !targetProjectId) {
        setThreads((prev) =>
          prev.map((t) =>
            t.id === activeThreadId
              ? appendMessageToThread(t, prompt, model, enabledTools, Date.now(), {
                  streaming: true,
                })
              : t
          )
        );
      } else {
        const created = createThreadWithMessage(
          prompt,
          model,
          enabledTools,
          Date.now(),
          targetProjectId,
          { streaming: true }
        );
        threadsRef.current = [created, ...threadsRef.current];
        setThreads((prev) => [created, ...prev]);
        navigateTo(
          { view: 'chat', threadId: created.id, projectId: null },
          targetProjectId ? 'push' : 'replace'
        );
      }
    },
    [activeView, activeProjectId, activeThreadId, temporaryMode, temporaryThread, model, enabledTools, navigateTo]
  );

  // Consume initial prompt passed from Home / Components pages
  useEffect(() => {
    if (!initialPrompt) return;
    handleSendMessage(initialPrompt);
    onConsumeInitialPrompt?.();
  }, [initialPrompt, handleSendMessage, onConsumeInitialPrompt]);

  const handleFinishStreaming = useCallback((threadId: string, messageId: string) => {
    setTemporaryThread((prev) => {
      if (!prev || prev.id !== threadId) return prev;
      return {
        ...prev,
        messages: prev.messages.map((m) =>
          m.id === messageId && m.isStreaming ? { ...m, isStreaming: false } : m
        ),
      };
    });
    setThreads((prev) =>
      prev.map((t) =>
        t.id === threadId
          ? {
              ...t,
              messages: t.messages.map((m) =>
                m.id === messageId && m.isStreaming ? { ...m, isStreaming: false } : m
              ),
            }
          : t
      )
    );
  }, []);

  const handleToggleTool = (toolId: string) => {
    setEnabledTools((prev) =>
      prev.includes(toolId) ? prev.filter((id) => id !== toolId) : [...prev, toolId]
    );
  };

  const handleCreateProject = (name: string) => {
    const created: ProjectItem = {
      id: `proj-${Date.now()}`,
      name,
      description: 'Use projects to organize chats.',
      createdAt: Date.now(),
      files: [],
    };
    projectsRef.current = [...projectsRef.current, created];
    setProjects((prev) => [...prev, created]);
    navigateTo({ view: 'project', threadId: null, projectId: created.id });
  };

  const handleRenameProject = (projectId: string, nextName: string) => {
    setProjects((prev) => renameProjectById(prev, projectId, nextName));
  };

  const handleUpdateProjectDescription = (projectId: string, nextDescription: string) => {
    setProjects((prev) => updateProjectDescriptionById(prev, projectId, nextDescription));
  };

  const handleMoveProject = (projectId: string, direction: 'up' | 'down') => {
    setProjects((prev) => moveProjectById(prev, projectId, direction));
  };

  const handleDeleteProject = (projectId: string) => {
    setProjects((prev) => deleteProjectById(prev, projectId));
    const pruned = pruneDeletedNavEntries(navStackRef.current, { deletedProjectId: projectId });
    navStackRef.current = pruned;
    setNavStack(pruned);
    try {
      window.history.replaceState(
        { soodohNav: true, stack: pruned, depth: browserDepthRef.current },
        ''
      );
    } catch {
      // Ignore restricted iframe history API errors
    }
    if (activeProjectId === projectId) {
      applyNavEntry(pruned[pruned.length - 1]);
    }
  };

  const handleAddProjectFile = (projectId: string, file: ProjectFile) => {
    setProjects((prev) =>
      prev.map((p) =>
        p.id === projectId ? { ...p, files: [file, ...(p.files ?? [])] } : p
      )
    );
  };

  const handleRemoveProjectFile = (projectId: string, fileId: string) => {
    setProjects((prev) =>
      prev.map((p) =>
        p.id === projectId
          ? { ...p, files: (p.files ?? []).filter((f) => f.id !== fileId) }
          : p
      )
    );
  };

  const handleDeleteThread = (threadId: string) => {
    setThreads((prev) => deleteThreadById(prev, threadId));
    const pruned = pruneDeletedNavEntries(navStackRef.current, { deletedThreadId: threadId });
    navStackRef.current = pruned;
    setNavStack(pruned);
    try {
      window.history.replaceState(
        { soodohNav: true, stack: pruned, depth: browserDepthRef.current },
        ''
      );
    } catch {
      // Ignore restricted iframe history API errors
    }
    if (activeThreadId === threadId) {
      applyNavEntry(pruned[pruned.length - 1]);
    }
  };

  const handleDeleteMessage = (threadId: string, messageId: string) => {
    setThreads((prev) =>
      prev.map((t) =>
        t.id === threadId
          ? { ...t, messages: t.messages.filter((m) => m.id !== messageId) }
          : t
      )
    );
  };

  const handleToggleApp = (appId: string) => {
    setApps((prev) =>
      prev.map((a) => (a.id === appId ? { ...a, connected: !a.connected } : a))
    );
  };

  const handleToggleTask = (taskId: string) => {
    setTasks((prev) =>
      prev.map((t) => (t.id === taskId ? { ...t, enabled: !t.enabled } : t))
    );
  };

  const handleAddTask = (title: string, cadence: string, prompt: string) => {
    setTasks((prev) => [
      {
        id: `sched-${Date.now()}`,
        title,
        cadence,
        nextRun: 'Tomorrow, 9:00 AM',
        enabled: true,
        prompt,
      },
      ...prev,
    ]);
  };

  const canGoBack = useMemo(
    () => Boolean(getNavEntryToRestore(navStack, threads, projects)),
    [navStack, threads, projects]
  );

  const backLabel = useMemo(
    () => getBackTargetLabel(navStack, { projects, threads }),
    [navStack, projects, threads]
  );

  const handleToggleSidebarCollapse = useCallback(() => setSidebarCollapsed((v) => !v), []);
  const handleCloseMobileSidebar = useCallback(() => setMobileSidebarOpen(false), []);
  const handleTogglePinnedOnly = useCallback(() => setPinnedOnly((v) => !v), []);
  const handleTogglePinThreadCb = useCallback((id: string) => {
    setThreads((prev) => togglePinThread(prev, id));
  }, []);
  const handleRenameThreadCb = useCallback((id: string, title: string) => {
    setThreads((prev) => renameThreadById(prev, id, title));
  }, []);
  const handleOpenSearch = useCallback(() => {
    setFullVoiceMode(false);
    setSearchOpen(true);
  }, []);
  const handleOpenSettings = useCallback((tab: SettingsTabId) => {
    setFullVoiceMode(false);
    setSettingsTab(tab);
  }, []);
  const handleLogOut = useCallback(() => setSignedOutNotice(true), []);

  const handleNewChatCb = useCallback(() => {
    setComposerValue('');
    navigateTo({ view: 'chat', threadId: null, projectId: null });
  }, [navigateTo]);

  const handleSelectThreadCb = useCallback(
    (threadId: string) => navigateTo({ view: 'chat', threadId, projectId: null }),
    [navigateTo]
  );

  const handleSelectProjectCb = useCallback(
    (projectId: string) => navigateTo({ view: 'project', threadId: null, projectId }),
    [navigateTo]
  );

  const handleCreateProjectCb = useCallback(
    (name: string) => {
      const created: ProjectItem = {
        id: `proj-${Date.now()}`,
        name,
        description: 'Use projects to organize chats.',
        createdAt: Date.now(),
        files: [],
      };
      setProjects((prev) => [...prev, created]);
      navigateTo({ view: 'project', threadId: null, projectId: created.id });
    },
    [navigateTo]
  );

  const handleRenameProjectCb = useCallback((projectId: string, nextName: string) => {
    setProjects((prev) => renameProjectById(prev, projectId, nextName));
  }, []);

  const handleMoveProjectCb = useCallback((projectId: string, direction: 'up' | 'down') => {
    setProjects((prev) => moveProjectById(prev, projectId, direction));
  }, []);

  const handleDeleteProjectCb = useCallback(
    (projectId: string) => {
      setProjects((prev) => deleteProjectById(prev, projectId));
      const pruned = pruneDeletedNavEntries(navStackRef.current, { deletedProjectId: projectId });
      navStackRef.current = pruned;
      setNavStack(pruned);
      setActiveProjectId((curr) => {
        if (curr === projectId) {
          applyNavEntry(pruned[pruned.length - 1]);
          return pruned[pruned.length - 1].projectId;
        }
        return curr;
      });
    },
    [applyNavEntry]
  );

  const handleDeleteThreadCb = useCallback(
    (threadId: string) => {
      setThreads((prev) => deleteThreadById(prev, threadId));
      const pruned = pruneDeletedNavEntries(navStackRef.current, { deletedThreadId: threadId });
      navStackRef.current = pruned;
      setNavStack(pruned);
      setActiveThreadId((curr) => {
        if (curr === threadId) {
          applyNavEntry(pruned[pruned.length - 1]);
          return pruned[pruned.length - 1].threadId;
        }
        return curr;
      });
    },
    [applyNavEntry]
  );

  const exploreLinks: ExploreRouteLink[] = useMemo(
    () => [
      { id: 'home', label: 'Home', href: '/', onSelect: () => onNavigate('/') },
      {
        id: 'components',
        label: 'Components',
        href: '/components',
        onSelect: () => onNavigate('/components'),
      },
      {
        id: 'design',
        label: 'Design System',
        href: '/design',
        onSelect: () => onNavigate('/design'),
      },
      {
        id: 'docs',
        label: 'Docs & npm Guide',
        href: '/docs',
        onSelect: () => onNavigate('/docs'),
      },
    ],
    [onNavigate]
  );

  return (
    <div
      data-desktop-window-shell="true"
      className="flex h-dvh w-dvw overflow-hidden bg-[var(--bg-subtle)] text-[var(--text-default)]"
    >
      <Sidebar
        width={sidebarWidth}
        onWidthChange={setSidebarWidth}
        collapsed={sidebarCollapsed}
        onToggleCollapse={handleToggleSidebarCollapse}
        mobileOpen={mobileSidebarOpen}
        onCloseMobile={handleCloseMobileSidebar}
        activeView={activeView}
        onSelectView={handleSelectView}
        activeThreadId={activeThreadId}
        onSelectThread={handleSelectThreadCb}
        onNewChat={handleNewChatCb}
        threads={visibleThreads}
        pinnedOnly={pinnedOnly}
        onTogglePinnedOnly={handleTogglePinnedOnly}
        onTogglePinThread={handleTogglePinThreadCb}
        onRenameThread={handleRenameThreadCb}
        onDeleteThread={handleDeleteThreadCb}
        projects={projects}
        activeProjectId={activeProjectId}
        onSelectProject={handleSelectProjectCb}
        onCreateProject={handleCreateProjectCb}
        onRenameProject={handleRenameProjectCb}
        onMoveProject={handleMoveProjectCb}
        onDeleteProject={handleDeleteProjectCb}
        onOpenSearch={handleOpenSearch}
        profile={userProfile}
        activeOrganization={activeOrganization}
        onSelectOrganization={setActiveOrganization}
        activeWorkspace={activeWorkspace}
        onSelectWorkspace={setActiveWorkspace}
        theme={theme}
        onThemeChange={onThemeChange}
        onOpenSettings={handleOpenSettings}
        onLogOut={handleLogOut}
        exploreLinks={exploreLinks}
      />

      <MainCanvas
        sidebarCollapsed={sidebarCollapsed}
        onExpandSidebar={() => setSidebarCollapsed(false)}
        onOpenMobileSidebar={() => setMobileSidebarOpen(true)}
        activeView={activeView}
        onSelectView={handleSelectView}
        canGoBack={canGoBack}
        backLabel={backLabel}
        onGoBack={handleGoBack}
        activeThread={activeThread}
        activeProject={activeProject}
        projects={projects}
        allThreads={threads}
        projectThreads={projectThreads}
        onSelectProject={handleSelectProject}
        onCreateProject={handleCreateProject}
        onSelectThread={handleSelectThread}
        onOpenSearch={() => {
          setFullVoiceMode(false);
          setSearchOpen(true);
        }}
        onOpenSettings={(tab) => {
          setFullVoiceMode(false);
          setSettingsTab(tab);
        }}
        fullVoiceMode={fullVoiceMode}
        onOpenFullVoice={() => {
          setActiveView('chat');
          setFullVoiceMode(true);
        }}
        onCloseFullVoice={() => setFullVoiceMode(false)}
        onCommitVoiceExchange={handleCommitVoiceExchange}
        temporaryMode={temporaryMode}
        onToggleTemporaryMode={() => {
          setActiveView('chat');
          setActiveProjectId(null);
          setTemporaryMode((prev) => {
            const next = !prev;
            if (next) {
              setActiveThreadId(null);
              setTemporaryThread(null);
            } else {
              setTemporaryThread(null);
            }
            return next;
          });
        }}
        composerValue={composerValue}
        onComposerChange={setComposerValue}
        onSendMessage={handleSendMessage}
        onFinishStreaming={handleFinishStreaming}
        model={model}
        onModelChange={setModel}
        enabledTools={enabledTools}
        onToggleTool={handleToggleTool}
        apps={apps}
        onToggleApp={handleToggleApp}
        tasks={tasks}
        onToggleTask={handleToggleTask}
        onAddTask={handleAddTask}
        instructions={instructions}
        onSaveInstructions={setInstructions}
        userFirstName={userProfile.firstName}
        onTogglePinThread={(id) => setThreads((prev) => togglePinThread(prev, id))}
        onRenameThread={(id, title) => setThreads((prev) => renameThreadById(prev, id, title))}
        onDeleteThread={handleDeleteThread}
        onDeleteMessage={handleDeleteMessage}
        onRenameProject={handleRenameProject}
        onUpdateProjectDescription={handleUpdateProjectDescription}
        onDeleteProject={handleDeleteProject}
        onAddProjectFile={handleAddProjectFile}
        onRemoveProjectFile={handleRemoveProjectFile}
      />

      {searchOpen && (
        <SearchModal
          open={searchOpen}
          onClose={() => setSearchOpen(false)}
          threads={threads}
          onSelectThread={handleSelectThreadCb}
          onNewChat={handleNewChatCb}
        />
      )}

      {settingsTab !== null && (
        <SettingsDialog
          openTab={settingsTab}
          onClose={() => setSettingsTab(null)}
          profile={userProfile}
          onUpdateProfile={setUserProfile}
          activeOrganization={activeOrganization}
          activeWorkspace={activeWorkspace}
          theme={theme}
          onThemeChange={onThemeChange}
          model={model}
          onModelChange={setModel}
          onExportWorkspaceData={() => {
            try {
              const blob = new Blob(
                [
                  JSON.stringify(
                    {
                      exportedAt: new Date().toISOString(),
                      profile: userProfile,
                      organization: activeOrganization,
                      workspace: activeWorkspace,
                      threads,
                      projects,
                      tasks,
                    },
                    null,
                    2
                  ),
                ],
                { type: 'application/json' }
              );
              const url = URL.createObjectURL(blob);
              const a = document.createElement('a');
              a.href = url;
              a.download = 'soodoh-personal-data.json';
              a.click();
              URL.revokeObjectURL(url);
            } catch {
              // Ignore download errors in headless environments
            }
          }}
          onClearAllChats={() => {
            setThreads([]);
            setActiveThreadId(null);
            setTemporaryThread(null);
          }}
          onLogOut={handleLogOut}
        />
      )}

      {signedOutNotice && (
        <div
          role="status"
          aria-live="polite"
          className="animate-soodoh-fade fixed bottom-5 right-5 z-50 flex items-center gap-3 rounded-xl border border-[var(--border-default)] bg-[var(--bg-card)] px-4 py-3 text-sm text-[var(--text-default)] shadow-lg"
        >
          <span>Signed out of local preview session.</span>
          <button
            type="button"
            onClick={() => setSignedOutNotice(false)}
            className="text-xs font-medium text-[#fa500f] hover:underline cursor-pointer"
          >
            Sign back in
          </button>
        </div>
      )}
    </div>
  );
}
