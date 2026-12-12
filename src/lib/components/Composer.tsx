import { useState, useRef, useEffect, useCallback, type ChangeEvent, type KeyboardEvent } from "react";
import { Button } from "./Button";
import { Badge } from "./Badge";
import { Dropdown, type DropdownOption } from "./Dropdown";
import { Spinner } from "./Spinner";
import { ModelSelector, type ModelTier } from "./ModelSelector";
import { IconPaperclip } from "./icons/IconPaperclip";
import { IconArrowUp } from "./icons/IconArrowUp";
import { IconSquare } from "./icons/IconSquare";
import { IconTerminal } from "./icons/IconTerminal";
import { IconSearch } from "./icons/IconSearch";
import { IconX } from "./icons/IconX";
import { IconInfo } from "./icons/IconInfo";
import { cn } from "../utils";

export interface SlashCommand {
    id: string;
    label: string;
    desc?: string;
    icon?: "terminal" | "search" | "clear" | "info" | string;
}

const DEFAULT_SLASH_COMMANDS: SlashCommand[] = [
    { id: "shell", label: "/bash", desc: "Execute a sandboxed shell command", icon: "terminal" },
    { id: "search", label: "/search", desc: "Search the web or knowledge base", icon: "search" },
    { id: "clear", label: "/clear", desc: "Clear active conversation context", icon: "clear" },
    { id: "compact", label: "/compact", desc: "Summarize and compact chat history", icon: "info" },
];

export interface ComposerProps {
    value?: string;
    defaultValue?: string;
    placeholder?: string;
    streaming?: boolean;
    loading?: boolean;
    disabled?: boolean;
    tier?: string;
    modelName?: string;
    tiers?: ModelTier[];
    mode?: string;
    modes?: DropdownOption[];
    tokenCount?: number;
    maxTokens?: number;
    commands?: SlashCommand[];
    slashCommands?: SlashCommand[];
    className?: string;
    onSubmit?: (content: string) => void;
    onStop?: () => void;
    onAttach?: () => void;
    onModelClick?: () => void;
    onChange?: (value: string) => void;
    onTierChange?: (tier: string) => void;
    onModeChange?: (mode: string) => void;
}

export function Composer({
    value: controlledValue,
    defaultValue = "",
    placeholder = "Ask anything, execute commands with /, or search...",
    streaming = false,
    loading = false,
    disabled = false,
    tier = "smart",
    modelName,
    tiers,
    mode,
    modes,
    tokenCount,
    maxTokens,
    commands,
    slashCommands,
    className,
    onSubmit,
    onStop,
    onAttach,
    onModelClick,
    onChange,
    onTierChange,
    onModeChange,
}: ComposerProps) {
    const isStreaming = streaming || loading;
    const effectiveCommands = slashCommands ?? commands ?? DEFAULT_SLASH_COMMANDS;
    const effectiveTier = modelName ?? tier;

    const isControlled = controlledValue !== undefined;
    const [internalValue, setInternalValue] = useState(defaultValue);
    const value = isControlled ? controlledValue : internalValue;
    const prevValueRef = useRef(value);

    const [showSlashMenu, setShowSlashMenu] = useState(false);
    const [slashOptions, setSlashOptions] = useState<SlashCommand[]>([]);
    const [selectedIndex, setSelectedIndex] = useState(0);
    const [slashLineStart, setSlashLineStart] = useState(0);
    const [isExpanded, setIsExpanded] = useState(false);
    const isExpandedRef = useRef(false);

    const textareaRef = useRef<HTMLTextAreaElement>(null);
    const composerRootRef = useRef<HTMLDivElement>(null);
    const commandTimer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
    const resizeRafRef = useRef<number | null>(null);

    const updateExpansion = useCallback((text: string) => {
        if (!text) {
            if (isExpandedRef.current) {
                isExpandedRef.current = false;
                setIsExpanded(false);
            }
            if (textareaRef.current) {
                textareaRef.current.style.height = "";
            }
            return;
        }

        const hasNewline = text.includes("\n");

        // Fast-path for single-line typing: avoids all DOM reading and layout thrashing
        if (!hasNewline && text.length < 45) {
            if (isExpandedRef.current) {
                isExpandedRef.current = false;
                setIsExpanded(false);
            }
            if (textareaRef.current) {
                textareaRef.current.style.height = "";
            }
            return;
        }

        // Multiline if explicit newline
        if (hasNewline) {
            if (!isExpandedRef.current) {
                isExpandedRef.current = true;
                setIsExpanded(true);
            }
            return;
        }

        // Check if long single-paragraph text wrapped beyond 1 line using RAF (decoupled from keydown)
        if (resizeRafRef.current) cancelAnimationFrame(resizeRafRef.current);
        resizeRafRef.current = requestAnimationFrame(() => {
            if (!textareaRef.current) return;
            const scrollH = textareaRef.current.scrollHeight;
            const multiline = scrollH > 36;
            if (multiline !== isExpandedRef.current) {
                isExpandedRef.current = multiline;
                setIsExpanded(multiline);
            }
        });
    }, []);

    useEffect(() => {
        // Only run when value changes externally from parent, preventing duplicate runs during typing
        if (prevValueRef.current !== value) {
            prevValueRef.current = value;
            updateExpansion(value);
        }
    }, [value, updateExpansion]);

    useEffect(() => {
        return () => {
            if (commandTimer.current) clearTimeout(commandTimer.current);
            if (resizeRafRef.current) cancelAnimationFrame(resizeRafRef.current);
        };
    }, []);

    const checkSlashCommand = (currentText: string) => {
        // Fast-path: if text does not contain '/', slash command menu cannot be open
        if (!currentText.includes("/")) {
            if (showSlashMenu) setShowSlashMenu(false);
            return;
        }

        if (!textareaRef.current) return;
        const cursorPos = textareaRef.current.selectionStart || 0;
        const textUpToCursor = currentText.slice(0, cursorPos);
        const lines = textUpToCursor.split("\n");
        const currentLine = lines[lines.length - 1] || "";

        if (currentLine.startsWith("/")) {
            const filter = currentLine.toLowerCase();
            const filtered = effectiveCommands.filter((c) =>
                c.label.toLowerCase().startsWith(filter)
            );
            if (filtered.length > 0) {
                setSlashOptions(filtered);
                setSelectedIndex(0);
                setSlashLineStart(textUpToCursor.lastIndexOf(currentLine));
                setShowSlashMenu(true);
                return;
            }
        }
        setShowSlashMenu(false);
    };

    const applyCommand = (cmd: SlashCommand) => {
        if (!textareaRef.current) return;
        const cursorPos = textareaRef.current.selectionStart || 0;
        const before = value.slice(0, slashLineStart);
        const after = value.slice(cursorPos);
        const replacement = cmd.label + " ";
        const nextVal = before + replacement + after;
        prevValueRef.current = nextVal;
        if (!isControlled) {
            setInternalValue(nextVal);
        }
        onChange?.(nextVal);
        setShowSlashMenu(false);

        if (commandTimer.current) clearTimeout(commandTimer.current);
        commandTimer.current = setTimeout(() => {
            if (textareaRef.current) {
                const newPos = before.length + replacement.length;
                textareaRef.current.selectionStart = newPos;
                textareaRef.current.selectionEnd = newPos;
                textareaRef.current.focus();
                updateExpansion(nextVal);
            }
        }, 0);
    };

    const handleInputChange = (e: ChangeEvent<HTMLTextAreaElement>) => {
        const nextVal = e.target.value;
        prevValueRef.current = nextVal;
        if (!isControlled) {
            setInternalValue(nextVal);
        }
        onChange?.(nextVal);
        updateExpansion(nextVal);
        checkSlashCommand(nextVal);
    };

    const submit = () => {
        const text = value.trim();
        if (!text || isStreaming || disabled) return;
        onSubmit?.(text);
        prevValueRef.current = "";
        if (!isControlled) {
            setInternalValue("");
        }
        onChange?.("");
        setShowSlashMenu(false);
        isExpandedRef.current = false;
        setIsExpanded(false);
        if (textareaRef.current) {
            textareaRef.current.style.height = "";
        }
    };

    const handleKeydown = (e: KeyboardEvent<HTMLTextAreaElement>) => {
        if (showSlashMenu && slashOptions.length > 0) {
            if (e.key === "ArrowDown") {
                e.preventDefault();
                setSelectedIndex((prev) => (prev + 1) % slashOptions.length);
                return;
            }
            if (e.key === "ArrowUp") {
                e.preventDefault();
                setSelectedIndex((prev) => (prev - 1 + slashOptions.length) % slashOptions.length);
                return;
            }
            if (e.key === "Enter" || e.key === "Tab") {
                e.preventDefault();
                applyCommand(slashOptions[selectedIndex]);
                return;
            }
            if (e.key === "Escape") {
                e.preventDefault();
                setShowSlashMenu(false);
                return;
            }
        }

        if (e.key === "Enter" && !e.shiftKey) {
            e.preventDefault();
            submit();
        }
    };

    useEffect(() => {
        const handlePointerDown = (e: MouseEvent) => {
            if (!showSlashMenu) return;
            const target = e.target as Node;
            if (composerRootRef.current && !composerRootRef.current.contains(target)) {
                setShowSlashMenu(false);
            }
        };
        window.addEventListener("pointerdown", handlePointerDown);
        return () => window.removeEventListener("pointerdown", handlePointerDown);
    }, [showSlashMenu]);

    const hasTools = Boolean(
        effectiveTier ||
        (modes && modes.length > 0) ||
        tokenCount !== undefined ||
        maxTokens !== undefined ||
        isStreaming
    );

    return (
        <div ref={composerRootRef} className={cn("composer-root", className)}>
            {showSlashMenu && slashOptions.length > 0 && (
                <div className="slash-menu" role="listbox" aria-label="Available slash commands">
                    {slashOptions.map((opt, idx) => {
                        const isSelected = idx === selectedIndex;
                        return (
                            <button
                                key={opt.id}
                                type="button"
                                role="option"
                                aria-selected={isSelected}
                                onClick={() => applyCommand(opt)}
                                onMouseEnter={() => setSelectedIndex(idx)}
                                className={cn("slash-item", isSelected && "selected")}
                            >
                                <div className="slash-icon">
                                    {opt.icon === "terminal" ? (
                                        <IconTerminal size={14} />
                                    ) : opt.icon === "search" ? (
                                        <IconSearch size={14} />
                                    ) : opt.icon === "clear" ? (
                                        <IconX size={14} />
                                    ) : (
                                        <IconInfo size={14} />
                                    )}
                                </div>
                                <div className="slash-text">
                                    <span className="slash-label font-mono">{opt.label}</span>
                                    {opt.desc && <span className="slash-desc">{opt.desc}</span>}
                                </div>
                            </button>
                        );
                    })}
                </div>
            )}

            <div
                className={cn(
                    "composer-container",
                    isExpanded && "is-expanded",
                    onAttach && "has-leading"
                )}
            >
                {onAttach && (
                    <div className="composer-leading">
                        <Button
                            circle
                            transparent
                            className="composer-action-btn"
                            title="Attach file or context"
                            aria-label="Attach file"
                            onClick={onAttach}
                            disabled={disabled}
                        >
                            <IconPaperclip size={18} />
                        </Button>
                    </div>
                )}

                <textarea
                    ref={textareaRef}
                    value={value}
                    placeholder={placeholder}
                    disabled={disabled}
                    rows={1}
                    onChange={handleInputChange}
                    onKeyDown={handleKeydown}
                    className="composer-textarea"
                    aria-label="Prompt input"
                />

                {hasTools && (
                    <div className="composer-tools">
                        {onModelClick ? (
                            <button
                                type="button"
                                className="model-selector-btn"
                                onClick={onModelClick}
                                disabled={disabled}
                            >
                                <Badge variant="accent">{effectiveTier}</Badge>
                            </button>
                        ) : effectiveTier ? (
                            <ModelSelector
                                tier={effectiveTier}
                                tiers={tiers}
                                disabled={disabled}
                                onChange={onTierChange}
                            />
                        ) : null}
                        {modes && modes.length > 0 && (
                            <Dropdown
                                pill
                                small
                                placement="top"
                                options={modes}
                                value={mode}
                                disabled={disabled}
                                onChange={onModeChange}
                                aria-label="Execution Mode"
                            />
                        )}
                        {(tokenCount !== undefined || maxTokens !== undefined) && (
                            <Badge variant="mono" className="composer-token-badge">
                                {tokenCount !== undefined ? `${tokenCount}` : ""}{maxTokens ? ` / ${maxTokens}` : ""} tok
                            </Badge>
                        )}
                        {isStreaming && (
                            <div className="streaming-indicator">
                                <Spinner size={13} />
                                <span className="streaming-text font-mono">Thinking...</span>
                            </div>
                        )}
                    </div>
                )}

                <div className="composer-trailing">
                    {isStreaming ? (
                        <Button
                            circle
                            primary
                            className="composer-send-btn is-streaming"
                            title="Stop generation"
                            aria-label="Stop generation"
                            onClick={onStop}
                        >
                            <IconSquare size={13} fill="currentColor" />
                        </Button>
                    ) : (
                        <Button
                            circle
                            primary
                            className={cn(
                                "composer-send-btn",
                                value.trim() ? "is-active" : "is-idle"
                            )}
                            title="Send message (Enter)"
                            aria-label="Send message"
                            disabled={!value.trim() || disabled}
                            onClick={submit}
                        >
                            <IconArrowUp size={18} />
                        </Button>
                    )}
                </div>
            </div>
        </div>
    );
}

export default Composer;
