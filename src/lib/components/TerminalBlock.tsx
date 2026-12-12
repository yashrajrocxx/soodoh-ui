import { useState, useEffect, useRef, useMemo } from "react";
import { Button } from "./Button";
import { IconTerminal } from "./icons/IconTerminal";
import { IconCopy } from "./icons/IconCopy";
import { IconCheck } from "./icons/IconCheck";
import { IconSearch } from "./icons/IconSearch";
import { IconDownload } from "./icons/IconDownload";
import { IconClock } from "./icons/IconClock";
import { IconSquare } from "./icons/IconSquare";
import { IconArrowDown } from "./icons/IconArrowDown";
import { IconCornerDownLeft } from "./icons/IconCornerDownLeft";
import { IconX } from "./icons/IconX";
import { cn } from "../utils";

export interface TerminalBlockProps {
    command?: string;
    output?: string;
    isRunning?: boolean;
    running?: boolean;
    exitCode?: number | null;
    durationMs?: number;
    className?: string;
    onStdin?: (input: string) => void;
    onStop?: () => void;
}

interface LineSegment {
    text: string;
    className?: string;
    color?: string;
    bold?: boolean;
}

interface ProcessedLine {
    id: string;
    isError: boolean;
    isWarn: boolean;
    isSuccess: boolean;
    segments: LineSegment[];
}

const cleanAnsi = (text: string) => {
    return text.replace(/\x1b\[[0-9;]*[a-zA-Z]/g, "").replace(/\x1b\([a-zA-Z]/g, "");
};

const tokenizeBashLine = (line: string): LineSegment[] => {
    const clean = cleanAnsi(line);
    if (!clean) return [{ text: "" }];

    // 1. Prompt lines (e.g. > npm run package, $ git status)
    const promptMatch = clean.match(/^(\s*)(>|\$|%)\s*(.*)$/);
    if (promptMatch) {
        const [, leading, promptChar, cmdRest] = promptMatch;
        const segments: LineSegment[] = [];
        if (leading) segments.push({ text: leading });
        segments.push({ text: `${promptChar} `, className: "term-token-prompt", bold: true });

        const cmdPattern = /(?<flag>--?[a-zA-Z0-9_\-]+)|(?<op>&&|\|\||[|>;])|(?<path>(?:[a-zA-Z0-9_.\-]+\/)+[a-zA-Z0-9_.\-]+|\b[\w\-.]+\.(?:ts|js|json|cjs|mjs|css|html|md|py|go|rs|sh)\b)|(?<cmd>\b(?:npm|pnpm|yarn|bun|npx|node|vite|tsc|git|cd|cat|ls|rm|mkdir|echo|curl|cargo|python|deno)\b)/g;

        let lastIdx = 0;
        let match: RegExpExecArray | null;
        while ((match = cmdPattern.exec(cmdRest)) !== null) {
            if (match.index > lastIdx) {
                segments.push({ text: cmdRest.slice(lastIdx, match.index) });
            }
            const g = match.groups || {};
            let className = "term-token-cmd";
            if (g.flag) className = "term-token-flag";
            else if (g.op) className = "term-token-op";
            else if (g.path) className = "term-token-path";
            else if (g.cmd) className = "term-token-cmd";

            segments.push({ text: match[0], className });
            lastIdx = cmdPattern.lastIndex;
        }
        if (lastIdx < cmdRest.length) {
            segments.push({ text: cmdRest.slice(lastIdx) });
        }
        return segments;
    }

    // 2. Success lines (e.g. "✓ built in 420ms")
    if (clean.includes("✓") || clean.includes("✔") || /built in/i.test(clean) || /successfully/i.test(clean)) {
        const segments: LineSegment[] = [];
        const pattern = /(?<check>[✓✔])|(?<metric>\b\d+(?:\.\d+)?\s*(?:kB|MB|GB|B|ms|s|%)\b)|(?<success>\bsuccessfully\b|\bdone\b|\bsuccess\b)|(?<path>(?:[a-zA-Z0-9_.\-]+\/)+[a-zA-Z0-9_.\-]+|\b[\w\-.]+\.(?:ts|js|json|cjs|mjs|css|html|md)\b)/gi;
        let lastIdx = 0;
        let match: RegExpExecArray | null;
        while ((match = pattern.exec(clean)) !== null) {
            if (match.index > lastIdx) {
                segments.push({ text: clean.slice(lastIdx, match.index) });
            }
            const g = match.groups || {};
            let className = "term-token-success";
            if (g.check) className = "term-token-success";
            else if (g.metric) className = "term-token-metric";
            else if (g.success) className = "term-token-success";
            else if (g.path) className = "term-token-path";

            segments.push({ text: match[0], className, bold: !!g.check });
            lastIdx = pattern.lastIndex;
        }
        if (lastIdx < clean.length) {
            segments.push({ text: clean.slice(lastIdx) });
        }
        return segments;
    }

    // 3. Build bundle lines (e.g. "dist/index.js   197.95 kB │ gzip: 46.86 kB")
    if (clean.includes("│") || clean.includes("|") || /\b(?:dist\/|src\/)/.test(clean)) {
        const segments: LineSegment[] = [];
        const pattern = /(?<dim>[│|])|(?<metric>\b\d+(?:\.\d+)?\s*(?:kB|MB|GB|B|ms|s|%)\b)|(?<path>(?:[a-zA-Z0-9_.\-]+\/)+[a-zA-Z0-9_.\-]+|\b[\w\-.]+\.(?:ts|js|json|cjs|mjs|css|html|md)\b)/g;
        let lastIdx = 0;
        let match: RegExpExecArray | null;
        while ((match = pattern.exec(clean)) !== null) {
            if (match.index > lastIdx) {
                segments.push({ text: clean.slice(lastIdx, match.index) });
            }
            const g = match.groups || {};
            let className = "term-token-text";
            if (g.dim) className = "term-token-dim";
            else if (g.metric) className = "term-token-metric";
            else if (g.path) className = "term-token-path";

            segments.push({ text: match[0], className });
            lastIdx = pattern.lastIndex;
        }
        if (lastIdx < clean.length) {
            segments.push({ text: clean.slice(lastIdx) });
        }
        return segments;
    }

    // 4. Error lines
    if (/(?:error:|fatal:|failed|exception|✗)/i.test(clean)) {
        return [{ text: clean, className: "term-token-error" }];
    }

    // 5. Warning lines
    if (/(?:warning:|warn:)/i.test(clean)) {
        return [{ text: clean, className: "term-token-warn" }];
    }

    return [{ text: clean }];
};

const parseAnsi = (rawOutput: string, query: string): ProcessedLine[] => {
    if (!rawOutput) return [];
    const rawLines = rawOutput.split(/\r?\n/);
    const filtered = query.trim()
        ? rawLines.filter((l) => l.toLowerCase().includes(query.toLowerCase()))
        : rawLines;

    return filtered.map((line, idx) => {
        const clean = cleanAnsi(line);
        const isError = /(?:error:|fatal:|failed|exception|✗)/i.test(clean);
        const isWarn = /(?:warning:|warn:)/i.test(clean);
        const isSuccess = /✓/.test(clean);

        const segments = tokenizeBashLine(line);
        return {
            id: `line-${idx}-${clean.slice(0, 16)}`,
            isError,
            isWarn,
            isSuccess,
            segments,
        };
    });
};

export function TerminalBlock({
    command = "",
    output = "",
    isRunning: isRunningProp,
    running,
    exitCode = null,
    durationMs,
    className,
    onStdin,
    onStop,
}: TerminalBlockProps) {
    const isRunning = running ?? isRunningProp ?? false;

    const [copied, setCopied] = useState(false);
    const [showSearch, setShowSearch] = useState(false);
    const [searchQuery, setSearchQuery] = useState("");
    const [stdinValue, setStdinValue] = useState("");
    const [userScrolledUp, setUserScrolledUp] = useState(false);
    const [elapsedMs, setElapsedMs] = useState(durationMs ?? 0);

    const viewportRef = useRef<HTMLDivElement>(null);
    const searchInputRef = useRef<HTMLInputElement>(null);
    const copyTimer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);

    useEffect(() => {
        let interval: ReturnType<typeof setInterval> | undefined;
        const start = Date.now();
        if (isRunning) {
            interval = setInterval(() => {
                setElapsedMs(Date.now() - start);
            }, 100);
        } else {
            if (interval) clearInterval(interval);
            if (durationMs !== undefined) {
                setElapsedMs(durationMs);
            }
        }
        return () => {
            if (interval) clearInterval(interval);
        };
    }, [isRunning, durationMs]);

    useEffect(() => {
        return () => {
            if (copyTimer.current) clearTimeout(copyTimer.current);
        };
    }, []);

    const formattedTime = useMemo(() => {
        const totalSec = Math.max(0, elapsedMs / 1000);
        if (totalSec < 60) return `${totalSec.toFixed(1)}s`;
        const mins = Math.floor(totalSec / 60);
        const secs = (totalSec % 60).toFixed(0);
        return `${mins}m ${secs}s`;
    }, [elapsedMs]);

    const parsedLines = useMemo(() => parseAnsi(output, searchQuery), [output, searchQuery]);

    useEffect(() => {
        if (output && viewportRef.current && !userScrolledUp && !showSearch) {
            viewportRef.current.scrollTop = viewportRef.current.scrollHeight;
        }
    }, [output, userScrolledUp, showSearch]);

    const handleScroll = () => {
        if (!viewportRef.current) return;
        const dist =
            viewportRef.current.scrollHeight -
            viewportRef.current.scrollTop -
            viewportRef.current.clientHeight;
        if (dist > 32) {
            setUserScrolledUp(true);
        } else if (dist <= 8) {
            setUserScrolledUp(false);
        }
    };

    const scrollToBottom = () => {
        if (!viewportRef.current) return;
        viewportRef.current.scrollTo({ top: viewportRef.current.scrollHeight, behavior: "smooth" });
        setUserScrolledUp(false);
    };

    const handleCopy = async () => {
        try {
            const textToCopy = cleanAnsi(output || command);
            await navigator.clipboard.writeText(textToCopy);
            setCopied(true);
            if (copyTimer.current) clearTimeout(copyTimer.current);
            copyTimer.current = setTimeout(() => setCopied(false), 2000);
        } catch (e) {
            console.error("Copy failed", e);
        }
    };

    const handleDownload = () => {
        try {
            const text = cleanAnsi(output || command);
            const blob = new Blob([text], { type: "text/plain;charset=utf-8" });
            const url = URL.createObjectURL(blob);
            const a = document.createElement("a");
            a.href = url;
            const prefix = (command.split(" ")[0] || "terminal").replace(/[^a-zA-Z0-9_-]/g, "_");
            a.download = `${prefix}_${Date.now()}.log`;
            document.body.appendChild(a);
            a.click();
            document.body.removeChild(a);
            URL.revokeObjectURL(url);
        } catch (e) {
            console.error("Download failed", e);
        }
    };

    const toggleSearch = () => {
        setShowSearch((prev) => {
            const next = !prev;
            if (next) {
                setTimeout(() => searchInputRef.current?.focus(), 50);
            } else {
                setSearchQuery("");
            }
            return next;
        });
    };

    const handleSendStdin = (e: React.FormEvent) => {
        e.preventDefault();
        const text = stdinValue.trim();
        if (!text) return;
        onStdin?.(text);
        setStdinValue("");
    };

    return (
        <div className={cn("terminal-card", className)}>
            {/* Terminal Topbar */}
            <div className="terminal-topbar">
                <div className="topbar-left">
                    <div className="terminal-label">
                        <IconTerminal size={13} className="term-icon" />
                        <span className="term-shell">bash</span>
                        {command && (
                            <span className="term-cmd truncate" title={command}>
                                - {command}
                            </span>
                        )}
                    </div>
                </div>

                <div className="topbar-right">
                    {elapsedMs > 0 && (
                        <span className="metric-chip">
                            <IconClock size={11} />
                            <span>{formattedTime}</span>
                        </span>
                    )}

                    {isRunning ? (
                        <>
                            <span className="live-badge">
                                <span className="live-dot" />
                                <span>LIVE</span>
                            </span>
                            {onStop && (
                                <Button
                                    className="stop-proc-btn"
                                    title="Stop process (SIGINT)"
                                    onClick={onStop}
                                >
                                    <IconSquare size={9} fill="currentColor" />
                                    <span>Stop</span>
                                </Button>
                            )}
                        </>
                    ) : exitCode !== null && exitCode !== 0 ? (
                        <span className="exit-status-badge">exit {exitCode}</span>
                    ) : output ? (
                        <span className="lines-count">{parsedLines.length} lines</span>
                    ) : null}

                    {/* Search Toggle */}
                    <Button
                        circle
                        className={cn("tool-btn", showSearch && "active")}
                        title="Search output"
                        onClick={toggleSearch}
                    >
                        <IconSearch size={13} />
                    </Button>

                    {/* Download Log */}
                    <Button
                        circle
                        className="tool-btn"
                        title="Download log (.log)"
                        onClick={handleDownload}
                    >
                        <IconDownload size={13} />
                    </Button>

                    {/* Copy Output */}
                    <Button
                        circle
                        className={cn("tool-btn", copied && "copied")}
                        title={copied ? "Copied" : "Copy output"}
                        aria-label={copied ? "Copied" : "Copy output"}
                        onClick={handleCopy}
                    >
                        {copied ? <IconCheck size={13} /> : <IconCopy size={13} />}
                    </Button>
                </div>
            </div>

            {/* Integrated Search Bar */}
            {showSearch && (
                <div className="terminal-search-bar">
                    <IconSearch size={13} className="search-bar-icon" />
                    <input
                        ref={searchInputRef}
                        type="text"
                        value={searchQuery}
                        onChange={(e) => setSearchQuery(e.target.value)}
                        placeholder="Filter terminal output..."
                        className="search-bar-input"
                    />
                    {searchQuery && (
                        <Button
                            circle
                            className="search-clear-btn"
                            title="Clear search"
                            onClick={() => setSearchQuery("")}
                        >
                            <IconX size={12} />
                        </Button>
                    )}
                </div>
            )}

            {/* Terminal Output Viewport */}
            <div className="terminal-viewport-container">
                <div
                    ref={viewportRef}
                    onScroll={handleScroll}
                    className="terminal-viewport"
                    tabIndex={-1}
                    role="region"
                    aria-label="Terminal log output"
                >
                    {parsedLines.length > 0 ? (
                        parsedLines.map((line) => (
                            <div
                                key={line.id}
                                className={cn(
                                    "term-line",
                                    line.isError && "line-error",
                                    line.isWarn && "line-warn",
                                    line.isSuccess && "line-success"
                                )}
                            >
                                {line.segments.map((seg, sIdx) => (
                                    <span
                                        key={sIdx}
                                        className={cn("term-segment", seg.className)}
                                        style={{
                                            color: seg.color,
                                            fontWeight: seg.bold ? 600 : undefined,
                                        }}
                                    >
                                        {seg.text}
                                    </span>
                                ))}
                            </div>
                        ))
                    ) : (
                        <div className="term-empty">
                            {isRunning
                                ? "Initializing process..."
                                : searchQuery
                                ? "No lines match query."
                                : "<No output>"}
                        </div>
                    )}

                    {isRunning && <span className="terminal-cursor" />}
                </div>

                {userScrolledUp && !showSearch && (
                    <Button
                        primary
                        className="floating-latest-btn"
                        title="Jump to latest output"
                        onClick={scrollToBottom}
                    >
                        <IconArrowDown size={12} />
                        <span>Latest output</span>
                    </Button>
                )}
            </div>

            {/* Live Stdin Input Bar */}
            {isRunning && onStdin && (
                <form onSubmit={handleSendStdin} className="terminal-stdin-bar">
                    <span className="stdin-prompt">$</span>
                    <input
                        type="text"
                        value={stdinValue}
                        onChange={(e) => setStdinValue(e.target.value)}
                        placeholder="Type response for process and press Enter..."
                        className="stdin-input"
                    />
                    <Button
                        primary
                        type="submit"
                        disabled={!stdinValue.trim()}
                        className="stdin-send-btn"
                        title="Send input"
                    >
                        <IconCornerDownLeft size={12} />
                        <span>Send</span>
                    </Button>
                </form>
            )}
        </div>
    );
}

export default TerminalBlock;
