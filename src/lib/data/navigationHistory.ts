import type { ChatThread, NavView, ProjectItem } from './workspaceData';

export interface NavEntry {
  view: NavView;
  threadId: string | null;
  projectId: string | null;
}

export const ROOT_NAV_ENTRY: NavEntry = {
  view: 'chat',
  threadId: null,
  projectId: null,
};

const CONTEXT_CHILD_VIEWS: ReadonlySet<NavView> = new Set([
  'skills',
  'agents',
  'knowledge',
  'connectors',
  'libraries',
  'instructions',
]);

const MORE_CHILD_VIEWS: ReadonlySet<NavView> = new Set([
  'apps',
  'scheduled',
  'extensions',
]);

export function entriesEqual(a: NavEntry, b: NavEntry): boolean {
  return (
    a.view === b.view &&
    a.threadId === b.threadId &&
    a.projectId === b.projectId
  );
}

/**
 * Push a new entry onto the navigation stack, ignoring consecutive duplicates
 * and capping stack depth so long sessions never leak memory.
 */
export function pushNavEntry(stack: NavEntry[], next: NavEntry, maxDepth = 40): NavEntry[] {
  if (stack.length > 0 && entriesEqual(stack[stack.length - 1], next)) {
    return stack;
  }
  const appended = [...stack, next];
  if (appended.length > maxDepth) {
    return appended.slice(appended.length - maxDepth);
  }
  return appended;
}

/**
 * Replace the top entry without increasing history depth (e.g. when a newly
 * sent message creates a thread on the landing screen or mode toggles).
 */
export function replaceTopNavEntry(stack: NavEntry[], next: NavEntry): NavEntry[] {
  if (stack.length === 0) return [next];
  const base = stack.slice(0, -1);
  if (base.length > 0 && entriesEqual(base[base.length - 1], next)) {
    return base;
  }
  return [...base, next];
}

/**
 * Pop the current screen and return the previous entry if available.
 */
export function popNavEntry(stack: NavEntry[]): {
  stack: NavEntry[];
  entry: NavEntry;
  didPop: boolean;
} {
  if (stack.length <= 1) {
    return {
      stack: stack.length === 1 ? stack : [ROOT_NAV_ENTRY],
      entry: stack[0] ?? ROOT_NAV_ENTRY,
      didPop: false,
    };
  }
  const nextStack = stack.slice(0, -1);
  return {
    stack: nextStack,
    entry: nextStack[nextStack.length - 1],
    didPop: true,
  };
}

/**
 * Remove entries targeting a deleted thread or project and collapse adjacent duplicates.
 */
export function pruneDeletedNavEntries(
  stack: NavEntry[],
  options: { deletedThreadId?: string; deletedProjectId?: string }
): NavEntry[] {
  const { deletedThreadId, deletedProjectId } = options;
  const filtered = stack.filter((entry) => {
    if (deletedThreadId && entry.threadId === deletedThreadId) return false;
    if (deletedProjectId && entry.projectId === deletedProjectId) return false;
    return true;
  });

  const collapsed: NavEntry[] = [];
  for (const entry of filtered) {
    if (collapsed.length === 0 || !entriesEqual(collapsed[collapsed.length - 1], entry)) {
      collapsed.push(entry);
    }
  }
  return collapsed.length > 0 ? collapsed : [ROOT_NAV_ENTRY];
}

/**
 * Logical parent fallback if a sub-view is reached without prior history.
 */
export function getFallbackBackEntry(current: NavEntry): NavEntry | null {
  if (current.view === 'project') {
    return { view: 'projects-hub', threadId: null, projectId: null };
  }
  if (CONTEXT_CHILD_VIEWS.has(current.view)) {
    return { view: 'context-hub', threadId: null, projectId: null };
  }
  if (MORE_CHILD_VIEWS.has(current.view)) {
    return { view: 'more-hub', threadId: null, projectId: null };
  }
  if (current.view === 'chat' && current.threadId !== null) {
    return { view: 'chat', threadId: null, projectId: null };
  }
  if (current.view !== 'chat') {
    return { view: 'chat', threadId: null, projectId: null };
  }
  return null;
}

export function getNavEntryToRestore(
  stack: NavEntry[],
  threads: Pick<ChatThread, 'id'>[],
  projects: Pick<ProjectItem, 'id'>[]
): NavEntry | null {
  const current = stack[stack.length - 1];
  if (!current) return null;

  const target = stack.length > 1 ? stack[stack.length - 2] : getFallbackBackEntry(current);
  if (!target) return null;

  if (target.threadId && !threads.some((t) => t.id === target.threadId)) {
    return { view: 'chat', threadId: null, projectId: null };
  }
  if (target.projectId && !projects.some((p) => p.id === target.projectId)) {
    return { view: 'projects-hub', threadId: null, projectId: null };
  }
  return target;
}

function truncateLabel(text: string, max = 16): string {
  const clean = text.trim();
  if (clean.length <= max) return clean;
  return `${clean.slice(0, max - 1).trim()}…`;
}

export function getNavEntryLabel(
  entry: NavEntry,
  context: {
    projects: Pick<ProjectItem, 'id' | 'name'>[];
    threads: Pick<ChatThread, 'id' | 'title'>[];
  }
): string {
  if (entry.view === 'chat') {
    if (entry.threadId) {
      const thread = context.threads.find((t) => t.id === entry.threadId);
      if (thread) return truncateLabel(thread.title);
    }
    return 'Chat';
  }
  if (entry.view === 'project') {
    if (entry.projectId) {
      const project = context.projects.find((p) => p.id === entry.projectId);
      if (project) return truncateLabel(project.name);
    }
    return 'Project';
  }
  switch (entry.view) {
    case 'projects-hub':
      return 'Projects';
    case 'context-hub':
      return 'Context';
    case 'more-hub':
      return 'More';
    case 'apps':
      return 'Apps';
    case 'extensions':
      return 'Extensions';
    case 'scheduled':
      return 'Scheduled';
    case 'skills':
      return 'Skills';
    case 'agents':
      return 'Agents';
    case 'knowledge':
      return 'Knowledge';
    case 'connectors':
      return 'Connectors';
    case 'libraries':
      return 'Libraries';
    case 'instructions':
      return 'Instructions';
    default:
      return 'Back';
  }
}

export function getBackTargetLabel(
  stack: NavEntry[],
  context: {
    projects: Pick<ProjectItem, 'id' | 'name'>[];
    threads: Pick<ChatThread, 'id' | 'title'>[];
  }
): string | null {
  const target = getNavEntryToRestore(stack, context.threads, context.projects);
  if (!target) return null;
  return getNavEntryLabel(target, context);
}
