import React, { useEffect, useMemo, useState } from 'react';
import {
  ChatThread,
  CodeModelId,
  ConnectedApp,
  INITIAL_APPS,
  INITIAL_PROJECTS,
  INITIAL_SCHEDULED_TASKS,
  INITIAL_THREADS,
  MainCanvas,
  ModelId,
  NavView,
  ProjectItem,
  ProjectFile,
  SIDEBAR_DEFAULT_WIDTH,
  ScheduledTask,
  SearchModal,
  SettingsDialog,
  SettingsTabId,
  Sidebar,
  SurfaceMode,
  Toast,
  UserProfile,
  appendMessageToThread,
  createThreadWithMessage,
  deleteProjectById,
  deleteThreadById,
  filterAndSortThreads,
  moveProjectById,
  renameProjectById,
  renameThreadById,
  togglePinThread,
  updateProjectDescriptionById,
  type ExploreRouteLink,
  type ThemePreference,
} from '../lib/index';

const STORAGE_KEY = 'soodoh_workspace_state';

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

export interface ChatShowcasePageProps {
  initialSurface?: SurfaceMode;
  initialTemporary?: boolean;
  initialPrompt?: string | null;
  onConsumeInitialPrompt?: () => void;
  theme: ThemePreference;
  onThemeChange: (next: ThemePreference) => void;
  onNavigate: (path: string) => void;
}

export function ChatShowcasePage({
  initialSurface = 'work',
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

  const [surface, setSurface] = useState<SurfaceMode>(initialSurface);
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
  const [codeModel, setCodeModel] = useState<CodeModelId>('soodoh-flash');
  const [enabledTools, setEnabledTools] = useState<string[]>([]);

  const [searchOpen, setSearchOpen] = useState(false);
  const [settingsTab, setSettingsTab] = useState<SettingsTabId | null>(null);
  const [userProfile, setUserProfile] = useState<UserProfile>({
    firstName: 'Yashraj',
    lastName: 'Mangnale',
    email: 'yashraj.rocxx@gmail.com',
    userId: 'd0227411-489a-4f10-9c7e-52f8c00dd679',
  });
  const [activeOrganization, setActiveOrganization] = useState('Yashraj Mangnale');
  const [activeWorkspace, setActiveWorkspace] = useState('Default Workspace');
  const [signedOutNotice, setSignedOutNotice] = useState(false);

  // Sync URL endpoint mode changes cleanly (/temporary, /code, /chat)
  useEffect(() => {
    setSurface(initialSurface);
  }, [initialSurface]);

  useEffect(() => {
    if (initialTemporary) {
      setSurface('work');
      setActiveView('chat');
      setActiveProjectId(null);
      setActiveThreadId(null);
      setTemporaryThread(null);
      setTemporaryMode(true);
    }
  }, [initialTemporary]);

  // Persist workspace state cleanly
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

  const handleSendMessage = (rawPrompt: string) => {
    const prompt = rawPrompt.trim();
    if (!prompt) return;

    const targetProjectId = activeView === 'project' ? activeProjectId ?? undefined : undefined;
    setActiveView('chat');
    setComposerValue('');

    if (temporaryMode) {
      if (temporaryThread) {
        setTemporaryThread(appendMessageToThread(temporaryThread, prompt, model, enabledTools));
      } else {
        setTemporaryThread(createThreadWithMessage(prompt, surface, model, enabledTools));
      }
      return;
    }

    if (activeThreadId && !targetProjectId) {
      setThreads((prev) =>
        prev.map((t) =>
          t.id === activeThreadId ? appendMessageToThread(t, prompt, model, enabledTools) : t
        )
      );
    } else {
      const created = createThreadWithMessage(
        prompt,
        surface,
        model,
        enabledTools,
        Date.now(),
        targetProjectId
      );
      setThreads((prev) => [created, ...prev]);
      setActiveThreadId(created.id);
      setActiveProjectId(null);
    }
  };

  // Support deep-linking from homepage hero composer
  useEffect(() => {
    if (initialPrompt && initialPrompt.trim()) {
      handleSendMessage(initialPrompt);
      onConsumeInitialPrompt?.();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [initialPrompt]);

  const visibleThreads = useMemo(
    () => filterAndSortThreads(threads, { pinnedOnly: surface === 'work' && pinnedOnly, surface }),
    [threads, pinnedOnly, surface]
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

  const handleNewChat = () => {
    setActiveView('chat');
    setActiveProjectId(null);
    setActiveThreadId(null);
    setTemporaryThread(null);
    setComposerValue('');
  };

  const handleSelectThread = (threadId: string) => {
    setTemporaryMode(false);
    setTemporaryThread(null);
    setActiveProjectId(null);
    setActiveView('chat');
    setActiveThreadId(threadId);
  };

  const handleSelectProject = (projectId: string) => {
    setTemporaryMode(false);
    setTemporaryThread(null);
    setActiveThreadId(null);
    setActiveProjectId(projectId);
    setActiveView('project');
  };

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
    setProjects((prev) => [...prev, created]);
    setActiveProjectId(created.id);
    setActiveThreadId(null);
    setTemporaryMode(false);
    setActiveView('project');
  };

  const exploreLinks: ExploreRouteLink[] = [
    { id: 'home', label: 'Soodoh Homepage', href: '/', onSelect: () => onNavigate('/') },
    {
      id: 'components',
      label: 'Components Showcase',
      href: '/components',
      onSelect: () => onNavigate('/components'),
    },
    {
      id: 'design',
      label: 'Design System & Docs',
      href: '/design',
      onSelect: () => onNavigate('/design'),
    },
  ];

  return (
    <div
      data-desktop-window-shell="true"
      className="flex h-dvh w-dvw overflow-hidden bg-[var(--bg-subtle)] text-[var(--text-default)]"
    >
      <Sidebar
        width={sidebarWidth}
        onWidthChange={setSidebarWidth}
        collapsed={sidebarCollapsed}
        onToggleCollapse={() => setSidebarCollapsed((v) => !v)}
        mobileOpen={mobileSidebarOpen}
        onCloseMobile={() => setMobileSidebarOpen(false)}
        surface={surface}
        onSurfaceChange={(nextSurface) => {
          setSurface(nextSurface);
          setActiveView('chat');
          setActiveProjectId(null);
          setActiveThreadId((currId) => {
            if (!currId) return null;
            const current = threads.find((t) => t.id === currId);
            return current && current.surface === nextSurface ? currId : null;
          });
          setTemporaryMode(false);
          setTemporaryThread(null);
        }}
        activeView={activeView}
        onSelectView={(view) => {
          setActiveView(view);
          if (view !== 'project') setActiveProjectId(null);
          if (view !== 'chat') setTemporaryMode(false);
        }}
        activeThreadId={activeThreadId}
        onSelectThread={handleSelectThread}
        onNewChat={handleNewChat}
        threads={visibleThreads}
        pinnedOnly={pinnedOnly}
        onTogglePinnedOnly={() => setPinnedOnly((v) => !v)}
        onTogglePinThread={(id) => setThreads((prev) => togglePinThread(prev, id))}
        onRenameThread={(id, title) => setThreads((prev) => renameThreadById(prev, id, title))}
        onDeleteThread={(threadId) => {
          setThreads((prev) => deleteThreadById(prev, threadId));
          if (activeThreadId === threadId) setActiveThreadId(null);
        }}
        projects={projects}
        activeProjectId={activeProjectId}
        onSelectProject={handleSelectProject}
        onCreateProject={handleCreateProject}
        onRenameProject={(id, next) => setProjects((prev) => renameProjectById(prev, id, next))}
        onMoveProject={(id, dir) => setProjects((prev) => moveProjectById(prev, id, dir))}
        onDeleteProject={(id) => {
          setProjects((prev) => deleteProjectById(prev, id));
          if (activeProjectId === id) {
            setActiveProjectId(null);
            setActiveView('chat');
          }
        }}
        onOpenSearch={() => setSearchOpen(true)}
        profile={userProfile}
        activeOrganization={activeOrganization}
        onSelectOrganization={setActiveOrganization}
        activeWorkspace={activeWorkspace}
        onSelectWorkspace={setActiveWorkspace}
        theme={theme}
        onThemeChange={onThemeChange}
        onOpenSettings={(tab) => setSettingsTab(tab)}
        onLogOut={() => setSignedOutNotice(true)}
        exploreLinks={exploreLinks}
      />

      <MainCanvas
        sidebarCollapsed={sidebarCollapsed}
        onExpandSidebar={() => setSidebarCollapsed(false)}
        onOpenMobileSidebar={() => setMobileSidebarOpen(true)}
        surface={surface}
        activeView={activeView}
        activeThread={activeThread}
        activeProject={activeProject}
        projectThreads={projectThreads}
        onSelectThread={handleSelectThread}
        temporaryMode={temporaryMode}
        onToggleTemporaryMode={() => {
          setActiveView('chat');
          setActiveProjectId(null);
          setTemporaryMode((prev) => {
            const next = !prev;
            setActiveThreadId(null);
            setTemporaryThread(null);
            return next;
          });
        }}
        composerValue={composerValue}
        onComposerChange={setComposerValue}
        onSendMessage={handleSendMessage}
        model={model}
        onModelChange={setModel}
        codeModel={codeModel}
        onCodeModelChange={setCodeModel}
        enabledTools={enabledTools}
        onToggleTool={handleToggleTool}
        apps={apps}
        onToggleApp={(appId) =>
          setApps((prev) => prev.map((a) => (a.id === appId ? { ...a, connected: !a.connected } : a)))
        }
        tasks={tasks}
        onToggleTask={(taskId) =>
          setTasks((prev) => prev.map((t) => (t.id === taskId ? { ...t, enabled: !t.enabled } : t)))
        }
        onAddTask={(title, cadence, prompt) =>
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
          ])
        }
        instructions={instructions}
        onSaveInstructions={setInstructions}
        userFirstName={userProfile.firstName}
        onTogglePinThread={(id) => setThreads((prev) => togglePinThread(prev, id))}
        onRenameThread={(id, title) => setThreads((prev) => renameThreadById(prev, id, title))}
        onDeleteThread={(threadId) => {
          setThreads((prev) => deleteThreadById(prev, threadId));
          if (activeThreadId === threadId) setActiveThreadId(null);
        }}
        onDeleteMessage={(threadId, messageId) =>
          setThreads((prev) =>
            prev.map((t) =>
              t.id === threadId
                ? { ...t, messages: t.messages.filter((m) => m.id !== messageId) }
                : t
            )
          )
        }
        onRenameProject={(id, next) => setProjects((prev) => renameProjectById(prev, id, next))}
        onUpdateProjectDescription={(id, desc) =>
          setProjects((prev) => updateProjectDescriptionById(prev, id, desc))
        }
        onDeleteProject={(id) => {
          setProjects((prev) => deleteProjectById(prev, id));
          if (activeProjectId === id) {
            setActiveProjectId(null);
            setActiveView('chat');
          }
        }}
        onAddProjectFile={(projectId: string, file: ProjectFile) =>
          setProjects((prev) =>
            prev.map((p) =>
              p.id === projectId ? { ...p, files: [file, ...(p.files ?? [])] } : p
            )
          )
        }
        onRemoveProjectFile={(projectId: string, fileId: string) =>
          setProjects((prev) =>
            prev.map((p) =>
              p.id === projectId
                ? { ...p, files: (p.files ?? []).filter((f) => f.id !== fileId) }
                : p
            )
          )
        }
      />

      <SearchModal
        open={searchOpen}
        onClose={() => setSearchOpen(false)}
        threads={threads}
        onSelectThread={handleSelectThread}
        onNewChat={handleNewChat}
      />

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
        onLogOut={() => setSignedOutNotice(true)}
      />

      <Toast
        open={signedOutNotice}
        message="Signed out of local preview session."
        actionLabel="Sign back in"
        onAction={() => setSignedOutNotice(false)}
      />
    </div>
  );
}
