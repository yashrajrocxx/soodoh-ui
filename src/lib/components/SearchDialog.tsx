import { useState, useEffect, useRef, useMemo, type ReactNode } from "react";
import { Button } from "./Button";
import { IconSearch } from "./icons/IconSearch";
import { IconX } from "./icons/IconX";
import { IconArrowRight } from "./icons/IconArrowRight";
import { cn } from "../utils";

export interface SearchItem {
    id: string;
    title: string;
    description?: string;
    category?: string;
    timestamp?: number | string | Date;
}

export interface SearchDialogProps {
    open?: boolean;
    items?: SearchItem[];
    placeholder?: string;
    emptyMessage?: string;
    enableShortcut?: boolean;
    className?: string;
    onClose?: () => void;
    onSelect?: (item: SearchItem) => void;
    itemSnippet?: (item: SearchItem, isSelected: boolean) => ReactNode;
}

export function SearchDialog({
    open = false,
    items = [],
    placeholder = "Search anything... (type to filter)",
    emptyMessage = "No matching items found.",
    enableShortcut = true,
    className,
    onClose,
    onSelect,
    itemSnippet,
}: SearchDialogProps) {
    const [isOpen, setIsOpen] = useState(open);
    const [query, setQuery] = useState("");
    const [selectedIndex, setSelectedIndex] = useState(0);
    const inputRef = useRef<HTMLInputElement>(null);
    const focusTimer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);

    useEffect(() => {
        setIsOpen(open);
    }, [open]);

    useEffect(() => {
        if (isOpen) {
            setQuery("");
            setSelectedIndex(0);
            if (focusTimer.current) clearTimeout(focusTimer.current);
            focusTimer.current = setTimeout(() => inputRef.current?.focus(), 50);
        }
    }, [isOpen]);

    useEffect(() => {
        return () => {
            if (focusTimer.current) clearTimeout(focusTimer.current);
        };
    }, []);

    const formatTime = (ts: number | string | Date) => {
        const time = typeof ts === "number" ? ts : new Date(ts).getTime();
        const diff = Date.now() - time;
        const day = 24 * 60 * 60 * 1000;
        if (diff < day) return "Today";
        if (diff < 2 * day) return "Yesterday";
        if (diff < 7 * day) return `${Math.floor(diff / day)}d ago`;
        return new Date(ts).toLocaleDateString(undefined, { month: "short", day: "numeric" });
    };

    const filteredItems = useMemo(() => {
        const q = query.trim().toLowerCase();
        if (!q) return items.slice(0, 10);
        return items
            .filter((it) => {
                const titleMatch = it.title.toLowerCase().includes(q);
                const descMatch = it.description ? it.description.toLowerCase().includes(q) : false;
                const catMatch = it.category ? it.category.toLowerCase().includes(q) : false;
                return titleMatch || descMatch || catMatch;
            })
            .slice(0, 20);
    }, [query, items]);

    useEffect(() => {
        if (filteredItems.length > 0 && selectedIndex >= filteredItems.length) {
            setSelectedIndex(0);
        }
    }, [filteredItems.length, selectedIndex]);

    const handleClose = () => {
        setIsOpen(false);
        onClose?.();
    };

    const handleSelect = (item: SearchItem) => {
        setIsOpen(false);
        onSelect?.(item);
    };

    useEffect(() => {
        if (!enableShortcut) return;
        const handleGlobalKeyDown = (e: KeyboardEvent) => {
            if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
                e.preventDefault();
                setIsOpen((prev) => {
                    const next = !prev;
                    if (!next) onClose?.();
                    return next;
                });
            }
        };
        window.addEventListener("keydown", handleGlobalKeyDown);
        return () => window.removeEventListener("keydown", handleGlobalKeyDown);
    }, [enableShortcut, onClose]);

    const handleKeyDown = (e: React.KeyboardEvent) => {
        if (e.key === "Escape") {
            e.preventDefault();
            handleClose();
            return;
        }
        if (filteredItems.length === 0) return;

        if (e.key === "ArrowDown") {
            e.preventDefault();
            setSelectedIndex((selectedIndex + 1) % filteredItems.length);
        } else if (e.key === "ArrowUp") {
            e.preventDefault();
            setSelectedIndex((selectedIndex - 1 + filteredItems.length) % filteredItems.length);
        } else if (e.key === "Enter") {
            e.preventDefault();
            const chosen = filteredItems[selectedIndex];
            if (chosen) {
                handleSelect(chosen);
            }
        }
    };

    if (!isOpen) return null;

    return (
        <div className="soodoh-search-backdrop" onClick={handleClose}>
            <div
                className={cn("soodoh-search-palette", className)}
                onClick={(e) => e.stopPropagation()}
                onKeyDown={handleKeyDown}
                role="dialog"
                aria-modal="true"
                aria-label="Search Dialog"
                tabIndex={-1}
            >
                {/* Header search row */}
                <div className="search-input-row">
                    <span className="search-icon-wrap" aria-hidden="true">
                        <IconSearch size={16} />
                    </span>

                    <input
                        ref={inputRef}
                        value={query}
                        onChange={(e) => {
                            setQuery(e.target.value);
                            setSelectedIndex(0);
                        }}
                        placeholder={placeholder}
                        className="search-input"
                        type="text"
                        autoComplete="off"
                        spellCheck="false"
                    />

                    <div className="esc-badge-wrap">
                        <kbd className="esc-kbd">ESC</kbd>
                        <Button
                            circle
                            transparent
                            onClick={handleClose}
                            title="Close (Esc)"
                            aria-label="Close"
                            className="search-close-btn"
                        >
                            <IconX size={15} />
                        </Button>
                    </div>
                </div>

                {/* Items list */}
                <div className="search-results-list" role="listbox">
                    {filteredItems.length === 0 ? (
                        <div className="search-empty-state">{emptyMessage}</div>
                    ) : (
                        filteredItems.map((item, idx) => {
                            const isSelected = idx === selectedIndex;
                            return (
                                <button
                                    key={item.id}
                                    type="button"
                                    className={cn("search-result-item", isSelected && "is-selected")}
                                    role="option"
                                    aria-selected={isSelected}
                                    onClick={() => handleSelect(item)}
                                    onMouseEnter={() => setSelectedIndex(idx)}
                                >
                                    {itemSnippet ? (
                                        itemSnippet(item, isSelected)
                                    ) : (
                                        <>
                                            <div className="item-icon-box" aria-hidden="true">
                                                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                                                    <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z" />
                                                </svg>
                                            </div>
                                            <div className="item-content-wrap">
                                                <div className="item-header-line">
                                                    <span className="item-title">{item.title}</span>
                                                    {item.timestamp && (
                                                        <span className="item-time">{formatTime(item.timestamp)}</span>
                                                    )}
                                                </div>
                                                {item.description && <p className="item-desc">{item.description}</p>}
                                            </div>
                                            {isSelected && (
                                                <span className="select-indicator" aria-hidden="true">
                                                    <IconArrowRight size={13} />
                                                </span>
                                            )}
                                        </>
                                    )}
                                </button>
                            );
                        })
                    )}
                </div>

                {/* Footer navigation hints */}
                <div className="search-footer-bar">
                    <div className="footer-hint">
                        <kbd className="mini-kbd">↑</kbd><kbd className="mini-kbd">↓</kbd>
                        <span>navigate</span>
                    </div>
                    <div className="footer-hint">
                        <kbd className="mini-kbd">↵</kbd>
                        <span>select</span>
                    </div>
                    <div className="footer-hint">
                        <kbd className="mini-kbd">esc</kbd>
                        <span>close</span>
                    </div>
                </div>
            </div>
        </div>
    );
}

export default SearchDialog;
