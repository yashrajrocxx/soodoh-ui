export type NavView =
  | 'chat'
  | 'project'
  | 'projects-hub'
  | 'context-hub'
  | 'more-hub'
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

export interface ModelOption {
  id: ModelId;
  label: string;
  description: string;
  speedLabel: string;
}

export interface TraceSource {
  title: string;
  url: string;
  domain: string;
  snippet?: string;
}

export interface TraceResultRow {
  label: string;
  value: string;
  meta?: string;
}

export type TraceStepType = 'thought' | 'tool_discovery' | 'web_search' | 'tool_call';

export interface TraceStep {
  id: string;
  type: TraceStepType;
  label: string;
  durationSec?: number;
  detail?: string;
  query?: string;
  sources?: TraceSource[];
  results?: TraceResultRow[];
  toolName?: string;
}

export interface AssistantTraceData {
  summary: string;
  totalDurationSec?: number;
  steps: TraceStep[];
}

export interface ChatMessage {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  timestamp: string;
  model?: ModelId;
  toolsUsed?: string[];
  trace?: AssistantTraceData;
  isStreaming?: boolean;
}

export interface ChatThread {
  id: string;
  title: string;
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
  icon: 'flask' | 'calendar' | 'compass' | 'more' | 'sparkles';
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
    label: 'Magistral',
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

export const COMPOSER_TOOLS: ComposerTool[] = [
  { id: 'web', label: 'Web search', description: 'Search live sources across the web' },
  { id: 'canvas', label: 'Canvas', description: 'Co-edit documents and structured drafts' },
  { id: 'code_exec', label: 'Code interpreter', description: 'Run Python analysis and data transforms' },
  { id: 'calendar', label: 'Google Calendar', description: 'Read upcoming meetings and attendees' },
];

export const SLASH_COMMANDS: SlashCommand[] = [
  {
    command: '/demo',
    label: 'Live agent demo',
    description: 'Watch thoughts, tool calls, and web sources stream live',
    template: '/demo',
  },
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
    id: 'live-agent-demo',
    icon: 'sparkles',
    text: 'Try the live agent demo (thoughts & tools)',
    prompt: '/demo',
  },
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

export const INITIAL_THREADS: ChatThread[] = [
  {
    id: '95b05d3f-11a5-40d0-9b34-f71187b669b8',
    title: 'Best AI Assistant Deals',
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
        trace: {
          summary: 'Thought for 2s · Ran a web search',
          totalDurationSec: 2,
          steps: [
            {
              id: 'init-t1',
              type: 'thought',
              label: 'Thought',
              durationSec: 2,
              detail:
                'The user wants a practical plan comparison for a small 5–15 person engineering and product team. I should check current seat pricing across individual Pro and shared Workspace tiers, plus API pairing options.',
            },
            {
              id: 'init-s1',
              type: 'web_search',
              label: 'Searched the web',
              query: 'best AI assistant team pricing 2026',
              sources: [
                {
                  title: 'Soodoh Pro & Team Plans',
                  url: 'https://soodoh.ai',
                  domain: 'soodoh.ai',
                },
                {
                  title: 'Comparing Small Team AI Workspace Pricing',
                  url: 'https://www.theverge.com',
                  domain: 'theverge.com',
                },
                {
                  title: 'Enterprise & Team Seat Cost Benchmarks',
                  url: 'https://techcrunch.com',
                  domain: 'techcrunch.com',
                },
                {
                  title: 'API vs. Seat-Based AI Spend for Engineering Teams',
                  url: 'https://news.ycombinator.com',
                  domain: 'news.ycombinator.com',
                },
              ],
            },
          ],
        },
        content:
          'Here is a practical breakdown for a 5–15 person team balancing daily writing, research, and code workflows:\n\n1. **Individual / Pro tiers ($14.99–$20/mo per seat)**\n   Best when individuals need fast daily reasoning, web search, document uploads, and generous usage caps without centralized admin overhead.\n\n2. **Team & Workspace plans ($24–$30/mo per seat)**\n   Add shared libraries, workspace connectors (Google Calendar, Drive, Slack, Linear), admin billing, and opt-out guarantees on training data.\n\n3. **Usage-based API pairing**\n   If your engineers also run automated CI reviews or batch extraction scripts, pairing a Pro workspace with pay-as-you-go API credits usually cuts total spend by 25–40% compared to over-provisioning enterprise seats.\n\nWould you like me to build a side-by-side seat cost sheet for your exact team size?',
        timestamp: 'Dec 10, 9:14 PM',
      },
    ],
  },
  {
    id: '32064a93-3372-49f4-83f3-1d6bd9fce82c',
    title: 'Assistant Capabilities',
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
          'Hello! I’m **Soodoh**, your AI assistant created by Soodoh AI. Here’s how I can help you:\n\n' +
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
    description: 'Inspect pull requests, issues, and repository files directly inside your chats.',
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

export const DEMO_CHAT_PROMPT =
  'Run a full research & schedule briefing for tomorrow’s Q1 launch review.';

export const FULL_DEMO_REPLY =
  'Here is your **Q1 Launch Review** briefing grounded in the web and your connected calendar:\n\n' +
  '### Upcoming Session\n' +
  '- **Q1 Launch Readiness Sync** · Tomorrow, 10:00 AM – 10:45 AM (`4 attendees`)\n' +
  '- **Design & Motion QA** · Tomorrow, 2:30 PM – 3:00 PM (`2 attendees`)\n\n' +
  '### Key Market & Product Takeaways\n' +
  '- **Agentic transparency builds trust**: Products that expose concise, collapsible reasoning and source trails see higher user confidence on multi-step tasks.\n' +
  '- **Latency beats verbosity**: Teams increasingly split quick conversational turns (**Fast**) from deeper multi-tool synthesis (**Magistral**).\n' +
  '- **Mobile ergonomics matter**: Single-hand drawers, compact source cards, and zero-jitter streaming keep longer traces effortless to scan on phones and tablets.\n\n' +
  '### Recommended Talking Points\n' +
  '- Confirm rollout checklist for the updated chat trace and source cards.\n' +
  '- Lock final timing targets for live streaming and reduced-motion fallbacks.\n' +
  '- Review next week’s connector priorities (**Google Calendar**, **GitHub**, **Linear**).\n\n' +
  'Type `/demo` anytime or click any step above to inspect the full thoughts, tool discovery, and sources.';

export function isDemoPrompt(prompt: string): boolean {
  const clean = prompt.trim().toLowerCase();
  return clean === '/demo' || clean === 'demo' || clean.startsWith('/demo ');
}

export function buildFullDemoTrace(idPrefix = 'demo'): AssistantTraceData {
  return {
    summary: 'Ran a web search · Used 3 tools',
    totalDurationSec: 5,
    steps: [
      {
        id: `${idPrefix}-thought-1`,
        type: 'thought',
        label: 'Thought',
        durationSec: 3,
        detail:
          'This request combines two contexts: external benchmarks on agentic chat UX and the user’s upcoming Q1 launch meetings. I will discover available workspace tools first, pull tomorrow’s calendar events, and run a targeted web search before synthesizing a crisp brief.',
      },
      {
        id: `${idPrefix}-discover-1`,
        type: 'tool_discovery',
        label: 'Found relevant tools',
        detail: 'web_search · google_calendar · workspace_notes',
      },
      {
        id: `${idPrefix}-search-1`,
        type: 'web_search',
        label: 'Searched the web',
        query: 'agentic AI chat UX tool calling trace benchmarks 2026',
        sources: [
          {
            title: 'Designing Transparent Agentic Interfaces',
            url: 'https://soodoh.ai/news',
            domain: 'soodoh.ai',
          },
          {
            title: 'Progressive Disclosure for Multi-Step AI Reasoning',
            url: 'https://www.nngroup.com',
            domain: 'nngroup.com',
          },
          {
            title: 'Web Search Citations & User Trust Study',
            url: 'https://arxiv.org',
            domain: 'arxiv.org',
          },
          {
            title: 'Streaming Latency Patterns on Mobile Web Apps',
            url: 'https://web.dev',
            domain: 'web.dev',
          },
          {
            title: 'Compact Data Cards for Touch Viewports',
            url: 'https://smashingmagazine.com',
            domain: 'smashingmagazine.com',
          },
        ],
      },
      {
        id: `${idPrefix}-cal-1`,
        type: 'tool_call',
        toolName: 'Google Calendar',
        label: 'Checked Google Calendar',
        query: 'Events for tomorrow',
        results: [
          {
            label: 'Q1 Launch Readiness Sync',
            meta: 'Room B · 4 attendees',
            value: '10:00 – 10:45 AM',
          },
          {
            label: 'Design & Motion QA',
            meta: 'Google Meet · 2 attendees',
            value: '2:30 – 3:00 PM',
          },
          {
            label: 'Weekly Connector Triage',
            meta: 'Optional · 3 attendees',
            value: '4:00 – 4:30 PM',
          },
        ],
      },
      {
        id: `${idPrefix}-thought-2`,
        type: 'thought',
        label: 'Thought',
        durationSec: 2,
        detail:
          'Synthesizing the calendar blocks with the 5 retrieved UX sources into three concise sections: upcoming sessions, key takeaways, and recommended talking points.',
      },
    ],
  };
}

export function buildTraceForPrompt(
  prompt: string,
  model: ModelId,
  toolsUsed: string[] = [],
  idPrefix = `tr-${Date.now()}`
): AssistantTraceData {
  if (isDemoPrompt(prompt)) {
    return buildFullDemoTrace(idPrefix);
  }

  const lower = prompt.toLowerCase();
  const modelName = MODEL_OPTIONS.find((m) => m.id === model)?.label ?? 'Fast';
  const querySnippet = prompt.replace(/\s+/g, ' ').trim().slice(0, 56);

  const wantsCalendar =
    toolsUsed.includes('calendar') || lower.includes('meeting') || lower.includes('schedule');
  const wantsWeb =
    toolsUsed.includes('web') ||
    lower.includes('ai industry') ||
    lower.includes('research') ||
    lower.includes('compare') ||
    lower.includes('latest') ||
    lower.includes('search') ||
    lower.includes('best');

  const steps: TraceStep[] = [
    {
      id: `${idPrefix}-t1`,
      type: 'thought',
      label: 'Thought',
      durationSec: model === 'reasoning' ? 4 : 2,
      detail: `Understanding the goal in ${modelName} mode: "${querySnippet}". Organizing a direct, structured answer with minimal fluff.`,
    },
  ];

  if (wantsCalendar || wantsWeb) {
    steps.push({
      id: `${idPrefix}-d1`,
      type: 'tool_discovery',
      label: 'Found relevant tools',
      detail: [wantsWeb ? 'web_search' : null, wantsCalendar ? 'google_calendar' : null]
        .filter(Boolean)
        .join(' · '),
    });
  }

  if (wantsWeb) {
    steps.push({
      id: `${idPrefix}-s1`,
      type: 'web_search',
      label: 'Searched the web',
      query: querySnippet,
      sources: [
        {
          title: 'Current AI Workspace & Agent Overview',
          url: 'https://soodoh.ai',
          domain: 'soodoh.ai',
        },
        {
          title: 'Industry Benchmarks & Practical Guides',
          url: 'https://techcrunch.com',
          domain: 'techcrunch.com',
        },
        {
          title: 'Product Design & Engineering Notes',
          url: 'https://web.dev',
          domain: 'web.dev',
        },
      ],
    });
  }

  if (wantsCalendar) {
    steps.push({
      id: `${idPrefix}-c1`,
      type: 'tool_call',
      toolName: 'Google Calendar',
      label: 'Checked Google Calendar',
      query: 'Upcoming meetings',
      results: [
        {
          label: 'Product & Engineering Sync',
          meta: 'Tomorrow · 5 attendees',
          value: '10:00 – 10:45 AM',
        },
      ],
    });
  }

  const toolCount = (wantsWeb ? 1 : 0) + (wantsCalendar ? 1 : 0);
  const summary = wantsWeb
    ? toolCount > 1
      ? `Ran a web search · Used ${toolCount} tools`
      : 'Ran a web search'
    : wantsCalendar
      ? 'Used Google Calendar'
      : `Thought for ${model === 'reasoning' ? 4 : 2}s`;

  return {
    summary,
    totalDurationSec: model === 'reasoning' ? 4 : 2,
    steps,
  };
}

export function createThreadWithMessage(
  prompt: string,
  model: ModelId,
  toolsUsed: string[] = [],
  now = Date.now(),
  projectId?: string,
  options: { streaming?: boolean } = {}
): ChatThread {
  const demo = isDemoPrompt(prompt);
  const displayPrompt = demo ? DEMO_CHAT_PROMPT : prompt.trim();
  const id = `chat-${now}-${Math.random().toString(36).slice(2, 7)}`;
  const timestamp = formatShortTime(now);
  const userMessage: ChatMessage = {
    id: `u-${now}`,
    role: 'user',
    content: displayPrompt,
    timestamp,
  };
  const assistantMessage: ChatMessage = {
    id: `a-${now + 1}`,
    role: 'assistant',
    content: demo ? FULL_DEMO_REPLY : generateLocalAssistantReply(prompt, model, toolsUsed),
    timestamp,
    model,
    toolsUsed: demo ? ['web', 'calendar'] : toolsUsed.length > 0 ? toolsUsed : undefined,
    trace: buildTraceForPrompt(prompt, model, toolsUsed, `t-${now}`),
    ...(options.streaming ? { isStreaming: true } : {}),
  };
  return {
    id,
    title: demo ? 'Agentic Research & Briefing Demo' : deriveThreadTitle(displayPrompt),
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
  now = Date.now(),
  options: { streaming?: boolean } = {}
): ChatThread {
  const demo = isDemoPrompt(prompt);
  const displayPrompt = demo ? DEMO_CHAT_PROMPT : prompt.trim();
  const timestamp = formatShortTime(now);
  const userMessage: ChatMessage = {
    id: `u-${now}`,
    role: 'user',
    content: displayPrompt,
    timestamp,
  };
  const assistantMessage: ChatMessage = {
    id: `a-${now + 1}`,
    role: 'assistant',
    content: demo ? FULL_DEMO_REPLY : generateLocalAssistantReply(prompt, model, toolsUsed),
    timestamp,
    model,
    toolsUsed: demo ? ['web', 'calendar'] : toolsUsed.length > 0 ? toolsUsed : undefined,
    trace: buildTraceForPrompt(prompt, model, toolsUsed, `t-${now}`),
    ...(options.streaming ? { isStreaming: true } : {}),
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
  options: { query?: string; pinnedOnly?: boolean } = {}
): ChatThread[] {
  const q = (options.query ?? '').trim().toLowerCase();
  return threads
    .filter((t) => {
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
      '  1. Share current progress on the composer and dropdown menu polish.\n' +
      '  2. Align on priority connectors for the next sprint.\n\n' +
      'Want me to turn this into a 3-bullet agenda you can paste directly into the calendar invite?'
    );
  }

  if (lower.includes('ai industry') || lower.includes('state of the ai')) {
    return (
      'Here is a concise snapshot of the current AI landscape:\n\n' +
      '- **Agentic workflows are the primary battleground**: Teams are moving beyond single-turn chat toward workspace agents that read calendars, query repositories, and run scheduled automations.\n' +
      '- **Reasoning vs. latency specialization**: Workspaces now route routine drafting to low-latency models (**Fast**) while reserving multi-step reasoning models (**Magistral**) for architecture, analytics, and complex code.\n' +
      '- **Enterprise governance & sovereignty**: Organizations prioritize predictable data boundaries, regional hosting, and granular connector permissions.\n\n' +
      'Let me know if you want to drill into open-weight models, enterprise adoption metrics, or developer tooling.'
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

export interface ComposerExpansionInput {
  value: string;
  measuredTextWidth: number;
  availableSingleLineWidth: number;
  currentlyExpanded: boolean;
}

/**
 * Determines whether the Work composer should transition from a compact
 * single-row pill into the expanded layout (full-width top textarea with
 * action buttons anchored along the bottom row). Uses hysteresis so typing
 * or deleting near the boundary never oscillates.
 */
export function shouldExpandComposer({
  value,
  measuredTextWidth,
  availableSingleLineWidth,
  currentlyExpanded,
}: ComposerExpansionInput): boolean {
  if (value.length === 0) return false;
  if (value.includes('\n')) return true;
  if (availableSingleLineWidth <= 0) return currentlyExpanded;

  const safeSlot = Math.max(60, availableSingleLineWidth);
  if (currentlyExpanded) {
    return measuredTextWidth >= safeSlot - 24;
  }
  return measuredTextWidth >= safeSlot - 8;
}

export function getInitials(firstName: string, lastName: string): string {
  const f = firstName.trim()[0] ?? '';
  const l = lastName.trim()[0] ?? '';
  return (f + l).toUpperCase() || 'SU';
}
