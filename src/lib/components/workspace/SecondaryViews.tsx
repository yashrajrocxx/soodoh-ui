import React, { useState } from 'react';
import { Check, Clock, Plus, Play } from 'lucide-react';
import { ConnectedApp, NavView, ScheduledTask } from '../../data/workspaceData';
import { GoogleCalendarIcon } from '../SoodohIcons';
import { SkillsView } from './context/SkillsView';
import { KnowledgeView } from './context/KnowledgeView';
import { ConnectorsView } from './context/ConnectorsView';
import { LibrariesView } from './context/LibrariesView';

interface SecondaryViewsProps {
  view: Exclude<NavView, 'chat' | 'project'>;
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
    name: 'Soodoh Code CLI',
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
  const [showNewTask, setShowNewTask] = useState(false);
  const [draftInstructions, setDraftInstructions] = useState(instructions);
  const [savedNotice, setSavedNotice] = useState(false);

  const [extensions, setExtensions] = useState(INITIAL_EXTENSIONS);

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
      <div className="mx-auto w-full max-w-[1024px] px-4 sm:px-6 lg:px-10 pt-[56px] sm:pt-[52px] pb-16">
        <h1 className="text-[24px] leading-8 font-medium tracking-[-0.015em] text-[var(--text-default)]">
          Extensions
        </h1>
        <p className="mt-1 text-[13.5px] text-[var(--text-muted)]">
          Bring Soodoh Code into your editor, terminal, and CI pipelines.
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
                <button
                  type="button"
                  onClick={() =>
                    setExtensions((prev) =>
                      prev.map((item) =>
                        item.id === ext.id ? { ...item, installed: !item.installed } : item
                      )
                    )
                  }
                  className={`h-8 rounded-md px-3 text-xs font-medium transition-colors cursor-pointer ${
                    ext.installed
                      ? 'bg-[var(--state-soft)] text-[var(--text-default)] hover:bg-[var(--state-soft-hover)]'
                      : 'bg-[var(--state-primary)] text-[var(--text-inverted)] hover:bg-[var(--state-primary-hover)]'
                  }`}
                >
                  {ext.installed ? 'Remove' : 'Install'}
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>
    );
  }

  if (view === 'apps') {
    return (
      <div className="mx-auto w-full max-w-[1024px] px-4 sm:px-6 lg:px-10 pt-[56px] sm:pt-[52px] pb-16">
        <h1 className="text-[24px] leading-8 font-medium tracking-[-0.015em] text-[var(--text-default)]">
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
                <button
                  type="button"
                  onClick={() => onToggleApp(app.id)}
                  className={`h-8 rounded-md px-3 text-xs font-medium transition-colors cursor-pointer ${
                    app.connected
                      ? 'bg-[var(--state-soft)] text-[var(--text-default)] hover:bg-[var(--state-soft-hover)]'
                      : 'bg-[var(--state-primary)] text-[var(--text-inverted)] hover:bg-[var(--state-primary-hover)]'
                  }`}
                >
                  {app.connected ? 'Disconnect' : 'Connect'}
                </button>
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
      if (!newTaskTitle.trim() || !newTaskPrompt.trim()) return;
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
      <div className="mx-auto w-full max-w-[1024px] px-4 sm:px-6 lg:px-10 pt-[56px] sm:pt-[52px] pb-16">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
          <div>
            <h1 className="text-[24px] leading-8 font-medium tracking-[-0.015em] text-[var(--text-default)]">
              Scheduled
            </h1>
            <p className="mt-1 text-[13.5px] text-[var(--text-muted)]">
              Automate recurring briefs, digests, and workspace checks on your cadence.
            </p>
          </div>
          <button
            type="button"
            onClick={() => setShowNewTask((v) => !v)}
            className="inline-flex h-8.5 w-fit items-center gap-1.5 rounded-md bg-[var(--state-primary)] px-3 text-[13.5px] font-medium text-[var(--text-inverted)] hover:bg-[var(--state-primary-hover)] shrink-0 cursor-pointer"
          >
            <Plus className="size-4" />
            <span>New schedule</span>
          </button>
        </div>

        {showNewTask && (
          <form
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
                  onChange={(e) => setNewTaskTitle(e.target.value)}
                  placeholder="e.g., Friday release summary"
                  required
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
                onChange={(e) => setNewTaskPrompt(e.target.value)}
                placeholder="What should Soodoh prepare on this schedule?"
                required
                className="w-full rounded-lg border border-[var(--border-darker)] bg-[var(--bg-input)] px-3 py-1.5 text-sm text-[var(--text-default)] focus:outline-none focus:border-[#fa500f]"
              />
            </div>
            <div className="flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setShowNewTask(false)}
                className="h-8 rounded-md px-3 text-xs text-[var(--text-subtle)] hover:bg-[var(--state-ghost-hover)] cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="h-8 rounded-md bg-[#fa500f] px-3.5 text-xs font-medium text-white hover:bg-[#e3470c] cursor-pointer"
              >
                Save schedule
              </button>
            </div>
          </form>
        )}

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
                <button
                  type="button"
                  onClick={() => onRunPrompt(task.prompt)}
                  className="inline-flex h-8 items-center gap-1.5 rounded-md border border-[var(--border-default)] bg-[var(--bg-subtle)] px-2.5 text-xs font-medium text-[var(--text-default)] hover:bg-[var(--state-soft)] cursor-pointer"
                >
                  <Play className="size-3" />
                  <span>Run now</span>
                </button>
                <button
                  type="button"
                  aria-pressed={task.enabled}
                  onClick={() => onToggleTask(task.id)}
                  className={`h-8 rounded-md px-3 text-xs font-medium cursor-pointer ${
                    task.enabled
                      ? 'bg-[var(--state-primary)] text-[var(--text-inverted)]'
                      : 'bg-[var(--state-soft)] text-[var(--text-subtle)] hover:text-[var(--text-default)]'
                  }`}
                >
                  {task.enabled ? 'Enabled' : 'Paused'}
                </button>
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
      <div className="mx-auto w-full max-w-[1024px] px-4 sm:px-6 lg:px-10 pt-[56px] sm:pt-[52px] pb-16">
        <h1 className="text-[24px] leading-8 font-medium tracking-[-0.015em] text-[var(--text-default)]">
          {meta.title}
        </h1>
        <p className="mt-1 text-[13.5px] text-[var(--text-muted)]">{meta.subtitle}</p>

        <div className="mt-6 rounded-xl border border-[var(--border-default)] bg-[var(--bg-default)] p-4 sm:p-5">
          <label
            htmlFor="workspace-instructions"
            className="block text-xs font-medium text-[var(--text-subtle)] mb-2"
          >
            Default instructions for Yashraj Mangnale · Default Workspace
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
              {savedNotice ? (
                <span className="inline-flex items-center gap-1 text-[#22c55e] font-medium">
                  <Check className="size-3.5" /> Saved to workspace
                </span>
              ) : (
                'Applied to new Work and Code sessions'
              )}
            </span>
            <button
              type="button"
              onClick={() => {
                onSaveInstructions(draftInstructions);
                setSavedNotice(true);
              }}
              className="h-9 sm:h-8 w-full sm:w-auto rounded-md bg-[var(--state-primary)] px-3.5 text-xs font-medium text-[var(--text-inverted)] hover:bg-[var(--state-primary-hover)] cursor-pointer"
            >
              Save instructions
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="mx-auto w-full max-w-[1024px] px-4 sm:px-6 lg:px-10 pt-[56px] sm:pt-[52px] pb-16">
      <h1 className="text-[24px] leading-8 font-medium tracking-[-0.015em] text-[var(--text-default)]">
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
