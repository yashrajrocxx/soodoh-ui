import React, { useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import {
  Book,
  Brain,
  ChevronLeft,
  ChevronRight,
  Clock,
  FileText,
  FlaskConical,
  Folder,
  FolderPlus,
  Ghost,
  Pin,
  Plug,
  Plus,
  Search,
  Settings,
  Share2,
  Terminal,
  Check,
  Menu,
} from '../PixelIcons';
import { ChatThread, NavView, ProjectItem } from '../../data/workspaceData';
import { CHECK_POP_MOTION, EXPAND_MOTION } from '../../data/motionTokens';
import { AppsGridIcon } from '../SoodohIcons';
import type { SettingsTabId } from './SettingsDialog';
import { TactileButton } from '../ui/TactileButton';

/**
 * Crisp pixelart menu glyph matching the mobile top bar.
 */
export function MobileMenuGlyph({ className = 'size-[20px]' }: { className?: string }) {
  return <Menu className={className} aria-hidden="true" />;
}

interface MobileTopBarProps {
  onOpenDrawer: () => void;
  onOpenSearch: () => void;
  temporaryMode: boolean;
  onToggleTemporaryMode: () => void;
  activeView: NavView;
  activeThread: ChatThread | null;
  onTogglePinThread: (threadId: string) => void;
  onShareThread: () => void;
  shareCopied: boolean;
  onBackToHub?: (() => void) | null;
  backLabel?: string;
}

export function MobileTopBar({
  onOpenDrawer,
  onOpenSearch,
  temporaryMode,
  onToggleTemporaryMode,
  activeView,
  activeThread,
  onTogglePinThread,
  onShareThread,
  shareCopied,
  onBackToHub,
  backLabel,
}: MobileTopBarProps) {
  const isActiveChat = activeView === 'chat' && activeThread !== null;
  const showBackButton = activeView !== 'chat' && Boolean(onBackToHub && backLabel);

  return (
    <header
      data-mobile-top-bar="true"
      className="flex md:hidden shrink-0 h-[58px] w-full items-center justify-between gap-2 bg-[var(--bg-sidebar)] px-3.5 pt-1"
    >
      {/* Left: Circular Menu Button (+ optional compact Back chip on non-chat views, or clean active chat title) */}
      <div className="flex min-w-0 flex-1 items-center gap-2.5">
        <button
          type="button"
          aria-label="Open sidebar"
          onClick={onOpenDrawer}
          className="apple-press flex size-10 shrink-0 items-center justify-center rounded-full border border-[var(--border-default)]/80 bg-[var(--state-soft)] text-[var(--text-default)] cursor-pointer"
        >
          <MobileMenuGlyph className="size-[18px]" />
        </button>

        <AnimatePresence initial={false} mode="popLayout">
          {showBackButton && onBackToHub && backLabel ? (
            <motion.button
              key={`mob-back-pill-${backLabel}`}
              type="button"
              initial={{ opacity: 0, x: -6, scale: 0.94 }}
              animate={{ opacity: 1, x: 0, scale: 1 }}
              exit={{ opacity: 0, x: -6, scale: 0.94 }}
              transition={{ duration: 0.16, ease: [0.32, 0.72, 0, 1] }}
              onClick={onBackToHub}
              aria-label={`Back to ${backLabel}`}
              className="apple-press inline-flex h-9 max-w-full items-center gap-1 rounded-full border border-[var(--border-default)]/70 bg-[var(--state-soft)]/80 ps-2 pe-3 text-[13px] font-medium text-[var(--text-default)] cursor-pointer"
            >
              <ChevronLeft className="size-4 shrink-0 text-[var(--text-muted)]" />
              <span className="truncate">{backLabel}</span>
            </motion.button>
          ) : isActiveChat && activeThread ? (
            <motion.div
              key="mob-active-chat-header"
              initial={{ opacity: 0, x: -4 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -4 }}
              transition={{ duration: 0.16, ease: [0.32, 0.72, 0, 1] }}
              className="min-w-0 flex-1 flex flex-col"
            >
              <span className="truncate text-[14.5px] font-medium text-[var(--text-default)]">
                {activeThread.title}
              </span>
              {temporaryMode && (
                <span className="text-[11px] font-medium text-[#fa500f] leading-tight">
                  Temporary
                </span>
              )}
            </motion.div>
          ) : null}
        </AnimatePresence>
      </div>

      {/* Right: Split Tactile Capsule (Search + Temporary Ghost, or Pin + Share in active chat) */}
      {isActiveChat && activeThread ? (
        <div className="flex shrink-0 items-center gap-[2px]">
          <button
            type="button"
            aria-label={activeThread.pinned ? 'Unpin chat' : 'Pin chat'}
            aria-pressed={activeThread.pinned}
            onClick={() => onTogglePinThread(activeThread.id)}
            className={`apple-press flex h-10 w-11 items-center justify-center rounded-l-full rounded-r-[6px] border border-[var(--border-default)]/80 cursor-pointer ${
              activeThread.pinned
                ? 'bg-[#fa500f]/15 text-[#fa500f]'
                : 'bg-[var(--state-soft)] text-[var(--text-default)]'
            }`}
          >
            <Pin className="size-[17px] stroke-[1.75]" />
          </button>
          <button
            type="button"
            aria-label="Share chat"
            onClick={onShareThread}
            className="apple-press flex h-10 w-11 items-center justify-center rounded-r-full rounded-l-[6px] border border-[var(--border-default)]/80 bg-[var(--state-soft)] text-[var(--text-default)] cursor-pointer"
          >
            <AnimatePresence initial={false} mode="popLayout">
              {shareCopied ? (
                <motion.span key="mob-share-ok" {...CHECK_POP_MOTION} className="inline-flex">
                  <Check className="size-[17px] text-[#22c55e] stroke-[2]" />
                </motion.span>
              ) : (
                <motion.span key="mob-share-idle" {...CHECK_POP_MOTION} className="inline-flex">
                  <Share2 className="size-[17px] stroke-[1.75]" />
                </motion.span>
              )}
            </AnimatePresence>
          </button>
        </div>
      ) : (
        <div className="flex shrink-0 items-center gap-[2px]">
          <button
            type="button"
            aria-label="Search chats"
            onClick={onOpenSearch}
            className="apple-press flex h-10 w-11 items-center justify-center rounded-l-full rounded-r-[6px] border border-[var(--border-default)]/80 bg-[var(--state-soft)] text-[var(--text-default)] cursor-pointer"
          >
            <Search className="size-[18px] stroke-[1.8]" />
          </button>
          <button
            type="button"
            aria-label={temporaryMode ? 'Exit temporary chat' : 'Temporary chat'}
            aria-pressed={temporaryMode}
            onClick={onToggleTemporaryMode}
            className={`apple-press flex h-10 w-11 items-center justify-center rounded-r-full rounded-l-[6px] border border-[var(--border-default)]/80 cursor-pointer ${
              temporaryMode
                ? 'bg-[#fa500f]/18 text-[#fa500f]'
                : 'bg-[var(--state-soft)] text-[var(--text-default)]'
            }`}
          >
            <Ghost className="size-[18px] stroke-[1.8]" />
          </button>
        </div>
      )}
    </header>
  );
}


interface MobileProjectsHubProps {
  projects: ProjectItem[];
  threads: ChatThread[];
  onSelectProject: (projectId: string) => void;
  onCreateProject: (name: string) => void;
}

export function MobileProjectsHub({
  projects,
  threads,
  onSelectProject,
  onCreateProject,
}: MobileProjectsHubProps) {
  const [creating, setCreating] = useState(false);
  const [draft, setDraft] = useState('');
  const [draftError, setDraftError] = useState<string | null>(null);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const cleaned = draft.trim();
    if (!cleaned) {
      setDraftError('Please enter a project name.');
      return;
    }
    onCreateProject(cleaned);
    setDraft('');
    setDraftError(null);
    setCreating(false);
  };

  return (
    <div className="mx-auto w-full max-w-[1024px] px-4 sm:px-6 pt-5 pb-10">
      <div className="flex items-start justify-between gap-3">
        <div>
          <h1 className="text-[22px] leading-7 font-medium tracking-[-0.015em] text-[var(--text-default)]">
            Projects
          </h1>
          <p className="mt-1 text-[13px] text-[var(--text-muted)]">
            Organize chats and files into dedicated workspaces.
          </p>
        </div>
        <TactileButton
          variant="primary"
          size="md"
          onClick={() => {
            setCreating((v) => !v);
            setDraftError(null);
          }}
        >
          <Plus className="size-4 stroke-[2]" />
          <span>New</span>
        </TactileButton>
      </div>

      <AnimatePresence initial={false}>
      {creating && (
        <motion.div
          key="mobile-create-project-wrap"
          {...EXPAND_MOTION}
          className="overflow-hidden"
        >
        <form
          noValidate
          onSubmit={handleSubmit}
          className="mt-4 rounded-2xl border border-[var(--border-default)] bg-[var(--bg-card)] p-3.5"
        >
          <div className="flex items-center gap-2">
            <FolderPlus className="size-4 shrink-0 text-[var(--text-muted)]" />
            <input
              type="text"
              value={draft}
              onChange={(e) => {
                setDraft(e.target.value);
                setDraftError(null);
              }}
              placeholder="Project name..."
              autoFocus
              aria-label="New project name"
              className="h-9 min-w-0 flex-1 rounded-lg border border-[var(--border-darker)] bg-[var(--bg-input)] px-3 text-sm text-[var(--text-default)] placeholder:text-[var(--text-hint)] focus:outline-none focus:border-[#fa500f]"
            />
          </div>
          {draftError && (
            <p role="alert" className="mt-2 text-xs text-[#dc2626] dark:text-[#f87171]">
              {draftError}
            </p>
          )}
          <div className="mt-3 flex justify-end gap-2">
            <TactileButton
              variant="soft"
              size="xs"
              onClick={() => {
                setCreating(false);
                setDraft('');
                setDraftError(null);
              }}
            >
              Cancel
            </TactileButton>
            <TactileButton type="submit" variant="primary" size="xs">
              Create
            </TactileButton>
          </div>
        </form>
        </motion.div>
      )}
      </AnimatePresence>

      <div className="mt-5 flex flex-col gap-2.5">
        {projects.length === 0 ? (
          <div className="rounded-2xl border border-[var(--border-default)] bg-[var(--bg-default)] px-5 py-10 text-center">
            <Folder className="mx-auto size-7 text-[var(--text-muted)] stroke-[1.5]" />
            <p className="mt-3 text-sm font-medium text-[var(--text-default)]">No projects yet</p>
            <p className="mt-1 text-xs text-[var(--text-muted)]">
              Create your first project to group related conversations and files.
            </p>
          </div>
        ) : (
          projects.map((proj) => {
            const count = threads.filter((t) => t.projectId === proj.id).length;
            return (
              <button
                key={proj.id}
                type="button"
                onClick={() => onSelectProject(proj.id)}
                className="apple-press-soft flex w-full items-center gap-3.5 rounded-2xl border border-[var(--border-default)]/80 bg-[var(--bg-default)] px-4 py-3.5 text-left hover:bg-[var(--state-ghost-hover)] cursor-pointer"
              >
                <span className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-[var(--state-soft)] text-[var(--text-default)]">
                  <Folder className="size-[18px] stroke-[1.7]" />
                </span>
                <div className="min-w-0 flex-1">
                  <div className="truncate text-[15px] font-medium text-[var(--text-default)]">
                    {proj.name}
                  </div>
                  <div className="mt-0.5 truncate text-xs text-[var(--text-muted)]">
                    {proj.description || 'Use projects to organize chats.'} · {count}{' '}
                    {count === 1 ? 'chat' : 'chats'}
                  </div>
                </div>
                <ChevronRight className="size-4 shrink-0 text-[var(--text-muted)]" />
              </button>
            );
          })
        )}
      </div>
    </div>
  );
}

interface MobileContextHubProps {
  onSelectView: (view: NavView) => void;
}

export function MobileContextHub({ onSelectView }: MobileContextHubProps) {
  const items: {
    id: NavView;
    label: string;
    description: string;
    icon: React.ReactNode;
  }[] = [
    {
      id: 'skills',
      label: 'Skills',
      description: 'Reusable workflows and instructions',
      icon: <FlaskConical className="size-[18px] stroke-[1.7]" />,
    },
    {
      id: 'agents',
      label: 'Agents',
      description: 'Specialized assistants for recurring tasks',
      icon: <Terminal className="size-[18px] stroke-[1.7]" />,
    },
    {
      id: 'knowledge',
      label: 'Knowledge',
      description: 'Personal insights saved from your chats',
      icon: <Brain className="size-[18px] stroke-[1.7]" />,
    },
    {
      id: 'connectors',
      label: 'Connectors',
      description: 'Gmail, Calendar, Drive, Slack & MCP',
      icon: <Plug className="size-[18px] stroke-[1.7]" />,
    },
    {
      id: 'libraries',
      label: 'Libraries',
      description: 'Documents and indexed web references',
      icon: <Book className="size-[18px] stroke-[1.7]" />,
    },
    {
      id: 'instructions',
      label: 'Instructions',
      description: 'Default tone and preferences for chats',
      icon: <FileText className="size-[18px] stroke-[1.7]" />,
    },
  ];

  return (
    <div className="mx-auto w-full max-w-[1024px] px-4 sm:px-6 pt-5 pb-10">
      <h1 className="text-[22px] leading-7 font-medium tracking-[-0.015em] text-[var(--text-default)]">
        Context
      </h1>
      <p className="mt-1 text-[13px] text-[var(--text-muted)]">
        Manage the knowledge, skills, and tools grounding your conversations.
      </p>

      <div className="mt-5 flex flex-col gap-2.5">
        {items.map((item) => (
          <button
            key={item.id}
            type="button"
            onClick={() => onSelectView(item.id)}
            className="apple-press-soft flex w-full items-center gap-3.5 rounded-2xl border border-[var(--border-default)]/80 bg-[var(--bg-default)] px-4 py-3.5 text-left hover:bg-[var(--state-ghost-hover)] cursor-pointer"
          >
            <span className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-[var(--state-soft)] text-[var(--text-default)]">
              {item.icon}
            </span>
            <div className="min-w-0 flex-1">
              <div className="text-[15px] font-medium text-[var(--text-default)]">{item.label}</div>
              <div className="mt-0.5 truncate text-xs text-[var(--text-muted)]">
                {item.description}
              </div>
            </div>
            <ChevronRight className="size-4 shrink-0 text-[var(--text-muted)]" />
          </button>
        ))}
      </div>
    </div>
  );
}

interface MobileMoreHubProps {
  onSelectView: (view: NavView) => void;
  onOpenSettings: (tab: SettingsTabId) => void;
}

export function MobileMoreHub({ onSelectView, onOpenSettings }: MobileMoreHubProps) {
  const items: {
    id: string;
    label: string;
    description: string;
    icon: React.ReactNode;
    onClick: () => void;
  }[] = [
    {
      id: 'apps',
      label: 'Apps',
      description: 'Connect calendars, docs, and team tools',
      icon: <AppsGridIcon className="size-[18px]" />,
      onClick: () => onSelectView('apps'),
    },
    {
      id: 'scheduled',
      label: 'Scheduled',
      description: 'Automated recurring briefs and checks',
      icon: <Clock className="size-[18px] stroke-[1.7]" />,
      onClick: () => onSelectView('scheduled'),
    },
    {
      id: 'extensions',
      label: 'Extensions',
      description: 'VS Code, JetBrains, CLI, and CI runners',
      icon: <Terminal className="size-[18px] stroke-[1.7]" />,
      onClick: () => onSelectView('extensions'),
    },
    {
      id: 'settings',
      label: 'Settings',
      description: 'Profile, appearance, voice, and privacy',
      icon: <Settings className="size-[18px] stroke-[1.7]" />,
      onClick: () => onOpenSettings('profile'),
    },
  ];

  return (
    <div className="mx-auto w-full max-w-[1024px] px-4 sm:px-6 pt-5 pb-10">
      <h1 className="text-[22px] leading-7 font-medium tracking-[-0.015em] text-[var(--text-default)]">
        Apps &amp; More
      </h1>
      <p className="mt-1 text-[13px] text-[var(--text-muted)]">
        Integrations, automations, extensions, and workspace settings.
      </p>

      <div className="mt-5 flex flex-col gap-2.5">
        {items.map((item) => (
          <button
            key={item.id}
            type="button"
            onClick={item.onClick}
            className="apple-press-soft flex w-full items-center gap-3.5 rounded-2xl border border-[var(--border-default)]/80 bg-[var(--bg-default)] px-4 py-3.5 text-left hover:bg-[var(--state-ghost-hover)] cursor-pointer"
          >
            <span className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-[var(--state-soft)] text-[var(--text-default)]">
              {item.icon}
            </span>
            <div className="min-w-0 flex-1">
              <div className="text-[15px] font-medium text-[var(--text-default)]">{item.label}</div>
              <div className="mt-0.5 truncate text-xs text-[var(--text-muted)]">
                {item.description}
              </div>
            </div>
            <ChevronRight className="size-4 shrink-0 text-[var(--text-muted)]" />
          </button>
        ))}
      </div>
    </div>
  );
}
