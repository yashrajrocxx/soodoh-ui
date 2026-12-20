import React, { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { Check, Clock, Plus, Play } from '../PixelIcons';
import { CHECK_POP_MOTION, EXPAND_MOTION } from '../../data/motionTokens';
import { ConnectedApp, NavView, ScheduledTask } from '../../data/workspaceData';
import { GoogleCalendarIcon } from '../SoodohIcons';
import { SkillsView } from './context/SkillsView';
import { KnowledgeView } from './context/KnowledgeView';
import { ConnectorsView } from './context/ConnectorsView';
import { LibrariesView } from './context/LibrariesView';
import { TactileButton } from '../ui/TactileButton';

interface SecondaryViewsProps {
  view: Exclude<NavView, 'chat' | 'project' | 'projects-hub' | 'context-hub' | 'more-hub'>;
  apps: ConnectedApp[];
  onToggleApp: (appId: string) => void;
  tasks: ScheduledTask[];
  onToggleTask: (taskId: string) => void;
  onAddTask: (title: string, cadence: string, prompt: string) => void;
  onRunPrompt: (prompt: string) => void;
  instructions: string;
  onSaveInstructions: (next: string) => void;
}

const INITIAL_EXTENSIONS = [
  {
    id: 'vscode',
    name: 'VS Code Extension',
    category: 'IDE',
    description: 'Inline diffs, multi-file agent edits, and local terminal diagnostics directly inside Visual Studio Code.',
    installed: true,
  },
  {
    id: 'jetbrains',
    name: 'JetBrains Plugin',
    category: 'IDE',
    description: 'Deep symbol indexing and code review automation for IntelliJ IDEA, WebStorm, and PyCharm.',
    installed: false,
  },
  {
    id: 'soodoh-cli',
    name: 'soodoh CLI',
    category: 'Terminal',
    description: 'Run autonomous repository edits, test suites, and PR reviews from any local shell.',
    installed: true,
  },
  {
    id: 'github-actions',
    name: 'GitHub Actions Runner',
    category: 'CI / CD',
    description: 'Trigger automated security and regression reviews on every pull request.',
    installed: false,
  },
];

const SIMPLE_CONTEXT_META: Record<
  'agents' | 'instructions',
  { title: string; subtitle: string; items: { name: string; meta: string; summary: string }[] }
> = {
  agents: {
    title: 'Agents',
    subtitle: 'Specialized agents configured with scoped tools and instructions for recurring workflows.',
    items: [
      {
        name: 'Research Analyst',
        meta: 'Web & Libraries · Ready',
        summary: 'Compiles structured competitive briefings and market maps with citations.',
      },
      {
        name: 'Codebase Reviewer',
        meta: 'GitHub · Ready',
        summary: 'Audits TypeScript modules, suggests refactorings, and verifies edge cases.',
      },
    ],
  },
  instructions: {
    title: 'Instructions',
    subtitle: 'Persistent guidance automatically applied to every new Soodoh conversation.',
    items: [],
  },
};

export function SecondaryViews({
  view,
  apps,
  onToggleApp,
  tasks,
  onToggleTask,
  onAddTask,
  onRunPrompt,
  instructions,
  onSaveInstructions,
}: SecondaryViewsProps) {
  const [newTaskTitle, setNewTaskTitle] = useState('');
  const [newTaskCadence, setNewTaskCadence] = useState('Weekdays at 9:00 AM');
  const [newTaskPrompt, setNewTaskPrompt] = useState('');
  const [taskError, setTaskError] = useState<string | null>(null);
  const [showNewTask, setShowNewTask] = useState(false);
  const [draftInstructions, setDraftInstructions] = useState(instructions);
  const [savedNotice, setSavedNotice] = useState(false);

  const [extensions, setExtensions] = useState(INITIAL_EXTENSIONS);

  useEffect(() => {
    setDraftInstructions(instructions);
  }, [instructions]);

  if (view === 'skills') {
    return <SkillsView onRunPrompt={onRunPrompt} />;
  }

  if (view === 'knowledge') {
    return <KnowledgeView onRunPrompt={onRunPrompt} />;
  }

  if (view === 'connectors') {
    return <ConnectorsView />;
  }

  if (view === 'libraries') {
    return <LibrariesView onRunPrompt={onRunPrompt} />;
  }

  if (view === 'extensions') {
    return (
      <div className="mx-auto w-full max-w-[1024px] px-4 sm:px-6 lg:px-10 pt-5 md:pt-[52px] pb-8 md:pb-16">
        <h1 className="text-[22px] sm:text-[24px] leading-7 sm:leading-8 font-medium tracking-[-0.015em] text-[var(--text-default)]">
          Extensions
        </h1>
        <p className="mt-1 text-[13.5px] text-[var(--text-muted)]">
          Connect soodoh to your editor, terminal, and CI pipelines.
        </p>

        <div className="mt-6 grid grid-cols-1 sm:grid-cols-2 gap-3">
          {extensions.map((ext) => (
            <div
              key={ext.id}
              className="flex flex-col justify-between rounded-xl border border-[var(--border-default)] bg-[var(--bg-default)] p-4 transition-colors hover:border-[var(--border-darker)]"
            >
              <div>
                <div className="flex items-center justify-between gap-3">
                  <span className="text-sm font-medium text-[var(--text-default)]">{ext.name}</span>
                  <span className="text-xs text-[var(--text-muted)]">{ext.category}</span>
                </div>
                <p className="mt-2 text-xs leading-relaxed text-[var(--text-subtle)]">
                  {ext.description}
                </p>
              </div>
              <div className="mt-4 flex items-center justify-between pt-2.5 border-t border-[var(--border-default)]">
                <span className="text-xs text-[var(--text-muted)]">
                  {ext.installed ? 'Installed' : 'Available'}
                </span>
                <TactileButton
                  variant={ext.installed ? 'soft' : 'primary'}
                  size="xs"
                  onClick={() =>
                    setExtensions((prev) =>
                      prev.map((item) =>
                        item.id === ext.id ? { ...item, installed: !item.installed } : item
                      )
                    )
                  }
                >
                  {ext.installed ? 'Remove' : 'Install'}
                </TactileButton>
              </div>
            </div>
          ))}
        </div>
      </div>
    );
  }

  if (view === 'apps') {
    return (
      <div className="mx-auto w-full max-w-[1024px] px-4 sm:px-6 lg:px-10 pt-5 md:pt-[52px] pb-8 md:pb-16">
        <h1 className="text-[22px] sm:text-[24px] leading-7 sm:leading-8 font-medium tracking-[-0.015em] text-[var(--text-default)]">
          Apps
        </h1>
        <p className="mt-1 text-[13.5px] text-[var(--text-muted)]">
          Connect tools to bring live schedule, document, and repository context directly into Soodoh.
        </p>

        <div className="mt-6 grid grid-cols-1 sm:grid-cols-2 gap-3">
          {apps.map((app) => (
            <div
              key={app.id}
              className="flex flex-col justify-between rounded-xl border border-[var(--border-default)] bg-[var(--bg-default)] p-4 transition-colors hover:border-[var(--border-darker)]"
            >
              <div>
                <div className="flex items-center justify-between gap-3">
                  <div className="flex items-center gap-2.5">
                    {app.id === 'google-calendar' ? (
                      <GoogleCalendarIcon className="size-5 shrink-0" />
                    ) : (
                      <div className="flex size-6 items-center justify-center rounded-md bg-[var(--state-soft)] text-xs font-semibold text-[var(--text-subtle)]">
                        {app.name.slice(0, 2).toUpperCase()}
                      </div>
                    )}
                    <span className="text-sm font-medium text-[var(--text-default)]">{app.name}</span>
                  </div>
                  <span className="text-xs text-[var(--text-muted)]">{app.category}</span>
                </div>
                <p className="mt-2.5 text-xs leading-relaxed text-[var(--text-subtle)]">{app.description}</p>
              </div>

              <div className="mt-4 flex items-center justify-between pt-2.5 border-t border-[var(--border-default)]">
                <span className="text-xs text-[var(--text-muted)]">
                  {app.connected ? 'Connected' : 'Not connected'}
                </span>
                <TactileButton
                  variant={app.connected ? 'soft' : 'primary'}
                  size="xs"
                  onClick={() => onToggleApp(app.id)}
                >
                  {app.connected ? 'Disconnect' : 'Connect'}
                </TactileButton>
              </div>
            </div>
          ))}
        </div>
      </div>
    );
  }

  if (view === 'scheduled') {
    const handleCreate = (e: React.FormEvent) => {
      e.preventDefault();
      if (!newTaskTitle.trim() || !newTaskPrompt.trim()) {
        setTaskError('Please enter both a schedule title and prompt.');
        return;
      }
      setTaskError(null);
      onAddTask(
        newTaskTitle.trim(),
        newTaskCadence.trim() || 'Daily at 9:00 AM',
        newTaskPrompt.trim()
      );
      setNewTaskTitle('');
      setNewTaskPrompt('');
      setShowNewTask(false);
    };

    return (
      <div className="mx-auto w-full max-w-[1024px] px-4 sm:px-6 lg:px-10 pt-5 md:pt-[52px] pb-8 md:pb-16">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
          <div>
            <h1 className="text-[22px] sm:text-[24px] leading-7 sm:leading-8 font-medium tracking-[-0.015em] text-[var(--text-default)]">
              Scheduled
            </h1>
            <p className="mt-1 text-[13.5px] text-[var(--text-muted)]">
              Automate recurring briefs, digests, and workspace checks on your cadence.
            </p>
          </div>
          <TactileButton
            variant="primary"
            size="sm"
            onClick={() => {
              setShowNewTask((v) => !v);
              setTaskError(null);
            }}
            className="w-fit"
          >
            <Plus className="size-4" />
            <span>New schedule</span>
          </TactileButton>
        </div>

        <AnimatePresence initial={false}>
        {showNewTask && (
          <motion.div
            key="new-schedule-form-wrap"
            {...EXPAND_MOTION}
            className="overflow-hidden"
          >
          <form
            noValidate
            onSubmit={handleCreate}
            className="mt-5 rounded-xl border border-[var(--border-default)] bg-[var(--bg-default)] p-4 space-y-3"
          >
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-medium text-[var(--text-subtle)] mb-1">
                  Title
                </label>
                <input
                  type="text"
                  value={newTaskTitle}
                  onChange={(e) => {
                    setNewTaskTitle(e.target.value);
                    setTaskError(null);
                  }}
                  placeholder="e.g., Friday release summary"
                  className="w-full rounded-lg border border-[var(--border-darker)] bg-[var(--bg-input)] px-3 py-1.5 text-sm text-[var(--text-default)] focus:outline-none focus:border-[#fa500f]"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-[var(--text-subtle)] mb-1">
                  Cadence
                </label>
                <input
                  type="text"
                  value={newTaskCadence}
                  onChange={(e) => setNewTaskCadence(e.target.value)}
                  className="w-full rounded-lg border border-[var(--border-darker)] bg-[var(--bg-input)] px-3 py-1.5 text-sm text-[var(--text-default)] focus:outline-none focus:border-[#fa500f]"
                />
              </div>
            </div>
            <div>
              <label className="block text-xs font-medium text-[var(--text-subtle)] mb-1">
                Prompt
              </label>
              <textarea
                rows={2}
                value={newTaskPrompt}
                onChange={(e) => {
                  setNewTaskPrompt(e.target.value);
                  setTaskError(null);
                }}
                placeholder="What should soodoh prepare on this schedule?"
                className="w-full rounded-lg border border-[var(--border-darker)] bg-[var(--bg-input)] px-3 py-1.5 text-sm text-[var(--text-default)] focus:outline-none focus:border-[#fa500f]"
              />
            </div>
            {taskError && (
              <p role="alert" className="text-xs text-[#dc2626] dark:text-[#f87171]">
                {taskError}
              </p>
            )}
            <div className="flex justify-end gap-2">
              <TactileButton
                variant="soft"
                size="xs"
                onClick={() => {
                  setShowNewTask(false);
                  setTaskError(null);
                }}
              >
                Cancel
              </TactileButton>
              <TactileButton type="submit" variant="accent" size="xs">
                Save schedule
              </TactileButton>
            </div>
          </form>
          </motion.div>
        )}
        </AnimatePresence>

        <div className="mt-6 space-y-3">
          {tasks.map((task) => (
            <div
              key={task.id}
              className="rounded-xl border border-[var(--border-default)] bg-[var(--bg-default)] p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
            >
              <div className="min-w-0">
                <div className="flex items-center gap-2 text-sm font-medium text-[var(--text-default)]">
                  <Clock className="size-4 text-[var(--text-muted)] shrink-0" />
                  <span className="truncate">{task.title}</span>
                </div>
                <div className="mt-1 text-xs text-[var(--text-muted)]">
                  {task.cadence} · Next run: {task.nextRun}
                </div>
                <p className="mt-2 text-xs text-[var(--text-subtle)]">{task.prompt}</p>
              </div>
              <div className="flex items-center gap-2 shrink-0">
                <TactileButton
                  variant="light"
                  size="xs"
                  onClick={() => onRunPrompt(task.prompt)}
                >
                  <Play className="size-3" />
                  <span>Run now</span>
                </TactileButton>
                <TactileButton
                  variant={task.enabled ? 'primary' : 'soft'}
                  size="xs"
                  aria-pressed={task.enabled}
                  onClick={() => onToggleTask(task.id)}
                >
                  {task.enabled ? 'Enabled' : 'Paused'}
                </TactileButton>
              </div>
            </div>
          ))}
        </div>
      </div>
    );
  }

  const meta = SIMPLE_CONTEXT_META[view];

  if (view === 'instructions') {
    return (
      <div className="mx-auto w-full max-w-[1024px] px-4 sm:px-6 lg:px-10 pt-5 md:pt-[52px] pb-8 md:pb-16">
        <h1 className="text-[22px] sm:text-[24px] leading-7 sm:leading-8 font-medium tracking-[-0.015em] text-[var(--text-default)]">
          {meta.title}
        </h1>
        <p className="mt-1 text-[13.5px] text-[var(--text-muted)]">{meta.subtitle}</p>

        <div className="mt-6 rounded-xl border border-[var(--border-default)] bg-[var(--bg-default)] p-4 sm:p-5">
          <label
            htmlFor="workspace-instructions"
            className="block text-xs font-medium text-[var(--text-subtle)] mb-2"
          >
            Default instructions for Soodoh User · Default Workspace
          </label>
          <textarea
            id="workspace-instructions"
            rows={6}
            value={draftInstructions}
            onChange={(e) => {
              setDraftInstructions(e.target.value);
              setSavedNotice(false);
            }}
            placeholder="Describe your role, preferred tone, formatting habits, or technical stack..."
            className="w-full rounded-lg border border-[var(--border-default)] bg-[var(--bg-input)] p-3 text-sm leading-relaxed text-[var(--text-default)] placeholder:text-[var(--text-hint)] focus:border-[var(--border-darker)] focus:outline-none"
          />
          <div className="mt-3 flex flex-col gap-2.5 sm:flex-row sm:items-center sm:justify-between">
            <span className="text-xs text-[var(--text-muted)]">
              <AnimatePresence initial={false} mode="popLayout">
              {savedNotice ? (
                <motion.span
                  key="instr-saved"
                  {...CHECK_POP_MOTION}
                  className="inline-flex items-center gap-1 text-[#22c55e] font-medium"
                >
                  <Check className="size-3.5" /> Saved to workspace
                </motion.span>
              ) : (
                <motion.span key="instr-hint" initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
                  Applied to all new chats
                </motion.span>
              )}
              </AnimatePresence>
            </span>
            <TactileButton
              variant="primary"
              size="sm"
              onClick={() => {
                onSaveInstructions(draftInstructions);
                setSavedNotice(true);
              }}
              className="w-full sm:w-auto"
            >
              Save instructions
            </TactileButton>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="mx-auto w-full max-w-[1024px] px-4 sm:px-6 lg:px-10 pt-5 md:pt-[52px] pb-8 md:pb-16">
      <h1 className="text-[22px] sm:text-[24px] leading-7 sm:leading-8 font-medium tracking-[-0.015em] text-[var(--text-default)]">
        {meta.title}
      </h1>
      <p className="mt-1 text-[13.5px] text-[var(--text-muted)]">{meta.subtitle}</p>

      <div className="mt-6 space-y-3">
        {meta.items.map((item) => (
          <div
            key={item.name}
            className="rounded-xl border border-[var(--border-default)] bg-[var(--bg-default)] p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
          >
            <div className="min-w-0">
              <div className="text-sm font-medium text-[var(--text-default)]">{item.name}</div>
              <div className="mt-0.5 text-xs text-[var(--text-muted)]">{item.meta}</div>
              <p className="mt-2 text-xs text-[var(--text-subtle)]">{item.summary}</p>
            </div>
            <button
              type="button"
              onClick={() => onRunPrompt(`Use ${item.name} to help me with my current task.`)}
              className="h-9 sm:h-8 w-full sm:w-auto shrink-0 rounded-md border border-[var(--border-default)] bg-[var(--bg-subtle)] px-3 text-xs font-medium text-[var(--text-default)] hover:bg-[var(--state-soft)] cursor-pointer"
            >
              Use in chat
            </button>
          </div>
        ))}
      </div>
    </div>
  );
}
