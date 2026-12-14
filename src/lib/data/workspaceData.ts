export type SurfaceMode = 'work' | 'code';

export type NavView =
  | 'chat'
  | 'project'
  | 'apps'
  | 'extensions'
  | 'scheduled'
  | 'skills'
  | 'agents'
  | 'knowledge'
  | 'connectors'
  | 'libraries'
  | 'instructions';

export type ModelId = 'fast' | 'balanced' | 'reasoning' | 'research';
export type CodeModelId = 'soodoh-flash' | 'soodoh-coder-2' | 'soodoh-code-fast' | 'soodoh-large-2';

export interface ModelOption {
  id: ModelId;
  label: string;
  description: string;
  speedLabel: string;
}

export interface CodeModelOption {
  id: CodeModelId;
  label: string;
  description: string;
  badge: string;
}

export interface ChatMessage {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  timestamp: string;
  model?: ModelId;
  toolsUsed?: string[];
}

export interface ChatThread {
  id: string;
  title: string;
  surface: SurfaceMode;
  pinned: boolean;
  updatedAt: number;
  projectId?: string;
  messages: ChatMessage[];
}

export interface ProjectFile {
  id: string;
  name: string;
  size: string;
  addedAt: string;
}

export interface ProjectItem {
  id: string;
  name: string;
  description: string;
  createdAt: number;
  files?: ProjectFile[];
}

export interface SlashCommand {
  command: string;
  label: string;
  description: string;
  template: string;
}

export interface PromptSuggestion {
  id: string;
  icon: 'flask' | 'calendar' | 'compass' | 'more' | 'terminal' | 'git' | 'bug' | 'sparkles';
  text: string;
  prompt: string;
}

export interface ConnectedApp {
  id: string;
  name: string;
  category: string;
  description: string;
  connected: boolean;
}

export interface ScheduledTask {
  id: string;
  title: string;
  cadence: string;
  nextRun: string;
  enabled: boolean;
  prompt: string;
}

export interface ComposerTool {
  id: 'web' | 'canvas' | 'code_exec' | 'calendar';
  label: string;
  description: string;
}

export const SIDEBAR_MIN_WIDTH = 180;
export const SIDEBAR_MAX_WIDTH = 480;
export const SIDEBAR_DEFAULT_WIDTH = 260;

export const MODEL_OPTIONS: ModelOption[] = [
  {
    id: 'fast',
    label: 'Fast',
    description: 'Low-latency everyday assistant for quick work and drafts',
    speedLabel: 'Instant',
  },
  {
    id: 'balanced',
    label: 'Large',
    description: 'Flagship reasoning and synthesis for complex documents',
    speedLabel: 'Balanced',
  },
  {
    id: 'reasoning',
    label: 'Reasoning',
    description: 'Step-by-step analytical reasoning for math, strategy, and code',
    speedLabel: 'Deep',
  },
  {
    id: 'research',
    label: 'Research',
    description: 'Multi-source web and workspace synthesis with structured citations',
    speedLabel: 'Thorough',
  },
];

export const CODE_MODEL_OPTIONS: CodeModelOption[] = [
  {
    id: 'soodoh-flash',
    label: 'Soodoh Flash (Soodoh Hosted)',
    description: 'Ultra-fast agentic coding model hosted on Soodoh infrastructure',
    badge: 'Default',
  },
  {
    id: 'soodoh-coder-2',
    label: 'Soodoh Coder 2',
    description: 'Purpose-built for multi-file edits, repository navigation, and tests',
    badge: 'Agentic',
  },
  {
    id: 'soodoh-code-fast',
    label: 'Soodoh Code Fast',
    description: 'Low-latency code generation and refactoring across 80+ languages',
    badge: 'Fast',
  },
  {
    id: 'soodoh-large-2',
    label: 'Soodoh Large 2',
    description: 'Deep architectural reasoning and complex debugging sessions',
    badge: 'Deep',
  },
];

export const COMPOSER_TOOLS: ComposerTool[] = [
  { id: 'web', label: 'Web search', description: 'Search live sources across the web' },
  { id: 'canvas', label: 'Canvas', description: 'Co-edit documents and structured drafts' },
  { id: 'code_exec', label: 'Code interpreter', description: 'Run Python analysis and data transforms' },
  { id: 'calendar', label: 'Google Calendar', description: 'Read upcoming meetings and attendees' },
];

export const SLASH_COMMANDS: SlashCommand[] = [
  {
    command: '/brief',
    label: 'Meeting brief',
    description: 'Prepare talking points and context for your next meeting',
    template: 'Brief me on my next meeting with key talking points and open action items',
  },
  {
    command: '/search',
    label: 'Web research',
    description: 'Research a topic with fresh sources and structured takeaways',
    template: 'Research the latest developments on ',
  },
  {
    command: '/summarize',
    label: 'Summarize notes',
    description: 'Turn long notes or transcripts into crisp decisions and owners',
    template: 'Summarize the following notes into decisions, risks, and next steps:\n',
  },
  {
    command: '/draft',
    label: 'Draft email or memo',
    description: 'Compose a clear, executive-ready message',
    template: 'Draft a concise update memo about ',
  },
  {
    command: '/schedule',
    label: 'Create recurring task',
    description: 'Automate a daily or weekly digest in Scheduled',
    template: 'Set up a weekly Monday morning briefing covering ',
  },
];

export const WORK_SUGGESTIONS: PromptSuggestion[] = [
  {
    id: 'setup-soodoh',
    icon: 'flask',
    text: 'Setup and discover what Soodoh can do',
    prompt: 'Setup and discover what Soodoh can do',
  },
  {
    id: 'brief-meeting',
    icon: 'calendar',
    text: 'Brief me on my next meeting',
    prompt: 'Brief me on my next meeting',
  },
  {
    id: 'ai-industry',
    icon: 'compass',
    text: 'Current state of the AI industry',
    prompt: 'Current state of the AI industry',
  },
];

export const EXTRA_WORK_SUGGESTIONS: PromptSuggestion[] = [
  {
    id: 'weekly-plan',
    icon: 'sparkles',
    text: 'Prioritize my focus blocks for this week',
    prompt: 'Help me prioritize my top 3 focus blocks for this week and draft a realistic schedule.',
  },
  {
    id: 'decision-memo',
    icon: 'flask',
    text: 'Write a 1-page product decision memo',
    prompt: 'Draft a crisp 1-page decision memo template covering problem, options, trade-offs, and recommendation.',
  },
  {
    id: 'competitor-scan',
    icon: 'compass',
    text: 'Compare enterprise AI workspace offerings',
    prompt: 'Compare enterprise AI workspace capabilities across security, connectors, and team workflows.',
  },
];

export const CODE_SUGGESTIONS: PromptSuggestion[] = [
  {
    id: 'code-review',
    icon: 'git',
    text: 'Review a pull request for subtle race conditions',
    prompt: 'Review my pull request checklist for async race conditions, memory leaks, and error handling.',
  },
  {
    id: 'code-refactor',
    icon: 'terminal',
    text: 'Refactor a React state hook into pure testable reducers',
    prompt: 'Show how to refactor a complex React state hook into pure, unit-testable TypeScript reducer functions.',
  },
  {
    id: 'code-debug',
    icon: 'bug',
    text: 'Diagnose slow SQL queries and indexing bottlenecks',
    prompt: 'Walk through a systematic checklist for diagnosing slow PostgreSQL queries and missing composite indexes.',
  },
];

export const INITIAL_THREADS: ChatThread[] = [
  {
    id: '95b05d3f-11a5-40d0-9b34-f71187b669b8',
    title: 'Best AI Assistant Deals',
    surface: 'work',
    pinned: false,
    updatedAt: 1765500000000,
    messages: [
      {
        id: 'm-deals-1',
        role: 'user',
        content: 'What are the best AI assistant subscription plans right now for a small engineering and product team?',
        timestamp: 'Dec 10, 9:14 PM',
      },
      {
        id: 'm-deals-2',
        role: 'assistant',
        model: 'fast',
        content:
          'Here is a practical breakdown for a 5–15 person team balancing daily writing, research, and code workflows:\n\n1. **Individual / Pro tiers ($14.99–$20/mo per seat)**\n   Best when individuals need fast daily reasoning, web search, document uploads, and generous usage caps without centralized admin overhead.\n\n2. **Team & Workspace plans ($24–$30/mo per seat)**\n   Add shared libraries, workspace connectors (Google Calendar, Drive, Slack, Linear), admin billing, and opt-out guarantees on training data.\n\n3. **Usage-based API pairing**\n   If your engineers also run automated CI reviews or batch extraction scripts, pairing a Pro workspace with pay-as-you-go API credits usually cuts total spend by 25–40% compared to over-provisioning enterprise seats.\n\nWould you like me to build a side-by-side seat cost sheet for your exact team size?',
        timestamp: 'Dec 10, 9:14 PM',
      },
    ],
  },
  {
    id: '32064a93-3372-49f4-83f3-1d6bd9fce82c',
    title: 'Assistant Capabilities',
    surface: 'work',
    pinned: false,
    updatedAt: 1765400000000,
    messages: [
      {
        id: 'm-cap-1',
        role: 'user',
        content: 'Hello what can you do',
        timestamp: 'Mar 31, 1:43am',
      },
      {
        id: 'm-cap-2',
        role: 'assistant',
        model: 'fast',
        content:
          'Hello Yashraj! I’m **Soodoh**, your AI assistant created by Soodoh AI. Here’s how I can help you:\n\n' +
          '### Conversations & Information\n' +
          '- Answer questions, explain concepts, and provide insights on a wide range of topics.\n' +
          '- Summarize articles, books, or research papers.\n' +
          '- Help with brainstorming, planning, and decision-making.\n\n' +
          '### Writing & Editing\n' +
          '- Draft, edit, or refine emails, essays, reports, resumes, and more.\n' +
          '- Generate creative content like stories, poems, or marketing copy.\n\n' +
          '### Coding & Technical Help\n' +
          '- Write, debug, or explain code in almost any programming language.\n' +
          '- Create websites, apps, or scripts.\n' +
          '- Analyze data, generate visualizations, or run simulations.\n\n' +
          '### Web & Research\n' +
          '- Search the web for up-to-date information, news, or images.\n' +
          '- Provide real-time data like stock prices, weather, or sports scores.\n\n' +
          '### Images & Visuals\n' +
          '- Generate images from text descriptions.\n' +
          '- Analyze or describe images you upload.\n\n' +
          '### Productivity Tools\n' +
          '- Organize tasks, create schedules, or set reminders.\n' +
          '- Help with translations, language learning, or math problems.\n\n' +
          '### Multilingual Support\n' +
          '- Communicate fluently in many languages (English, French, Spanish, Hindi, Marathi, and more!).\n\n' +
          'What would you like to explore or work on today?',
        timestamp: 'Mar 31, 1:44am',
      },
    ],
  },
];

export const INITIAL_PROJECTS: ProjectItem[] = [
  {
    id: '58820dd8-98be-4a22-a0f7-e6090983fb57',
    name: 'test',
    description: 'Use projects to organize chats.',
    createdAt: 1765500000000,
    files: [],
  },
];

export const INITIAL_APPS: ConnectedApp[] = [
  {
    id: 'google-calendar',
    name: 'Google Calendar',
    category: 'Calendar',
    description: 'Read upcoming meetings, prepare attendee briefs, and spot scheduling conflicts.',
    connected: true,
  },
  {
    id: 'google-drive',
    name: 'Google Drive',
    category: 'Storage',
    description: 'Reference docs, spreadsheets, and slide decks directly in your Soodoh conversations.',
    connected: false,
  },
  {
    id: 'slack',
    name: 'Slack',
    category: 'Messaging',
    description: 'Summarize active channels and draft thread updates with accurate team context.',
    connected: false,
  },
  {
    id: 'github',
    name: 'GitHub',
    category: 'Engineering',
    description: 'Inspect pull requests, issues, and repository files from Work or Code.',
    connected: true,
  },
  {
    id: 'linear',
    name: 'Linear',
    category: 'Project tracking',
    description: 'Triage cycles, draft issue specs, and track milestone progress.',
    connected: false,
  },
  {
    id: 'notion',
    name: 'Notion',
    category: 'Knowledge base',
    description: 'Search wikis, product specs, and meeting notes as grounded workspace context.',
    connected: false,
  },
];

export const INITIAL_SCHEDULED_TASKS: ScheduledTask[] = [
  {
    id: 'sched-1',
    title: 'Morning meeting briefing',
    cadence: 'Weekdays at 8:30 AM',
    nextRun: 'Mon, 8:30 AM',
    enabled: true,
    prompt: 'Review my Google Calendar for today and prepare a concise brief for each external meeting.',
  },
  {
    id: 'sched-2',
    title: 'Weekly AI industry digest',
    cadence: 'Mondays at 9:00 AM',
    nextRun: 'Mon, 9:00 AM',
    enabled: true,
    prompt: 'Summarize the five most consequential AI model releases, benchmarks, and policy shifts from the past 7 days.',
  },
];

export function clampSidebarWidth(width: number): number {
  if (!Number.isFinite(width)) return SIDEBAR_DEFAULT_WIDTH;
  return Math.max(SIDEBAR_MIN_WIDTH, Math.min(SIDEBAR_MAX_WIDTH, Math.round(width)));
}

export function deriveThreadTitle(prompt: string): string {
  const cleaned = prompt.replace(/\s+/g, ' ').trim();
  if (!cleaned) return 'New Chat';
  if (cleaned.length <= 42) return cleaned;
  return `${cleaned.slice(0, 41).trimEnd()}…`;
}

export function createThreadWithMessage(
  prompt: string,
  surface: SurfaceMode,
  model: ModelId,
  toolsUsed: string[] = [],
  now = Date.now(),
  projectId?: string
): ChatThread {
  const id = `chat-${now}-${Math.random().toString(36).slice(2, 7)}`;
  const timestamp = formatShortTime(now);
  const userMessage: ChatMessage = {
    id: `u-${now}`,
    role: 'user',
    content: prompt.trim(),
    timestamp,
  };
  const assistantMessage: ChatMessage = {
    id: `a-${now + 1}`,
    role: 'assistant',
    content: generateLocalAssistantReply(prompt, surface, model, toolsUsed),
    timestamp,
    model,
    toolsUsed: toolsUsed.length > 0 ? toolsUsed : undefined,
  };
  return {
    id,
    title: deriveThreadTitle(prompt),
    surface,
    pinned: false,
    updatedAt: now,
    ...(projectId ? { projectId } : {}),
    messages: [userMessage, assistantMessage],
  };
}

export function appendMessageToThread(
  thread: ChatThread,
  prompt: string,
  model: ModelId,
  toolsUsed: string[] = [],
  now = Date.now()
): ChatThread {
  const timestamp = formatShortTime(now);
  const userMessage: ChatMessage = {
    id: `u-${now}`,
    role: 'user',
    content: prompt.trim(),
    timestamp,
  };
  const assistantMessage: ChatMessage = {
    id: `a-${now + 1}`,
    role: 'assistant',
    content: generateLocalAssistantReply(prompt, thread.surface, model, toolsUsed),
    timestamp,
    model,
    toolsUsed: toolsUsed.length > 0 ? toolsUsed : undefined,
  };
  return {
    ...thread,
    updatedAt: now,
    messages: [...thread.messages, userMessage, assistantMessage],
  };
}

export function togglePinThread(threads: ChatThread[], threadId: string): ChatThread[] {
  return threads.map((t) => (t.id === threadId ? { ...t, pinned: !t.pinned } : t));
}

export function deleteThreadById(threads: ChatThread[], threadId: string): ChatThread[] {
  return threads.filter((t) => t.id !== threadId);
}

export function renameThreadById(threads: ChatThread[], threadId: string, nextTitle: string): ChatThread[] {
  const trimmed = nextTitle.trim();
  if (!trimmed) return threads;
  return threads.map((t) => (t.id === threadId ? { ...t, title: trimmed } : t));
}

export function renameProjectById(projects: ProjectItem[], projectId: string, nextName: string): ProjectItem[] {
  const trimmed = nextName.trim();
  if (!trimmed) return projects;
  return projects.map((p) => (p.id === projectId ? { ...p, name: trimmed } : p));
}

export function updateProjectDescriptionById(
  projects: ProjectItem[],
  projectId: string,
  nextDescription: string
): ProjectItem[] {
  const trimmed = nextDescription.trim();
  return projects.map((p) =>
    p.id === projectId
      ? { ...p, description: trimmed || 'Use projects to organize chats.' }
      : p
  );
}

export function moveProjectById(
  projects: ProjectItem[],
  projectId: string,
  direction: 'up' | 'down'
): ProjectItem[] {
  const index = projects.findIndex((p) => p.id === projectId);
  if (index === -1) return projects;
  const targetIndex = direction === 'up' ? index - 1 : index + 1;
  if (targetIndex < 0 || targetIndex >= projects.length) return projects;
  const next = [...projects];
  const [moved] = next.splice(index, 1);
  next.splice(targetIndex, 0, moved);
  return next;
}

export function deleteProjectById(projects: ProjectItem[], projectId: string): ProjectItem[] {
  return projects.filter((p) => p.id !== projectId);
}

export function filterAndSortThreads(
  threads: ChatThread[],
  options: { query?: string; pinnedOnly?: boolean; surface?: SurfaceMode } = {}
): ChatThread[] {
  const q = (options.query ?? '').trim().toLowerCase();
  return threads
    .filter((t) => {
      if (options.surface && t.surface !== options.surface) return false;
      if (options.pinnedOnly && !t.pinned) return false;
      if (!q) return true;
      return (
        t.title.toLowerCase().includes(q) ||
        t.messages.some((m) => m.content.toLowerCase().includes(q))
      );
    })
    .sort((a, b) => {
      if (a.pinned !== b.pinned) return a.pinned ? -1 : 1;
      return b.updatedAt - a.updatedAt;
    });
}

export function getMatchingSlashCommands(input: string): SlashCommand[] {
  const trimmed = input.trimStart();
  if (!trimmed.startsWith('/')) return [];
  const token = trimmed.split(/\s+/)[0].toLowerCase();
  if (trimmed.includes(' ')) return [];
  return SLASH_COMMANDS.filter(
    (item) => item.command.startsWith(token) || item.label.toLowerCase().includes(token.slice(1))
  );
}

export function formatShortTime(ts: number): string {
  const d = new Date(ts);
  return d.toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit' });
}

export function generateLocalAssistantReply(
  prompt: string,
  surface: SurfaceMode,
  model: ModelId,
  toolsUsed: string[] = []
): string {
  const lower = prompt.toLowerCase();
  const modelName = MODEL_OPTIONS.find((m) => m.id === model)?.label ?? 'Fast';

  if (lower.includes('setup') && lower.includes('soodoh')) {
    return (
      'Welcome to **Soodoh Work**! Here is a quick 3-step setup to get the most out of your workspace:\n\n' +
      '1. **Connect your core apps** — Open **Apps** in the sidebar to link Google Calendar, Drive, or GitHub so Soodoh can ground answers in your live schedule and docs.\n' +
      '2. **Configure Context** — Expand **Context** in the sidebar to add persistent **Instructions** (tone, role, formatting preferences) and reusable **Skills**.\n' +
      '3. **Automate routines** — Use **Scheduled** to run recurring morning briefs or weekly research digests automatically.\n\n' +
      'Tip: Type `/` right inside the composer anytime for quick commands like `/brief`, `/search`, or `/summarize`.'
    );
  }

  if (lower.includes('next meeting') || lower.includes('brief me')) {
    return (
      'Here is your briefing for your upcoming session:\n\n' +
      '**Product & Engineering Sync** · Tomorrow, 10:00 AM – 10:45 AM\n' +
      '- **Focus areas**: Q1 milestone sign-off, onboarding activation metrics, and API latency targets.\n' +
      '- **Open items from last week**: Confirm rollout date for the new workspace connectors and review the Pro plan upgrade funnel.\n' +
      '- **Suggested talking points**:\n' +
      '  1. Share current progress on the Work/Code switcher polish.\n' +
      '  2. Align on priority connectors for the next sprint.\n\n' +
      'Want me to turn this into a 3-bullet agenda you can paste directly into the calendar invite?'
    );
  }

  if (lower.includes('ai industry') || lower.includes('state of the ai')) {
    return (
      'Here is a concise snapshot of the current AI landscape:\n\n' +
      '- **Agentic workflows are the primary battleground**: Teams are moving beyond single-turn chat toward workspace agents that read calendars, query repositories, and run scheduled automations.\n' +
      '- **Reasoning vs. latency specialization**: Workspaces now route routine drafting to low-latency models (**Fast**) while reserving multi-step reasoning models (**Reasoning**) for architecture, analytics, and complex code.\n' +
      '- **Enterprise governance & sovereignty**: Organizations prioritize predictable data boundaries, regional hosting, and granular connector permissions.\n\n' +
      'Let me know if you want to drill into open-weight models, enterprise adoption metrics, or developer tooling.'
    );
  }

  if (surface === 'code') {
    return (
      `Working in **Code** mode (${modelName}):\n\n` +
      'Here is a structured approach for your request:\n\n' +
      '```ts\n' +
      'export function runWorkflowStep<T>(input: T, validate: (v: T) => boolean): T {\n' +
      '  if (!validate(input)) {\n' +
      '    throw new Error("Validation failed before state transition");\n' +
      '  }\n' +
      '  return input;\n' +
      '}\n' +
      '```\n\n' +
      '- Keep pure state transitions isolated from UI components so every edge case is unit-testable.\n' +
      '- Narrow types at module boundaries and verify failure paths explicitly.\n\n' +
      'Share the file or stack trace if you would like a targeted patch.'
    );
  }

  const toolsLine =
    toolsUsed.length > 0 ? `\n\n_Active tools: ${toolsUsed.join(', ')}_` : '';

  return (
    `Got it — I analyzed your request using **${modelName}** mode:\n\n` +
    `> ${prompt.trim()}\n\n` +
    'Here is a structured starting point:\n\n' +
    '1. **Core objective**: Clarify the key outcome and audience so every detail stays tightly scoped.\n' +
    '2. **Immediate next steps**: Break the task into two concrete actions you can complete in under 30 minutes.\n' +
    '3. **Follow-up options**: I can expand this into a full document, a checklist, or a scheduled recurring brief.' +
    toolsLine
  );
}
