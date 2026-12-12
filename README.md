# Soodoh UI

Sovereign, tactile UI component suite and design system for AI reasoning workspaces, research interfaces, and agent environments built with React 19 / 18 and TypeScript.

Soodoh UI is engineered around a calibrated 5-token monochrome foundation, high-contrast typography, tactile physics-inspired micro-interactions, pure CSS custom properties, and specialized components for agentic workflows.

Lightweight and sovereign: Pure React, zero heavy abstraction layers (no Radix, no Tailwind, no shadcn, no Emotion). Only clean components, pure CSS, and essential icons.

---

## Features

- Built for React 19 and 18: Idiomatic React components with strict TypeScript types, zero synthetic event overhead, and standard props interfaces.
- Sovereign 5-Token Monochrome Foundation: Strict neutral palette spanning White (#fcfcfc), Alabaster Grey (#eaeaea), Dust Grey (#d4d4d4), Dim Grey (#737373), and Onyx (#0a0a0a).
- Soodoh Deliberation Architecture: Bare-canvas reasoning timelines, auto-expanding active steps, auto-collapsing completed steps, and continuous connector rails.
- AI Agent and Research Suite: Auto-growing prompt composer with slash commands, interactive multi-choice decision prompts, elevated shell action approval cards, citation source pills with favicon resolution, and 9-layer cognitive memory cards.
- Integrated Syntax and Terminal: Code blocks with zero-dependency syntax highlighting and terminal components with bash syntax tokens.
- Tactile and Accessible: Physics-based active press feedback (scale 0.97 on action buttons), GPU-accelerated CSS Grid height animations (0fr to 1fr), keyboard navigation, focus indicators, and full ARIA support.

---

## Installation

```sh
npm install soodoh-ui
```

### Peer Dependencies

Ensure your project has React 18 or 19 installed:

```sh
npm install react react-dom
```

---

## Quickstart

Import the stylesheet once at your application root (for example `main.tsx`, `App.tsx`, `index.tsx`, or `layout.tsx`):

```tsx
import "soodoh-ui/styles.css";
```

Then import and use components directly:

```tsx
import React, { useState } from "react";
import {
    Composer,
    ChainOfThought,
    ChainOfThoughtStep,
    ActionApproval,
    Sources,
    TerminalBlock,
    Button,
    Badge,
    IconTerminal,
    IconSearch,
} from "soodoh-ui";

export function AgentWorkspace() {
    const [prompt, setPrompt] = useState("");
    const [loading, setLoading] = useState(false);

    return (
        <div style={{ maxWidth: 840, margin: "0 auto", padding: 24 }}>
            {/* Prompt Composer with slash commands and model selector */}
            <Composer
                value={prompt}
                onChange={setPrompt}
                loading={loading}
                placeholder="Ask anything or type '/' for commands..."
                onSubmit={() => {
                    setLoading(true);
                    setTimeout(() => setLoading(false), 2000);
                }}
            />

            {/* Bare-Canvas Reasoning and Deliberation Timeline */}
            <ChainOfThought bare>
                <ChainOfThoughtStep
                    title="Synthesizing arXiv literature on reasoning models"
                    subtitle="14 papers indexed"
                    status="done"
                >
                    Extracted relevant papers on latent-space planning and reflection loops.
                </ChainOfThoughtStep>

                <ChainOfThoughtStep
                    icon={<IconSearch size={13} />}
                    title='Searched the web for "arXiv reasoning models 2026"'
                    subtitle="2 sources reviewed"
                    status="done"
                >
                    <Sources
                        sources={[
                            { url: "https://arxiv.org", domain: "arxiv.org", title: "Latent Space Reflection in Modern LLMs" },
                            { url: "https://huggingface.co", domain: "huggingface.co", title: "Tree Search Optimization Weights" },
                        ]}
                    />
                </ChainOfThoughtStep>

                <ChainOfThoughtStep
                    icon={<IconTerminal size={13} />}
                    title="Executed bash: npm run check"
                    subtitle="exit code 0"
                    status="done"
                >
                    <TerminalBlock
                        command="npm run check"
                        output={"npm run check\ntsc --noEmit (0 errors)\nbuilt in 420ms"}
                    />
                </ChainOfThoughtStep>
            </ChainOfThought>

            {/* Human in the Loop Action Approval */}
            <ActionApproval
                question="Execute shell test command in sandboxed container?"
                description="High CPU and container memory allocation during benchmark."
                command="npm run test:coverage -- --watch=false"
                onApprove={(res) => console.log("Approved action:", res)}
                onDeny={() => console.log("Denied action")}
            />
        </div>
    );
}
```

---

## Component Catalog

### AI Reasoning and Agent Systems

- Composer: Auto-growing AI textarea with slash commands (/), model selector, file attachment trigger, token capacity meter, and stop generation controls.
- ChainOfThought: Bare-canvas or accordion reasoning container. Connects all deliberation and tool steps along a sovereign hairline vertical rail.
- ChainOfThoughtStep: Individual deliberation step with auto-expansion when active, auto-collapse on completion, custom node icons, and zero-jank GPU-accelerated CSS Grid transitions.
- ActivityTimeline: Collapsible multi-phase deliberation timeline with thought blocks and tool execution items.
- Sources, Source, and CitationChip: Citation pills with automatic favicon resolution, domain attribution, and interactive floating previews.
- TerminalBlock: Shell terminal display with syntax-highlighted commands, copy button, stdin input, and formatted stdout.
- CodeBlock: Zero-dependency syntax-styled code presentation with line numbers, one-click copy, and language tags.
- ActionApproval: Elevated command approval card with scope dropdown (Allow once, Session, Always), inline command editing, and approve / deny controls.
- InteractiveQuestions: Multi-choice decision prompts with write-in field for human-in-the-loop agent steering.
- MemoryCard and MemoryInspector: 9-layer cognitive memory cards with confidence gauges, proof counters,status dropdowns, and graph node inspector.
- MessageBubble: Streamlined chat message bubble with role attribution, inline markdown formatting, actions, and source attachments.
- ChatHeader: Top bar for agent sessions with editable session title, SoodohSparkle indicator, and action buttons.
- PromptSuggestions and PromptSuggestion: Quick-start prompt cards and pill triggers with SoodohSparkle icons.
- ModelSelector: Compact tier selector pill for switching model tiers.
- ReasoningCircles: Segmented effort selector for reasoning depth levels (off, low, medium, high, max).
- ContextCircle: Visual token context window usage gauge with percentage readout.
- ThinkingOrb: Tactile ambient AI activity indicator with smooth breathing pulse states.
- SoodohSparkle: Animated geometric vector sparkle icon for AI reasoning states.

### Base UI Primitives

- Actions and Form Controls: Button, Input, SearchBar, Dropdown, Checkbox, Toggle, Tabs, Link, CardLink, ScrollButton, CopyIcon.
- Feedback and Overlays: Spinner, Skeleton, Tooltip, Dialog, SearchDialog, TextEffect.
- Data and Layout: Table, Badge, Text, UserAvatar.
- Brand Assets: SoodohLogo, SoodohTextRaw.
- Vector Icons: Crisp 2px-stroke Lucide-based icons (IconArrowRight, IconArrowLeft, IconArrowUp, IconArrowDown, IconCheck, IconCopy, IconSearch, IconBrain, IconTerminal, IconZap, IconChevronDown, IconChevronRight, IconClock, IconCornerDownLeft, IconDownload, IconExternalLink, IconInfo, IconMessageSquare, IconPaperclip, IconPlus, IconRotateCcw, IconShield, IconSliders, IconSparkles, IconSquare, IconX).

---

## Sovereign Monochrome 5-Token Palette

Soodoh UI utilizes a calibrated 5-token neutral foundation across both Dark and Light modes:

| Token Name | Hex Code | RGB | Dark Mode Role | Light Mode Role |
| :--- | :--- | :--- | :--- | :--- |
| White | #fcfcfc | rgb(252, 252, 252) | Primary text, button backgrounds, elevated overlays | Base canvas background, cards, button text |
| Alabaster Grey | #eaeaea | rgb(234, 234, 234) | Subtle highlights, elevated cards | Hover states, elevated cards, gradient ends |
| Dust Grey | #d4d4d4 | rgb(212, 212, 212) | Secondary text, active states | Active states, hover borders, secondary badges |
| Dim Grey | #737373 | rgb(115, 115, 115) | Tertiary text, metadata, captions | Secondary text, captions, inactive icons |
| Onyx | #0a0a0a | rgb(10, 10, 10) | Base canvas background, primary button text | Primary text, brand titles, primary button backgrounds |

### CSS Variables Reference

```css
:root {
    /* 5-Token Palette */
    --soodoh-white: #fcfcfc;
    --soodoh-alabaster: #eaeaea;
    --soodoh-dust: #d4d4d4;
    --soodoh-dim: #737373;
    --soodoh-onyx: #0a0a0a;

    /* Semantic Aliases */
    --background: var(--bg-surface);
    --primary: var(--soodoh-white);
    --secondary: var(--soodoh-dust);
    --tertiary: var(--soodoh-dim);
    --border: rgba(252, 252, 252, 0.08);
    --border-hover: rgba(252, 252, 252, 0.16);

    /* Tactile Physics */
    --ease-tactile: cubic-bezier(0.16, 1, 0.3, 1);
}

/* Light Mode */
[data-theme="light"] {
    --background: #fcfcfc;
    --primary: #0a0a0a;
    --secondary: #737373;
    --border: rgba(10, 10, 10, 0.08);
    --border-hover: rgba(10, 10, 10, 0.16);
}
```

---

## Development

```sh
# Install dependencies
npm install

# Start interactive showcase development server
npm run dev

# Run TypeScript type check
npm run check

# Package library for production
npm run package

# Build showcase app demo
npm run build
```

---

## Documentation

Comprehensive component props, variants, and API examples are available in [docs/api.md](docs/api.md).
For LLM prompts and context ingestion, see [llms.txt](llms.txt).

---

## License

GPL-3.0. See [LICENSE](LICENSE).
