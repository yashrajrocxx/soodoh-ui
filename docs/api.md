# Soodoh UI API Reference

Sovereign, tactile UI design system and component suite built exclusively with **React (18 / 19)** and **TypeScript** for AI agent reasoning workspaces, literature research interfaces, and cognitive environments.

---

## Table of Contents

- [Package Exports](#package-exports)
- [Design Tokens and Theme Customization](#design-tokens-and-theme-customization)
- [Agent and Chat Workspace](#agent-and-chat-workspace)
  - [Composer](#composer)
  - [ChainOfThought and ChainOfThoughtStep](#chainofthought-and-chainofthoughtstep)
  - [ActionApproval](#actionapproval)
  - [InteractiveQuestions](#interactivequestions)
  - [CitationChip and Sources](#citationchip-and-sources)
  - [MemoryCard and MemoryInspector](#memorycard-and-memoryinspector)
  - [ThinkingOrb and SoodohSparkle](#thinkingorb-and-soodohsparkle)
  - [ReasoningCircles](#reasoningcircles)
  - [ContextCircle](#contextcircle)
  - [TerminalBlock](#terminalblock)
  - [CodeBlock](#codeblock)
  - [MessageBubble](#messagebubble)
  - [ActivityTimeline](#activitytimeline)
- [Core UI Primitives](#core-ui-primitives)
  - [Button](#button)
  - [Tooltip](#tooltip)
  - [Dropdown](#dropdown)
  - [Tabs](#tabs)
  - [Input and SearchBar](#input-and-searchbar)
  - [Checkbox and Toggle](#checkbox-and-toggle)
  - [Dialog and SearchDialog](#dialog-and-searchdialog)
  - [Table](#table)
  - [UserAvatar](#useravatar)
  - [SoodohLogo](#soodohlogo)
  - [Icons](#icons)

---

## Package Exports

Install from npm:
```bash
npm install soodoh-ui
```

Import global tokens and styling once in your application entrypoint:
```tsx
import "soodoh-ui/styles.css";
```

Import components and built-in icons directly from `soodoh-ui`:
```tsx
import { 
    Button, 
    Composer, 
    ChainOfThought,
    ChainOfThoughtStep,
    Tooltip, 
    ThinkingOrb, 
    SoodohSparkle,
    ActionApproval,
    IconTerminal,
    IconSearch,
    IconCheck,
    IconArrowRight 
} from "soodoh-ui";
```

---

## Design Tokens and Theme Customization

Soodoh UI is styled entirely using pure CSS custom properties (`styles.css` / `components.css`) built on a calibrated 5-token monochrome palette. Zero Tailwind and zero CSS-in-JS dependencies.

```css
:root {
    --soodoh-white: #fcfcfc;
    --soodoh-alabaster: #eaeaea;
    --soodoh-dust: #d4d4d4;
    --soodoh-dim: #737373;
    --soodoh-onyx: #0a0a0a;

    --background: #0a0a0a;
    --primary: #fcfcfc;
    --secondary: #d4d4d4;
    --tertiary: #737373;
    --border: rgba(252, 252, 252, 0.08);
    --soodoh-accent: #fcfcfc;
    --ease-tactile: cubic-bezier(0.16, 1, 0.3, 1);
}
```

---

## Agent and Chat Workspace

### Composer
Auto-expanding AI chat textarea with token indicator, model selection badge, file attachment, slash command menu, and stop generation button.

```tsx
import { useState } from "react";
import { Composer } from "soodoh-ui";

export function PromptBar() {
    const [prompt, setPrompt] = useState("");
    const [loading, setLoading] = useState(false);

    return (
        <Composer
            value={prompt}
            onChange={setPrompt}
            loading={loading}
            modelName="Soodoh Reasoning v2"
            maxTokens={32000}
            placeholder="Message agent or type '/' for commands..."
            slashCommands={[
                { id: "search", label: "/search", desc: "Search knowledge graph", icon: "search" },
                { id: "shell", label: "/bash", desc: "Run shell command", icon: "terminal" }
            ]}
            onSubmit={(text) => handleSend(text)}
            onStop={() => abortController.abort()}
            onModelClick={() => setOpenModelSelector(true)}
            onAttach={() => triggerUpload()}
        />
    );
}
```

### ChainOfThought and ChainOfThoughtStep
Bare-canvas or accordion deliberation timeline with automatic active step expansion and automatic collapse on completion.

```tsx
import { ChainOfThought, ChainOfThoughtStep, IconSearch, Sources } from "soodoh-ui";

<ChainOfThought bare>
    <ChainOfThoughtStep
        icon={<IconSearch size={13} />}
        title='Searched the web for "Soodoh architecture"'
        subtitle="2 sources reviewed"
        status="done"
    >
        <Sources
            sources={[
                { url: "https://arxiv.org", domain: "arxiv.org", title: "Reasoning Architectures" }
            ]}
        />
    </ChainOfThoughtStep>
</ChainOfThought>
```

### ActionApproval
Tool authorization card with command syntax highlighting, risk tier explanation, execution scope dropdown ("Allow once", "Allow for session", "Always allow"), and inline editing.

```tsx
import { ActionApproval } from "soodoh-ui";

<ActionApproval
    action={{
        id: "act-1",
        tool: "shell",
        command: "npm run test:coverage -- --watch=false",
        question: "Execute shell command in sandbox?",
        description: "High resource consumption in container."
    }}
    loading={isApproving}
    onApprove={(res) => runCommand(res.modifiedCommand, res.scope)}
    onDeny={() => denyCommand()}
/>
```

### InteractiveQuestions
Human-in-the-loop decision interface supporting single choice, multi-select, and custom write-in responses.

```tsx
import { InteractiveQuestions } from "soodoh-ui";

<InteractiveQuestions
    data={{
        id: "q-1",
        question: "Select database deployment strategy:",
        description: "Zero-downtime blue/green schema migration recommended.",
        options: [
            "Blue/Green Schema Swap (Recommended)",
            "In-place Migration with Table Lock",
            "Dual-Write Replication"
        ]
    }}
    onSubmit={(res) => handleAnswer(res.selectedOptions, res.customResponse)}
    onSkip={() => handleSkip()}
/>
```

### CitationChip and Sources
Interactive citation chips with automatic Google Favicon resolution, domain badge, and smooth discrete top-layer floating popover card.

```tsx
import { CitationChip, Sources } from "soodoh-ui";

<CitationChip
    href="https://react.dev"
    label="react.dev"
    title="React Documentation"
    snippet="The library for web and native user interfaces."
    index={1}
/>

<Sources
    sources={[
        {
            url: "https://vite.dev",
            domain: "vite.dev",
            title: "Vite | Next Generation Frontend Tooling"
        }
    ]}
/>
```

### MemoryCard and MemoryInspector
Cognitive memory extraction card displaying learned entity attributes, status dropdown (Active, Staged, Archived), confidence percentage, proof count, and copy button.

```tsx
import { MemoryCard } from "soodoh-ui";

<MemoryCard
    memory={{
        id: "mem-1",
        entity: "User Preferences",
        attribute: "preferred_editor",
        value: "Neovim with Lua config",
        layer: "Semantic",
        confidence: 0.98,
        status: "active",
        evidenceCount: 4,
        decay: "3h ago"
    }}
    allowStatusChange
    onStatusChange={(status) => updateStatus(status)}
/>
```

### ThinkingOrb and SoodohSparkle
Fluid, breathing AI deliberation indicators featuring ambient aura glow and geometric vector animation.

```tsx
import { ThinkingOrb, SoodohSparkle } from "soodoh-ui";

<ThinkingOrb thinking={isReasoning} label="Synthesizing literature..." />
<SoodohSparkle size={16} animated={isReasoning} />
```

### ReasoningCircles
Segmented tactile effort selector for reasoning models.

```tsx
import { ReasoningCircles } from "soodoh-ui";

<ReasoningCircles level={reasoningLevel} onChange={setReasoningLevel} />
// levels: "off" | "low" | "medium" | "high" | "max"
```

### ContextCircle
Radial SVG context window budget ring with token calculation and context compaction button.

```tsx
import { ContextCircle } from "soodoh-ui";

<ContextCircle
    percentage={68}
    estimatedTokens={11140}
    maxTokens={16384}
    onCompact={() => triggerCompaction()}
/>
```

### TerminalBlock
Interactive streaming terminal block with exit status badge, live indicator dot, execution timer, copy, and abort button.

```tsx
import { TerminalBlock } from "soodoh-ui";

<TerminalBlock
    command="cargo build --release"
    output="Compiling soodoh-core v0.2.2\nFinished release target(s)"
    isRunning={false}
    exitCode={0}
    durationMs={2410}
/>
```

### CodeBlock
Zero-dependency syntax-highlighted code viewer with copy button and optional line numbers.

```tsx
import { CodeBlock } from "soodoh-ui";

<CodeBlock
    filename="index.ts"
    language="tsx"
    code="export const version = '0.2.2';"
/>
```

### MessageBubble
Chat message container with markdown formatting, activity timeline attachment, and action buttons.

```tsx
import { MessageBubble } from "soodoh-ui";

<MessageBubble
    message={{
        id: "msg-1",
        role: "assistant",
        content: "All verification checks passed."
    }}
/>
```

### ActivityTimeline
Collapsible activity log for grouping thought steps and tool invocations.

```tsx
import { ActivityTimeline } from "soodoh-ui";

<ActivityTimeline
    activity={{
        durationSeconds: 4,
        steps: [
            { id: "s1", type: "thought", title: "Analyzing dependencies", status: "done" }
        ]
    }}
/>
```

---

## Core UI Primitives

### Button
```tsx
import { Button, IconX } from "soodoh-ui";

<Button primary onClick={save}>Save</Button>
<Button transparent onClick={cancel}>Cancel</Button>
<Button circle transparent onClick={close}><IconX /></Button>
<Button card onClick={select}>Card Button</Button>
```

### Tooltip
Anchor-based floating tooltip with smooth entrance/exit animations, collision auto-flip, and mobile touch support.

```tsx
import { Tooltip, Button } from "soodoh-ui";

<Tooltip content="Clean, sovereign tooltip">
    <Button>Hover or tap me</Button>
</Tooltip>
```

### Dropdown
```tsx
import { Dropdown } from "soodoh-ui";

<Dropdown
    value={selected}
    onChange={setSelected}
    options={[
        { value: "soodoh-reasoning-2", label: "Soodoh Reasoning v2", hint: "Extended" },
        { value: "soodoh-fast-1", label: "Soodoh Fast v1", hint: "Low latency" }
    ]}
/>
```

### Tabs
```tsx
import { Tabs } from "soodoh-ui";

<Tabs
    selected={tab}
    onChange={setTab}
    items={[
        { id: "overview", label: "Overview" },
        { id: "metrics", label: "Metrics" }
    ]}
/>
```

### Input and SearchBar
```tsx
import { Input, SearchBar } from "soodoh-ui";

<Input value={text} onChange={(e) => setText(e.target.value)} placeholder="Enter value..." />
<SearchBar value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Search..." />
```

### Checkbox and Toggle
```tsx
import { Checkbox, Toggle } from "soodoh-ui";

<Checkbox checked={enabled} onChange={(e) => setEnabled(e.target.checked)}>Enable stream</Checkbox>
<Toggle checked={active} onCheckedChange={setActive} name="Sandbox Mode" />
```

### Dialog and SearchDialog
```tsx
import { Dialog, SearchDialog } from "soodoh-ui";

<Dialog open={isOpen} onClose={() => setIsOpen(false)} title="Settings">
    <p>Configure model temperature and system instructions.</p>
</Dialog>

<SearchDialog
    open={searchOpen}
    items={[{ id: "1", title: "Composer", category: "Agent" }]}
    onClose={() => setSearchOpen(false)}
    onSelect={(item) => console.log(item)}
/>
```

### Table
```tsx
import { Table } from "soodoh-ui";

<Table
    columns={[
        { key: "name", label: "Name", sortable: true },
        { key: "latency", label: "Latency", sortable: true }
    ]}
    data={items}
/>
```

### UserAvatar
```tsx
import { UserAvatar } from "soodoh-ui";

<UserAvatar name="Alex Mercer" status="online" size="md" />
```

### SoodohLogo
```tsx
import { SoodohLogo } from "soodoh-ui";

<SoodohLogo height="24px" text />
```

### Icons
Soodoh UI exports 26 built-in vector icons with 2px stroke width matching the Sovereign design system. If your application needs additional icons, you can import them directly from `lucide-react`:

```tsx
import { 
    IconBrain, 
    IconTerminal, 
    IconCheck, 
    IconArrowRight, 
    IconSearch, 
    IconZap 
} from "soodoh-ui";

<IconCheck size={16} />
<IconArrowRight size={16} />
```

---

## License

GPL-3.0. See [LICENSE](../LICENSE).
