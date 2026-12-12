import { useState, useEffect, useRef } from "react";
import * as Soodoh from "../lib/index";
import "./App.css";

export function App() {
    // Theme state
    const [currentTheme, setCurrentTheme] = useState<"dark" | "light">("dark");
    const toggleTheme = () => {
        const next = currentTheme === "dark" ? "light" : "dark";
        setCurrentTheme(next);
        document.documentElement.setAttribute("data-theme", next);
    };

    useEffect(() => {
        document.documentElement.setAttribute("data-theme", currentTheme);
    }, [currentTheme]);

    // Form and control states
    const [checked, setChecked] = useState(true);
    const [search, setSearch] = useState("");
    const [inputVal, setInputVal] = useState("Soodoh Sovereign Token");
    const [email, setEmail] = useState("developer@soodoh.ai");
    const [channel, setChannel] = useState("stable");
    const [model, setModel] = useState("soodoh-reasoning-2");

    const [toggle1, setToggle1] = useState(true);
    const [toggle2, setToggle2] = useState(false);

    // Tabs & Dialog states
    const [activeTab, setActiveTab] = useState("overview");
    const tabItems: Soodoh.TabItem[] = [
        { id: "overview", label: "Overview" },
        { id: "primitives", label: "Primitives" },
        { id: "reasoning", label: "Reasoning", badge: 4 },
        { id: "archived", label: "Archived", disabled: true },
    ];
    const [dialogOpen, setDialogOpen] = useState(false);

    // AI & Reasoning component states
    const [composerMode, setComposerMode] = useState("agent");
    const [composerTier, setComposerTier] = useState("smart");
    const [isStreaming, setIsStreaming] = useState(false);
    const [simStep, setSimStep] = useState<number>(-1);
    const simTimersRef = useRef<number[]>([]);

    useEffect(() => {
        return () => {
            simTimersRef.current.forEach((id) => window.clearTimeout(id));
        };
    }, []);

    const runSimulation = () => {
        simTimersRef.current.forEach((id) => window.clearTimeout(id));
        setSimStep(0);
        simTimersRef.current = [
            window.setTimeout(() => setSimStep(1), 1000),
            window.setTimeout(() => setSimStep(2), 2200),
            window.setTimeout(() => setSimStep(3), 3400),
            window.setTimeout(() => setSimStep(4), 4800),
            window.setTimeout(() => setSimStep(-1), 6000),
        ];
    };

    const composerModes: Soodoh.DropdownOption[] = [
        { value: "agent", label: "Agent" },
        { value: "chat", label: "Chat" },
        { value: "code", label: "Code" },
    ];

    const [questionResult, setQuestionResult] = useState<string | null>(null);
    const sampleQuestion: Soodoh.QuestionData = {
        id: "target-env",
        question: "Select target execution environment",
        description: "Configure where agent tasks and tool calls will be evaluated.",
        category: "Runtime",
        options: [
            "Local isolated Docker container (Recommended)",
            "Direct host shell execution",
            "Remote ephemeral sandbox cluster",
        ],
        allowWriteIn: true,
        placeholder: "Type custom sandbox or container URI...",
    };

    const [approvalState, setApprovalState] = useState<"pending" | "approved" | "denied">("pending");
    const sampleAction: Soodoh.ActionApprovalData = {
        id: "act-42",
        tool: "shell",
        command: "npm run test:coverage -- --watch=false",
        question: "Execute shell test command in sandboxed container?",
        risk_reason: "High CPU and container memory allocation during benchmark.",
    };

    const [mem1Status, setMem1Status] = useState<Soodoh.MemoryStatus>("active");
    const [mem2Status, setMem2Status] = useState<Soodoh.MemoryStatus>("candidate");
    const [selectedInspectorNode, setSelectedInspectorNode] = useState<Soodoh.MemoryInspectorNode | null>({
        id: "mem-01",
        label: "User Codebase Preferences",
        layer: "Semantic Memory",
        version: 3,
        pinned: true,
        content: "Prefers pure React 19 with strict TypeScript and zero external UI bloat. Uses sovereign monochrome tokens with high-contrast SF Pro headings.",
        scopeLevel: "PROJECT",
        sourceType: "Codebase Analysis",
        confidence: 0.99,
        canonicalDomain: "soodoh-ui",
        behaviorAction: "onComponentCreate",
        connectedNodes: [
            { id: "c1", label: "Monochrome Tokens", layer: "Styling" },
            { id: "c2", label: "Lucide Vector Icons", layer: "Assets" },
            { id: "c3", label: "Tactile Kinetics", layer: "Physics" },
        ],
    });

    const [searchDialogOpen, setSearchDialogOpen] = useState(false);
    const sampleSearchItems: Soodoh.SearchItem[] = [
        { id: "1", title: "Composer", description: "AI Prompt Bar with slash commands and model selector", category: "Agent" },
        { id: "2", title: "ActionApproval", description: "Human-in-the-loop tool execution approval card", category: "Safety" },
        { id: "3", title: "InteractiveQuestions", description: "Multi-choice decision prompt with write-in", category: "Agent" },
        { id: "4", title: "MemoryCard", description: "Cognitive entity extraction card with confidence readout", category: "Memory" },
        { id: "5", title: "ThinkingOrb", description: "Breathing AI deliberation nucleus", category: "Motion" },
        { id: "6", title: "Button", description: "Kinetic tactile button primitive", category: "Primitives" },
        { id: "7", title: "Dropdown", description: "Accessible combobox dropdown", category: "Primitives" },
    ];

    const sampleTableColumns: Soodoh.TableColumn[] = [
        { key: "module", label: "Module Name", sortable: true },
        { key: "category", label: "Category", sortable: true },
        { key: "bundle", label: "Gzip Size", align: "right", sortable: true },
        { key: "status", label: "Audit Status", align: "right" },
    ];

    const sampleTableData = [
        { id: "row-1", module: "Composer.tsx", category: "AI Research", bundle: "4.8 kB", status: "Verified" },
        { id: "row-2", module: "ActionApproval.tsx", category: "Safety HITL", bundle: "3.2 kB", status: "Verified" },
        { id: "row-3", module: "Dropdown.tsx", category: "Primitives", bundle: "1.9 kB", status: "Verified" },
        { id: "row-4", module: "Button.tsx", category: "Primitives", bundle: "1.1 kB", status: "Verified" },
        { id: "row-5", module: "ChainOfThought.tsx", category: "Deliberation", bundle: "3.7 kB", status: "Verified" },
        { id: "row-6", module: "MemoryInspector.tsx", category: "Cognitive", bundle: "5.1 kB", status: "Verified" },
    ];

    return (
        <div className="demo-root">
            {/* Top Navigation Bar */}
            <header className="demo-navbar">
                <div className="nav-brand">
                    <Soodoh.SoodohLogo height="24px" text />
                    <Soodoh.Badge variant="outline" className="version-badge">React 19</Soodoh.Badge>
                </div>

                <div className="nav-center-search">
                    <Soodoh.SearchBar
                        small
                        placeholder="Search components or documentation (Cmd+K)..."
                        value={search}
                        onChange={(e) => setSearch(e.target.value)}
                        onFocus={() => setSearchDialogOpen(true)}
                    />
                </div>

                <div className="nav-actions">
                    <Soodoh.Button
                        circle
                        transparent
                        onClick={() => setSearchDialogOpen(true)}
                        title="Search palette (Cmd+K)"
                        aria-label="Search"
                    >
                        <Soodoh.IconSearch size={16} />
                    </Soodoh.Button>

                    <Soodoh.Button
                        circle
                        transparent
                        onClick={toggleTheme}
                        title={`Switch to ${currentTheme === "dark" ? "light" : "dark"} mode`}
                        aria-label="Toggle theme"
                    >
                        {currentTheme === "dark" ? (
                            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                                <circle cx="12" cy="12" r="5" />
                                <line x1="12" y1="1" x2="12" y2="3" />
                                <line x1="12" y1="21" x2="12" y2="23" />
                                <line x1="4.22" y1="4.22" x2="5.64" y2="5.64" />
                                <line x1="18.36" y1="18.36" x2="19.78" y2="19.78" />
                                <line x1="1" y1="12" x2="3" y2="12" />
                                <line x1="21" y1="12" x2="23" y2="12" />
                                <line x1="4.22" y1="19.78" x2="5.64" y2="18.36" />
                                <line x1="18.36" y1="5.64" x2="19.78" y2="4.22" />
                            </svg>
                        ) : (
                            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                                <path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z" />
                            </svg>
                        )}
                    </Soodoh.Button>

                    <Soodoh.Link
                        href="https://github.com/soodoh/soodoh-ui"
                        target="_blank"
                        rel="noreferrer"
                        className="button transparent circle"
                        aria-label="GitHub Repository"
                    >
                        <Soodoh.IconExternalLink size={16} />
                    </Soodoh.Link>
                </div>
            </header>

            {/* Main Showcase Container */}
            <main className="demo-shell">
                {/* Hero Header */}
                <header className="demo-hero">
                    <div className="hero-title-group">
                        <Soodoh.SoodohLogo height="32px" />
                        <h1 className="hero-main-title">Soodoh UI</h1>
                        <p className="hero-subtitle">
                            Sovereign, tactile UI component suite for AI reasoning workspaces, research interfaces, and agent environments built with React 19 and TypeScript.
                        </p>
                    </div>

                    <div className="hero-action-row">
                        <Soodoh.Button
                            primary
                            onClick={() => {
                                const el = document.getElementById("buttons");
                                el?.scrollIntoView({ behavior: "smooth" });
                            }}
                        >
                            <Soodoh.IconArrowRight size={16} />
                            Explore Components
                        </Soodoh.Button>

                        <Soodoh.Button
                            onClick={() => setDialogOpen(true)}
                        >
                            <Soodoh.IconInfo size={16} />
                            Package Info
                        </Soodoh.Button>

                        <Soodoh.Link
                            href="https://github.com/soodoh/soodoh-ui"
                            target="_blank"
                            rel="noreferrer"
                            className="button transparent"
                        >
                            <Soodoh.IconExternalLink size={16} />
                            GitHub
                        </Soodoh.Link>
                    </div>
                </header>

                {/* 1. Typography & Scale (Rendered directly on bare page background, no dark cards) */}
                <section id="typography" className="showcase-section">
                    <div className="section-heading">
                        <Soodoh.Text variant="heading">Text and Typographic Scale</Soodoh.Text>
                        <Soodoh.Text variant="caption">
                            Apple San Francisco typography hierarchy rendered with sovereign high-contrast metric tokens.
                        </Soodoh.Text>
                    </div>

                    <div className="type-grid">
                        <div className="type-stack">
                            <span className="type-label">Heading Scale</span>
                            <div className="type-item-row">
                                <span className="type-label font-mono">H1 (32px / 600)</span>
                                <h1>Heading one</h1>
                            </div>
                            <div className="type-item-row">
                                <span className="type-label font-mono">H2 (24px / 600)</span>
                                <h2>Heading two</h2>
                            </div>
                            <div className="type-item-row">
                                <span className="type-label font-mono">H3 (18px / 600)</span>
                                <h3>Heading three</h3>
                            </div>
                            <div className="type-item-row">
                                <span className="type-label font-mono">H4 (16px / 600)</span>
                                <h4>Heading four</h4>
                            </div>
                            <div className="type-item-row">
                                <span className="type-label font-mono">H5 (14px / 600)</span>
                                <h5>Heading five</h5>
                            </div>
                            <div className="type-item-row">
                                <span className="type-label font-mono">H6 (13px / 600)</span>
                                <h6>Heading six</h6>
                            </div>
                        </div>

                        <div className="type-stack">
                            <span className="type-label">Semantic Text Variants</span>
                            <div className="type-item-row">
                                <span className="type-label font-mono">Display</span>
                                <Soodoh.Text variant="display">Display text</Soodoh.Text>
                            </div>
                            <div className="type-item-row">
                                <span className="type-label font-mono">Title</span>
                                <Soodoh.Text variant="title">Title text</Soodoh.Text>
                            </div>
                            <div className="type-item-row">
                                <span className="type-label font-mono">Heading</span>
                                <Soodoh.Text variant="heading">Heading text</Soodoh.Text>
                            </div>
                            <div className="type-item-row">
                                <span className="type-label font-mono">Subheading</span>
                                <Soodoh.Text variant="subheading">Subheading text</Soodoh.Text>
                            </div>
                            <div className="type-item-row">
                                <span className="type-label font-mono">Body Prose</span>
                                <Soodoh.Text variant="body">Body paragraph text uses secondary tone with calibrated line height.</Soodoh.Text>
                            </div>
                            <div className="type-item-row">
                                <span className="type-label font-mono">Monospace Footnote</span>
                                <Soodoh.Text variant="caption" className="font-mono">0x7F2A_KERNEL_BUFFER_ACTIVE</Soodoh.Text>
                            </div>
                        </div>
                    </div>
                </section>

                {/* 2. Buttons & Badges */}
                <section id="buttons" className="showcase-section">
                    <div className="section-heading">
                        <Soodoh.Text variant="heading">Buttons and Badges</Soodoh.Text>
                        <Soodoh.Text variant="caption">
                            Tactile button primitives with physics-inspired press animations (active scale 0.97).
                        </Soodoh.Text>
                    </div>

                    <div className="button-grid">
                        <div className="control-group">
                            <Soodoh.Text variant="subheading">Default</Soodoh.Text>
                            <div className="row">
                                <Soodoh.Button>Continue</Soodoh.Button>
                                <Soodoh.Button>
                                    <Soodoh.IconDownload size={16} />
                                    Download
                                </Soodoh.Button>
                                <Soodoh.Button circle aria-label="Open link">
                                    <Soodoh.IconExternalLink size={16} />
                                </Soodoh.Button>
                                <Soodoh.Button selected>
                                    <Soodoh.IconCheck size={16} />
                                    Selected
                                </Soodoh.Button>
                                <Soodoh.Button disabled>
                                    <Soodoh.IconX size={16} />
                                    Disabled
                                </Soodoh.Button>
                            </div>
                        </div>

                        <div className="control-group">
                            <Soodoh.Text variant="subheading">Primary</Soodoh.Text>
                            <div className="row">
                                <Soodoh.Button primary>Continue</Soodoh.Button>
                                <Soodoh.Button primary>
                                    <Soodoh.IconZap size={16} />
                                    Deploy Agent
                                </Soodoh.Button>
                                <Soodoh.Button primary circle aria-label="Confirm">
                                    <Soodoh.IconCheck size={16} />
                                </Soodoh.Button>
                                <Soodoh.Button primary selected>
                                    <Soodoh.IconCheck size={16} />
                                    Selected
                                </Soodoh.Button>
                                <Soodoh.Button primary disabled>
                                    Disabled
                                </Soodoh.Button>
                            </div>
                        </div>

                        <div className="control-group">
                            <Soodoh.Text variant="subheading">Transparent</Soodoh.Text>
                            <div className="row">
                                <Soodoh.Button transparent>Dismiss</Soodoh.Button>
                                <Soodoh.Button transparent>
                                    <Soodoh.IconCopy size={16} />
                                    Copy Link
                                </Soodoh.Button>
                                <Soodoh.Button transparent circle aria-label="Close">
                                    <Soodoh.IconX size={16} />
                                </Soodoh.Button>
                            </div>
                        </div>

                        <div className="control-group">
                            <Soodoh.Text variant="subheading">Card Links</Soodoh.Text>
                            <div className="wide-stack">
                                <Soodoh.CardLink
                                    title="Soodoh GitHub Repository"
                                    desc="View source code, release tags, and architecture docs."
                                    href="https://github.com/soodoh/soodoh-ui"
                                    target="_blank"
                                    rel="noreferrer"
                                />
                            </div>
                        </div>

                        <div className="control-group">
                            <Soodoh.Text variant="subheading">Status and Category Badges</Soodoh.Text>
                            <div className="row">
                                <Soodoh.Badge>Default</Soodoh.Badge>
                                <Soodoh.Badge variant="accent">Accent</Soodoh.Badge>
                                <Soodoh.Badge variant="soft">Soft Tone</Soodoh.Badge>
                                <Soodoh.Badge variant="mono">0.1.0-alpha</Soodoh.Badge>
                                <Soodoh.Badge variant="outline">Verified Token</Soodoh.Badge>
                            </div>
                        </div>
                    </div>
                </section>

                {/* 3. Inputs & Controls */}
                <section id="controls" className="showcase-section">
                    <div className="section-heading">
                        <Soodoh.Text variant="heading">Inputs and Controls</Soodoh.Text>
                        <Soodoh.Text variant="caption">
                            Keyboard-accessible inputs with distinct borders, native select dropdowns, and compact segmented tabs.
                        </Soodoh.Text>
                    </div>

                    <div className="control-group">
                        <Soodoh.Text variant="subheading">Search Bar and Inputs</Soodoh.Text>
                        <div className="input-stack">
                            <Soodoh.SearchBar
                                value={inputVal}
                                onChange={(e) => setInputVal(e.target.value)}
                                placeholder="Search queries..."
                                aria-label="Search"
                            />
                            <Soodoh.Input
                                value={inputVal}
                                onChange={(e) => setInputVal(e.target.value)}
                                placeholder="Standard input..."
                                aria-label="Standard input"
                            />
                            <Soodoh.Input
                                small
                                width="340px"
                                placeholder="Small input with custom width..."
                                aria-label="Small input"
                            />
                            <Soodoh.Input
                                type="email"
                                value={email}
                                onChange={(e) => setEmail(e.target.value)}
                                placeholder="Email with accessories..."
                                leading={<Soodoh.IconArrowRight size={16} />}
                                trailing={<Soodoh.IconChevronDown size={14} />}
                                aria-label="Email"
                            />
                        </div>
                    </div>

                    <div className="control-group">
                        <Soodoh.Text variant="subheading">Dropdown Selectors (Soodoh Architecture)</Soodoh.Text>
                        <div className="row">
                            <Soodoh.Dropdown
                                width="220px"
                                value={channel}
                                onChange={setChannel}
                                options={[
                                    { value: "stable", label: "Stable Channel" },
                                    { value: "beta", label: "Beta Channel" },
                                    { value: "nightly", label: "Nightly Build" },
                                ]}
                            />
                            <Soodoh.Dropdown
                                small
                                width="220px"
                                value={model}
                                onChange={setModel}
                                options={[
                                    { value: "soodoh-reasoning-2", label: "Soodoh Reasoning v2" },
                                    { value: "soodoh-fast-1", label: "Soodoh Fast v1" },
                                ]}
                            />
                            <Soodoh.Dropdown disabled placeholder="Disabled Dropdown" options={[]} />
                        </div>
                    </div>

                    <div className="control-group">
                        <Soodoh.Text variant="subheading">Segmented Tabs (Compact Inline-Flex)</Soodoh.Text>
                        <div className="row">
                            <Soodoh.Tabs
                                selected={activeTab}
                                onChange={setActiveTab}
                                items={tabItems}
                            />
                            <Soodoh.Tabs
                                pill
                                selected={activeTab}
                                onChange={setActiveTab}
                                items={tabItems}
                            />
                        </div>
                    </div>

                    <div className="control-group">
                        <Soodoh.Text variant="subheading">Checkboxes and Toggles</Soodoh.Text>
                        <div className="row">
                            <Soodoh.Checkbox
                                checked={checked}
                                onChange={(e) => setChecked(e.target.checked)}
                            >
                                Automatic Reasoning Stream
                            </Soodoh.Checkbox>
                            <Soodoh.Checkbox disabled checked>
                                Disabled Checked
                            </Soodoh.Checkbox>
                        </div>

                        <div className="wide-stack" style={{ marginTop: "8px" }}>
                            <Soodoh.Toggle
                                checked={toggle1}
                                onCheckedChange={setToggle1}
                                name="Autonomous Tool Execution"
                                desc="Permit agent to invoke verified sandbox bash tools."
                            />
                            <Soodoh.Toggle
                                checked={toggle2}
                                onCheckedChange={setToggle2}
                                name="Stream Chain of Thought"
                                desc="Display live deliberation tokens as they are emitted."
                            />
                        </div>
                    </div>
                </section>

                {/* 4. Prompt Composer */}
                <section id="composer" className="showcase-section">
                    <div className="section-heading">
                        <Soodoh.Text variant="heading">Prompt Composer</Soodoh.Text>
                        <Soodoh.Text variant="caption">
                            Auto-growing AI prompt textarea with slash commands (/), model selector, file trigger, and token meter.
                        </Soodoh.Text>
                    </div>

                    <div className="wide-stack">
                        <Soodoh.Composer
                            loading={isStreaming}
                            tier={composerTier}
                            onTierChange={setComposerTier}
                            mode={composerMode}
                            modes={composerModes}
                            onModeChange={setComposerMode}
                            tokenCount={240}
                            maxTokens={16384}
                            placeholder="Message agent or type '/' for commands..."
                            onAttach={() => {}}
                            onSubmit={() => {
                                setIsStreaming(true);
                                setTimeout(() => setIsStreaming(false), 2000);
                            }}
                            onStop={() => setIsStreaming(false)}
                        />
                    </div>
                </section>

                {/* 5. Reasoning & Deliberation */}
                <section id="deliberation" className="showcase-section">
                    <div className="section-heading" style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", flexWrap: "wrap", gap: "12px" }}>
                        <div>
                            <Soodoh.Text variant="heading">Reasoning and Deliberation</Soodoh.Text>
                            <Soodoh.Text variant="caption">
                                Bare-canvas unified chain of reasoning, real-time search, and tool execution. Auto-expands on active, auto-collapses on completion.
                            </Soodoh.Text>
                        </div>
                        <Soodoh.Button
                            card
                            onClick={runSimulation}
                            disabled={simStep !== -1}
                        >
                            {simStep !== -1 ? "Simulating Execution..." : "Run Live Simulation"}
                        </Soodoh.Button>
                    </div>

                    <div className="wide-stack">
                        <Soodoh.ChainOfThought bare>
                            <Soodoh.ChainOfThoughtStep
                                title="Synthesizing arXiv literature on reasoning models"
                                subtitle="14 papers indexed"
                                status={simStep === -1 ? "done" : simStep === 0 ? "running" : simStep > 0 ? "done" : "idle"}
                                active={simStep === 0}
                            >
                                Extracted relevant papers on latent-space planning and reflection loops.
                            </Soodoh.ChainOfThoughtStep>

                            <Soodoh.ChainOfThoughtStep
                                icon={<Soodoh.IconSearch size={13} />}
                                title='Searched the web for "arXiv reasoning models 2026"'
                                subtitle="2 sources reviewed"
                                status={simStep === -1 ? "done" : simStep === 1 ? "running" : simStep > 1 ? "done" : "idle"}
                                active={simStep === 1}
                            >
                                <Soodoh.Sources
                                    sources={[
                                        { url: "https://arxiv.org", domain: "arxiv.org", title: "Latent Space Reflection in Modern LLMs" },
                                        { url: "https://huggingface.co", domain: "huggingface.co", title: "Tree Search Optimization Weights" },
                                    ]}
                                />
                            </Soodoh.ChainOfThoughtStep>

                            <Soodoh.ChainOfThoughtStep
                                title="Verifying AST tree shaking and bundle footprint"
                                subtitle="Checking sovereign library exports"
                                status={simStep === -1 ? "done" : simStep === 2 ? "running" : simStep > 2 ? "done" : "idle"}
                                active={simStep === 2}
                            >
                                Analyzing exports in src/lib/index.ts. Checking tree-shaking compatibility with pure ESM.
                            </Soodoh.ChainOfThoughtStep>

                            <Soodoh.ChainOfThoughtStep
                                icon={<Soodoh.IconTerminal size={13} />}
                                title="Executed bash: npm run check"
                                subtitle="exit code 0"
                                status={simStep === -1 ? "done" : simStep === 3 ? "running" : simStep > 3 ? "done" : "idle"}
                                active={simStep === 3}
                            >
                                <Soodoh.TerminalBlock
                                    command="npm run check"
                                    output={"npm run check\n✓ tsc --noEmit (0 errors)\n✓ built in 420ms"}
                                />
                            </Soodoh.ChainOfThoughtStep>

                            <Soodoh.ChainOfThoughtStep
                                title="Executing sandbox benchmark test suite"
                                subtitle="42 integration test suites"
                                status={simStep === -1 ? "done" : simStep === 4 ? "running" : "idle"}
                                active={simStep === 4}
                            >
                                Running 42 integration test suites in isolated sandbox container with zero memory leaks.
                            </Soodoh.ChainOfThoughtStep>
                        </Soodoh.ChainOfThought>
                    </div>
                </section>

                {/* 6. Human in the Loop */}
                <section id="hitl" className="showcase-section">
                    <div className="section-heading">
                        <Soodoh.Text variant="heading">Human in the Loop</Soodoh.Text>
                        <Soodoh.Text variant="caption">
                            Action approval cards for elevated shell commands and interactive decision questions.
                        </Soodoh.Text>
                    </div>

                    <div className="wide-stack">
                        <Soodoh.ActionApproval
                            action={sampleAction}
                            onApprove={() => setApprovalState("approved")}
                            onDeny={() => setApprovalState("denied")}
                        />
                    </div>

                    <div className="wide-stack" style={{ marginTop: "12px" }}>
                        <Soodoh.InteractiveQuestions
                            data={sampleQuestion}
                            onSubmit={(res) => setQuestionResult(res.selectedOptions[0] ?? res.customResponse ?? null)}
                        />
                    </div>
                </section>

                {/* 7. Cognitive Memory */}
                <section id="memory" className="showcase-section">
                    <div className="section-heading">
                        <Soodoh.Text variant="heading">Cognitive Memory System</Soodoh.Text>
                        <Soodoh.Text variant="caption">
                            9-layer cognitive memory cards with refined layer pill blobs and interactive inspector panel.
                        </Soodoh.Text>
                    </div>

                    <div className="memory-grid">
                        <Soodoh.MemoryCard
                            memory={{
                                id: "mem-01",
                                entity: "React Architecture",
                                value: "Idiomatic React 19 hooks with pure TypeScript and zero heavy UI runtime dependencies.",
                                layer: "Semantic",
                                confidence: 0.98,
                                evidenceCount: 6,
                                status: mem1Status,
                            }}
                            allowStatusChange={true}
                            onStatusChange={setMem1Status}
                            onClick={() => setSelectedInspectorNode({
                                id: "mem-01",
                                label: "User Codebase Preferences",
                                layer: "Semantic Memory",
                                version: 3,
                                pinned: true,
                                content: "Prefers pure React 19 with strict TypeScript and zero external UI bloat. Uses sovereign monochrome tokens with high-contrast SF Pro headings.",
                                scopeLevel: "PROJECT",
                                sourceType: "Codebase Analysis",
                                confidence: 0.99,
                                canonicalDomain: "soodoh-ui",
                                behaviorAction: "onComponentCreate",
                                connectedNodes: [
                                    { id: "c1", label: "Monochrome Tokens", layer: "Styling" },
                                    { id: "c2", label: "Lucide Vector Icons", layer: "Assets" },
                                    { id: "c3", label: "Tactile Kinetics", layer: "Physics" },
                                ],
                            })}
                        />

                        <Soodoh.MemoryCard
                            memory={{
                                id: "mem-02",
                                entity: "Icon System",
                                value: "Essential semantic icons matching Soodoh 2px stroke aesthetic with direct Lucide compatibility.",
                                layer: "Procedural",
                                confidence: 0.94,
                                evidenceCount: 4,
                                status: mem2Status,
                            }}
                            allowStatusChange={true}
                            onStatusChange={setMem2Status}
                        />
                    </div>

                    {selectedInspectorNode && (
                        <div className="memory-inspector-box">
                            <Soodoh.MemoryInspector
                                node={selectedInspectorNode}
                                onClose={() => setSelectedInspectorNode(null)}
                            />
                        </div>
                    )}
                </section>

                {/* 8. Terminal & Code Viewer */}
                <section id="terminal" className="showcase-section">
                    <div className="section-heading">
                        <Soodoh.Text variant="heading">Terminal and Code Viewer</Soodoh.Text>
                        <Soodoh.Text variant="caption">
                            Interactive shell terminal with copy controls and syntax code viewer.
                        </Soodoh.Text>
                    </div>

                    <div className="wide-stack">
                        <Soodoh.TerminalBlock
                            command="npm run package && npm run check"
                            output={`> soodoh-ui@0.2.2 package\n> vite build --config vite.lib.config.ts && tsc -p tsconfig.build.json && node scripts/bundle-css.cjs\n\nvite v6.4.3 building for production...\ndist/index.js   127.97 kB │ gzip: 29.46 kB\ndist/index.cjs   86.72 kB │ gzip: 24.93 kB\n✓ built in 420ms\ndist/styles.css and dist/components.css generated successfully.`}
                            exitCode={0}
                            durationMs={420}
                        />
                    </div>

                    <div className="wide-stack" style={{ marginTop: "12px" }}>
                        <Soodoh.CodeBlock
                            language="tsx"
                            filename="App.tsx"
                            code={`import { Button, Composer, Dropdown, Tabs } from "soodoh-ui";\nimport "soodoh-ui/styles.css";\n\nexport function Workspace() {\n    return (\n        <div className="app">\n            <Button primary>Continue</Button>\n            <Dropdown options={[{ value: "1", label: "Stable" }]} />\n            <Tabs items={[{ id: "1", label: "Overview" }]} />\n        </div>\n    );\n}`}
                        />
                    </div>
                </section>

                {/* 9. Citations & Research Sources */}
                <section id="citations" className="showcase-section">
                    <div className="section-heading">
                        <Soodoh.Text variant="heading">Citations and Research Sources</Soodoh.Text>
                        <Soodoh.Text variant="caption">
                            Automatic Google favicon resolution, source type badges, and hover popovers.
                        </Soodoh.Text>
                    </div>

                    <div className="row">
                        <Soodoh.CitationChip
                            href="https://react.dev/reference/react"
                            title="React 19 Hooks and Component Architecture"
                            snippet="Official React reference documentation for server actions, compiler optimizations, and hooks."
                            index={1}
                        />
                        <Soodoh.CitationChip
                            href="https://lucide.dev"
                            title="Lucide React Icons Collection"
                            snippet="Crisp vector icons matching Soodoh 2px stroke width."
                            index={2}
                        />
                        <Soodoh.CitationChip
                            href="https://arxiv.org/abs/2401.00000"
                            title="Latent Reasoning in Large Language Models"
                            snippet="Empirical benchmarks on test-time compute scaling and multi-step verification."
                            index={3}
                        />
                    </div>

                    <div className="wide-stack" style={{ marginTop: "12px" }}>
                        <Soodoh.Sources
                            sources={[
                                { url: "https://react.dev", title: "React 19 Official Documentation", domain: "react.dev" },
                                { url: "https://lucide.dev", title: "Lucide Vector Icon Library", domain: "lucide.dev" },
                                { url: "https://arxiv.org", title: "arXiv Research Literature", domain: "arxiv.org" },
                            ]}
                        />
                    </div>
                </section>

                {/* 10. Data Table & Avatars */}
                <section id="data" className="showcase-section">
                    <div className="section-heading">
                        <Soodoh.Text variant="heading">Data Table and Avatars</Soodoh.Text>
                        <Soodoh.Text variant="caption">
                            Sortable high-contrast data table and user avatars.
                        </Soodoh.Text>
                    </div>

                    <div className="wide-stack">
                        <Soodoh.Table
                            columns={sampleTableColumns}
                            data={sampleTableData}
                        />
                    </div>

                    <div className="control-group" style={{ marginTop: "16px" }}>
                        <Soodoh.Text variant="subheading">User Avatars</Soodoh.Text>
                        <div className="avatar-demo-row">
                            <div className="avatar-demo-item">
                                <Soodoh.UserAvatar
                                    name="Alice Johnson"
                                    status="online"
                                    size="lg"
                                />
                                <span className="avatar-demo-label">Large (Online)</span>
                            </div>
                            <div className="avatar-demo-item">
                                <Soodoh.UserAvatar
                                    name="Bob Miller"
                                    status="busy"
                                    size="md"
                                />
                                <span className="avatar-demo-label">Medium (Busy)</span>
                            </div>
                            <div className="avatar-demo-item">
                                <Soodoh.UserAvatar
                                    name="Charlie"
                                    status="offline"
                                    size="sm"
                                />
                                <span className="avatar-demo-label">Small (Offline)</span>
                            </div>
                        </div>
                    </div>
                </section>
            </main>

            {/* Modal Dialog */}
            <Soodoh.Dialog
                open={dialogOpen}
                onClose={() => setDialogOpen(false)}
                title="Soodoh UI React 19"
                description="Tactile sovereign minimalism with SF Pro typography."
                footer={
                    <>
                        <Soodoh.Button transparent onClick={() => setDialogOpen(false)}>
                            Cancel
                        </Soodoh.Button>
                        <Soodoh.Button primary onClick={() => setDialogOpen(false)}>
                            Confirm
                        </Soodoh.Button>
                    </>
                }
            >
                <p>
                    All components have been upgraded with refined monochromatic shades and tints,
                    strict screen adaptation, tactile kinetics, and zero external layout mockups.
                </p>
            </Soodoh.Dialog>

            {/* Command Palette Search Dialog */}
            <Soodoh.SearchDialog
                open={searchDialogOpen}
                items={sampleSearchItems}
                onClose={() => setSearchDialogOpen(false)}
                onSelect={(item) => {
                    alert(`Selected: ${item.title}`);
                    setSearchDialogOpen(false);
                }}
            />

            {/* Floating scroll to bottom button */}
            <Soodoh.ScrollButton threshold={150} />
        </div>
    );
}

export default App;
