import React, { useState } from 'react';
import {
  PixelIcons,
  SoodohMark,
  TactileButton,
  type ThemePreference,
} from '../lib/index';
import { DemoHeader } from './DemoHeader';

interface DocsPageProps {
  onNavigate: (path: string) => void;
  theme: ThemePreference;
  onThemeChange: (next: ThemePreference) => void;
}

const INSTALL_CMD = `npm install soodoh-ui`;

const CSS_IMPORT_SNIPPET = `// Option A: Standalone compiled stylesheet (works in any React / Vite / Next.js app)
import "soodoh-ui/styles.css";

// Option B: Uncompiled tokens + Tailwind v4 source stylesheet
import "soodoh-ui/tokens.css";`;

const QUICKSTART_SNIPPET = `import React, { useState } from "react";
import "soodoh-ui/styles.css";
import {
  SoodohLogo,
  TactileButton,
  ChatComposer,
  AssistantTrace,
  DropdownMenu,
  DropdownMenuItem,
  PixelIcons,
  type ModelId,
} from "soodoh-ui";

export function MyWorkspace() {
  const [prompt, setPrompt] = useState("");
  const [model, setModel] = useState<ModelId>("fast");
  const [tools, setTools] = useState<string[]>(["web"]);

  return (
    <div className="min-h-dvh bg-[var(--bg-subtle)] text-[var(--text-default)] p-6">
      <header className="flex items-center justify-between mb-8">
        <SoodohLogo size="md" />
        <TactileButton variant="primary" size="sm">New Chat</TactileButton>
      </header>

      <main className="mx-auto max-w-[720px] space-y-6">
        <ChatComposer
          value={prompt}
          onChange={setPrompt}
          onSubmit={(text) => {
            console.log("Submitted:", text);
            setPrompt("");
          }}
          model={model}
          onModelChange={setModel}
          enabledTools={tools}
          onToggleTool={(id) =>
            setTools((prev) =>
              prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]
            )
          }
        />

        <AssistantTrace
          defaultOpen
          trace={{
            summary: "Thought for 2s · Searched 2 sources",
            steps: [
              { id: "s1", type: "thought", label: "Planned lookup", durationSec: 2, detail: "Checked workspace context." },
            ],
          }}
        />
      </main>
    </div>
  );
}`;

const THEME_SNIPPET = `// Toggle Light / Dark theme cleanly on <html>
export function applyTheme(isDark: boolean) {
  const root = document.documentElement;
  root.classList.add("theme-transitioning");
  root.classList.toggle("dark", isDark);
  root.classList.toggle("light", !isDark);
  root.style.colorScheme = isDark ? "dark" : "light";
  window.setTimeout(() => root.classList.remove("theme-transitioning"), 140);
}`;

const COMPONENT_MAP = [
  {
    group: 'Controls & Menus',
    items: [
      { name: 'TactileButton', where: 'Primary CTAs, toolbar actions, icon buttons', usage: 'variant: primary | ghost | soft | light | accent | danger | dangerSoft · size: xs | sm | md | icon | iconSm' },
      { name: 'DropdownMenu', where: 'Popovers, context menus, account menus, slash palettes', usage: 'Compose with DropdownMenuItem, DropdownMenuLabel, DropdownMenuDivider, DropdownMenuSubHeader, DropdownMenuLink' },
    ],
  },
  {
    group: 'Chat, Agent & Voice',
    items: [
      { name: 'ChatComposer', where: 'Main prompt input on landing, chat, and project views', usage: 'Supports slash commands (/), model switcher, tool toggles, attachments, voice dictation, and FullVoiceMode trigger' },
      { name: 'AssistantTrace', where: 'Above assistant replies during or after reasoning', usage: 'Pass trace + isStreaming; auto-expands during generation and collapses smoothly on completion' },
      { name: 'VoiceBlobCanvas', where: 'Inline voice companion indicator or landing showcase', usage: 'Pass phase (idle | listening | thinking | speaking), levelRef, and DEFAULT_VOICE_TUNER' },
      { name: 'FullVoiceMode', where: 'Full-screen interactive voice conversation overlay', usage: 'Pass onExit and optional onCommitExchange(prompt, reply) to append spoken turns into chat history' },
    ],
  },
  {
    group: 'Workspace Shell & Views',
    items: [
      { name: 'Sidebar & MainCanvas', where: 'Full AI workspace layout shell', usage: 'Resizable sidebar, mobile drawer, thread list, pinning, search modal, back navigation history stack' },
      { name: 'MobileShell', where: 'Responsive phone layouts (< md)', usage: 'MobileTopBar, MobileProjectsHub, MobileContextHub, MobileMoreHub' },
      { name: 'ProjectView', where: 'Dedicated project screen with files & project-scoped threads', usage: 'Includes inline rename, description edit, file uploads, and scoped ChatComposer' },
      { name: 'SecondaryViews', where: 'Apps, Extensions, Scheduled, Agents, Instructions', usage: 'Pass view name plus apps/tasks/instructions state handlers' },
      { name: 'Context Subviews', where: 'Knowledge, Skills, Connectors, Libraries', usage: 'SkillsView, KnowledgeView, ConnectorsView, LibrariesView' },
      { name: 'Dialogs & Menus', where: 'Account & Settings flows', usage: 'AccountMenu, SettingsDialog, SearchModal, AccountSettingsModal' },
    ],
  },
  {
    group: 'Brand & Icons',
    items: [
      { name: 'SoodohLogo & SoodohMark', where: 'Navbar, sidebar brand tile, hero marks', usage: 'Never replace with generic sparkle icons; use #fa500f brand tile or mark' },
      { name: 'PixelIcons', where: 'All UI icons across buttons, menus, tabs, and rows', usage: 'Import via PixelIcons.<Name> (pixelarticons/react) + bespoke Ghost glyph' },
    ],
  },
];

const AGENT_PROMPT = `# soodoh-ui — Agentic Frontend Workflow

Install and configure:
- Run: npm install soodoh-ui
- Import stylesheet once at app root: import "soodoh-ui/styles.css"; (or "soodoh-ui/tokens.css" for Tailwind v4 projects).
- Peer deps: react >= 18, react-dom >= 18.

Strict Design & Theme Rules:
1. ALWAYS use semantic CSS variables for every surface, border, and text color:
   --bg-sidebar, --bg-subtle, --bg-default, --bg-card, --bg-menu, --bg-input,
   --bg-input-soft, --bg-user-bubble, --border-default, --border-darker,
   --text-default, --text-subtle, --text-muted, --text-hint, --brand-500 (#fa500f).
2. NEVER hardcode bg-white, bg-black, text-black, or neutral-* on cards, inputs, or menus.
3. Toggle Light/Dark mode by setting class="dark" or class="light" and style.colorScheme on <html>.
   Add class "theme-transitioning" briefly (140ms) for smooth synchronized color/border transitions.
4. Use ONLY soodoh-ui components & PixelIcons:
   - Actions -> TactileButton (not ad-hoc <button> styles)
   - Menus -> DropdownMenu + DropdownMenuItem / Label / Divider / SubHeader
   - Prompt input -> ChatComposer
   - Agent reasoning -> AssistantTrace
   - Voice -> VoiceBlobCanvas + FullVoiceMode
   - Brand -> SoodohLogo / SoodohMark (never generic AI sparkle icons)
5. Responsive rule: zero horizontal overflow from 375px phone through 1440px+ desktop.
6. Respect prefers-reduced-motion; wrap root app in <MotionConfig reducedMotion="user">.`;

function CopyBlock({
  title,
  code,
  copied,
  onCopy,
}: {
  title: string;
  code: string;
  copied: boolean;
  onCopy: (text: string, label: string) => void;
}) {
  return (
    <div className="overflow-hidden rounded-2xl border border-[var(--border-default)] bg-[var(--bg-card)]">
      <div className="flex items-center justify-between gap-2 border-b border-[var(--border-default)] bg-[var(--bg-sidebar)] px-4 py-2.5">
        <span className="font-mono text-[11.5px] font-medium text-[var(--text-subtle)]">
          {title}
        </span>
        <TactileButton variant="soft" size="xs" onClick={() => onCopy(code, title)}>
          {copied ? (
            <>
              <PixelIcons.Check className="size-3.5 text-[#1ea85f]" />
              <span>Copied</span>
            </>
          ) : (
            <>
              <PixelIcons.Copy className="size-3.5" />
              <span>Copy</span>
            </>
          )}
        </TactileButton>
      </div>
      <pre className="overflow-x-auto p-4 font-mono text-[12px] leading-relaxed text-[var(--text-subtle)] soodoh-scrollbar">
        <code>{code}</code>
      </pre>
    </div>
  );
}

export function DocsPage({ onNavigate, theme, onThemeChange }: DocsPageProps) {
  const [copiedKey, setCopiedKey] = useState<string | null>(null);

  const handleCopy = async (text: string, label: string) => {
    try {
      await navigator.clipboard.writeText(text);
    } catch {
      /* noop */
    }
    setCopiedKey(label);
    window.setTimeout(() => setCopiedKey((c) => (c === label ? null : c)), 1600);
  };

  return (
    <div className="min-h-dvh w-full bg-[var(--bg-subtle)] text-[var(--text-default)]">
      <DemoHeader
        currentRoute="docs"
        onNavigate={onNavigate}
        theme={theme}
        onToggleTheme={() => onThemeChange(theme === 'dark' ? 'light' : 'dark')}
      />

      <main className="mx-auto flex w-full max-w-[1000px] flex-col gap-10 px-4 py-10 sm:px-6 sm:py-14">
        {/* Header */}
        <section className="flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
          <div>
            <div className="font-mono text-[11px] uppercase tracking-[0.06em] text-[#fa500f]">
              soodoh-ui · Documentation
            </div>
            <h1 className="mt-1 text-[30px] leading-tight sm:text-[38px] font-medium tracking-[-0.025em]">
              Docs &amp; Agentic Workflow
            </h1>
            <p className="mt-2 max-w-[62ch] text-[14.5px] leading-relaxed text-[var(--text-muted)]">
              Install the React UI library from npm, wire Light/Dark themes cleanly, learn where to
              use each component, and copy the full agent instruction prompt for AI coding tools.
            </p>
          </div>
          <div className="flex flex-wrap gap-2">
            <TactileButton variant="primary" size="sm" onClick={() => onNavigate('/components')}>
              Browse Components
            </TactileButton>
            <TactileButton variant="soft" size="sm" onClick={() => onNavigate('/design')}>
              Design Tokens
            </TactileButton>
          </div>
        </section>

        {/* 1. Installation */}
        <section className="space-y-4">
          <h2 className="text-[20px] font-medium tracking-[-0.015em]">1. Install from npm</h2>
          <CopyBlock
            title="terminal"
            code={INSTALL_CMD}
            copied={copiedKey === 'terminal'}
            onCopy={handleCopy}
          />
          <CopyBlock
            title="src/main.tsx — stylesheet import"
            code={CSS_IMPORT_SNIPPET}
            copied={copiedKey === 'src/main.tsx — stylesheet import'}
            onCopy={handleCopy}
          />
        </section>

        {/* 2. Quickstart */}
        <section className="space-y-4">
          <h2 className="text-[20px] font-medium tracking-[-0.015em]">2. Quickstart</h2>
          <CopyBlock
            title="MyWorkspace.tsx"
            code={QUICKSTART_SNIPPET}
            copied={copiedKey === 'MyWorkspace.tsx'}
            onCopy={handleCopy}
          />
        </section>

        {/* 3. Theme Switching */}
        <section className="space-y-4">
          <div>
            <h2 className="text-[20px] font-medium tracking-[-0.015em]">3. Smooth Light &amp; Dark Theme</h2>
            <p className="mt-1 text-[13.5px] text-[var(--text-muted)]">
              Every component reads semantic CSS variables so toggling <code className="font-mono">.dark</code> on{' '}
              <code className="font-mono">&lt;html&gt;</code> updates every surface, border, and menu smoothly.
            </p>
          </div>
          <CopyBlock
            title="theme.ts"
            code={THEME_SNIPPET}
            copied={copiedKey === 'theme.ts'}
            onCopy={handleCopy}
          />
        </section>

        {/* 4. Component Usage Guide */}
        <section className="space-y-4">
          <div>
            <h2 className="text-[20px] font-medium tracking-[-0.015em]">4. Where &amp; How to Use Every Component</h2>
            <p className="mt-1 text-[13.5px] text-[var(--text-muted)]">
              Complete reference covering every export from <code className="font-mono">soodoh-ui</code>.
            </p>
          </div>
          <div className="space-y-4">
            {COMPONENT_MAP.map((group) => (
              <div
                key={group.group}
                className="overflow-hidden rounded-2xl border border-[var(--border-default)] bg-[var(--bg-card)]"
              >
                <div className="border-b border-[var(--border-default)] bg-[var(--bg-sidebar)] px-5 py-3 font-mono text-[11.5px] font-medium uppercase tracking-[0.06em] text-[var(--text-subtle)]">
                  {group.group}
                </div>
                <div className="divide-y divide-[var(--border-default)]">
                  {group.items.map((item) => (
                    <div key={item.name} className="grid grid-cols-1 gap-1.5 px-5 py-3.5 md:grid-cols-12 md:gap-4">
                      <div className="font-mono text-[13px] font-medium text-[var(--text-default)] md:col-span-3">
                        {item.name}
                      </div>
                      <div className="text-[13px] text-[var(--text-subtle)] md:col-span-4">
                        {item.where}
                      </div>
                      <div className="text-[12.5px] text-[var(--text-muted)] md:col-span-5">
                        {item.usage}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* 5. Agentic Workflow Prompt */}
        <section className="space-y-4">
          <div className="flex flex-wrap items-end justify-between gap-3">
            <div>
              <h2 className="text-[20px] font-medium tracking-[-0.015em]">
                5. Full Agentic Workflow Prompt
              </h2>
              <p className="mt-1 text-[13.5px] text-[var(--text-muted)]">
                Give this prompt to any AI coding agent so it uses <code className="font-mono">soodoh-ui</code>{' '}
                components, semantic tokens, icons, and dark mode accurately on the first try.
              </p>
            </div>
            <TactileButton
              variant="accent"
              size="sm"
              onClick={() => handleCopy(AGENT_PROMPT, 'agent-workflow.md')}
            >
              <SoodohMark className="w-[12px] h-[15px] text-white" />
              <span>{copiedKey === 'agent-workflow.md' ? 'Copied Prompt' : 'Copy Agent Prompt'}</span>
            </TactileButton>
          </div>
          <CopyBlock
            title="agent-workflow.md"
            code={AGENT_PROMPT}
            copied={copiedKey === 'agent-workflow.md'}
            onCopy={handleCopy}
          />
        </section>
      </main>
    </div>
  );
}
