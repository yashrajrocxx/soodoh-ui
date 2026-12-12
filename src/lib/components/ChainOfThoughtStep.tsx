import { useState, useEffect, useRef, type ReactNode } from "react";
import { IconChevronDown } from "./icons/IconChevronDown";
import { IconCheck } from "./icons/IconCheck";
import { IconBang } from "./icons/IconBang";
import { Spinner } from "./Spinner";
import { cn } from "../utils";

export type ChainOfThoughtStatus = "idle" | "running" | "done" | "error";

export interface ChainOfThoughtStepProps {
    title: ReactNode;
    subtitle?: ReactNode;
    open?: boolean;
    defaultOpen?: boolean;
    active?: boolean;
    status?: ChainOfThoughtStatus;
    duration?: string;
    /**
     * Whether to show the duration badge on the right. Defaults to false.
     */
    showDuration?: boolean;
    /**
     * Whether to show the right-aligned chevron toggle icon. Defaults to false.
     */
    showChevron?: boolean;
    isLast?: boolean;
    icon?: ReactNode;
    children?: ReactNode;
    className?: string;
    onToggle?: (isOpen: boolean) => void;
    /**
     * Whether to automatically collapse the step when it transitions from running to done.
     * Defaults to true.
     */
    autoCollapseOnDone?: boolean;
}

export function ChainOfThoughtStep({
    title,
    subtitle,
    open: controlledOpen,
    defaultOpen = false,
    active = false,
    status = "idle",
    duration,
    showDuration = false,
    showChevron = false,
    isLast = false,
    icon,
    children,
    className,
    onToggle,
    autoCollapseOnDone = true,
}: ChainOfThoughtStepProps) {
    const isControlled = controlledOpen !== undefined;
    const [internalOpen, setInternalOpen] = useState(defaultOpen);
    const isOpen = isControlled ? controlledOpen : internalOpen;

    const prevActiveRef = useRef(active);
    const prevStatusRef = useRef(status);

    useEffect(() => {
        const wasRunning = prevActiveRef.current || prevStatusRef.current === "running";
        const isNowRunning = active || status === "running";
        const isNowDone = status === "done";

        if (isNowRunning && !isOpen) {
            if (!isControlled) setInternalOpen(true);
            onToggle?.(true);
        } else if (autoCollapseOnDone && wasRunning && isNowDone && isOpen) {
            if (!isControlled) setInternalOpen(false);
            onToggle?.(false);
        }

        prevActiveRef.current = active;
        prevStatusRef.current = status;
    }, [active, status, isControlled, isOpen, onToggle, autoCollapseOnDone]);

    const isRunning = active || status === "running";
    const hasChildren = Boolean(children);

    const toggle = () => {
        if (!hasChildren) return;
        const next = !isOpen;
        if (!isControlled) {
            setInternalOpen(next);
        }
        onToggle?.(next);
    };

    const handleKeyDown = (e: React.KeyboardEvent) => {
        if (hasChildren && (e.key === "Enter" || e.key === " ")) {
            e.preventDefault();
            toggle();
        }
    };

    return (
        <div
            className={cn(
                "cot-step-root",
                isLast && "is-last",
                isRunning && "is-running",
                status && `status-${status}`,
                isOpen && "is-open",
                hasChildren && "has-children",
                className
            )}
        >
            {/* Continuous vertical connector rail */}
            {!isLast && <div className="cot-step-rail" aria-hidden="true" />}

            <div
                className={cn("cot-trigger", hasChildren && "is-clickable")}
                onClick={toggle}
                onKeyDown={handleKeyDown}
                role={hasChildren ? "button" : undefined}
                tabIndex={hasChildren ? 0 : undefined}
                aria-expanded={hasChildren ? isOpen : undefined}
            >
                {/* Node status icon - ALWAYS preserved on the left */}
                <div className="cot-node-container" aria-hidden="true">
                    {icon ? (
                        <span className="cot-custom-icon">{icon}</span>
                    ) : isRunning ? (
                        <span className="cot-node-spinner">
                            <Spinner size={12} />
                        </span>
                    ) : status === "done" ? (
                        <span className="cot-node-check">
                            <IconCheck size={11} strokeWidth={2.5} />
                        </span>
                    ) : status === "error" ? (
                        <span className="cot-node-error">
                            <IconBang size={11} strokeWidth={2.5} />
                        </span>
                    ) : (
                        <span className="cot-node-idle">
                            <span className="cot-idle-dot" />
                        </span>
                    )}
                </div>

                {/* Step Title & optional subtitle */}
                <div className="cot-title-wrap">
                    <span className="cot-title">{title}</span>
                    {subtitle && <span className="cot-subtitle">{subtitle}</span>}
                </div>

                {/* Optional step duration / badge - only shown when explicitly enabled */}
                {showDuration && duration && (
                    <span className="cot-step-duration font-mono">{duration}</span>
                )}

                {/* Right-aligned chevron toggle - only shown when explicitly enabled */}
                {showChevron && hasChildren && (
                    <span className={cn("cot-chevron", isOpen && "rotated")} aria-hidden="true">
                        <IconChevronDown size={14} />
                    </span>
                )}
            </div>

            {/* GPU-accelerated CSS Grid collapsible container */}
            <div className={cn("cot-body-wrapper", isOpen && "open")}>
                <div className="cot-body-inner">
                    {children && <div className="cot-body-content">{children}</div>}
                </div>
            </div>
        </div>
    );
}

export default ChainOfThoughtStep;
