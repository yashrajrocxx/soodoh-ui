import {
    Children,
    cloneElement,
    isValidElement,
    useState,
    type HTMLAttributes,
    type ReactNode,
} from "react";
import { IconChevronDown } from "./icons/IconChevronDown";
import { IconBrain } from "./icons/IconBrain";
import { cn } from "../utils";

export interface ChainOfThoughtProps extends Omit<HTMLAttributes<HTMLDivElement>, "title" | "onToggle"> {
    children?: ReactNode;
    className?: string;
    /**
     * Header title (e.g. "Thought for 1.4s" or "Reasoning Chain")
     */
    title?: ReactNode;
    /**
     * Optional header badge or duration string (e.g. "3 steps · 1.4s")
     */
    badge?: ReactNode;
    /**
     * Optional header icon (defaults to subtle IconBrain)
     */
    icon?: ReactNode;
    /**
     * Whether the entire reasoning block is collapsible.
     * Defaults to true when title or badge is provided.
     */
    collapsible?: boolean;
    /**
     * Default open state when collapsible
     * Defaults to true
     */
    defaultOpen?: boolean;
    /**
     * Controlled open state
     */
    open?: boolean;
    /**
     * Callback when toggled
     */
    onToggle?: (open: boolean) => void;
    /**
     * Legacy border wrapper flag - renders subtle sovereign hairline without heavy background
     */
    bordered?: boolean;
    /**
     * When true or when title and badge are omitted, renders the chain directly
     * on the canvas as bare, seamless steps without an outer collapsing accordion.
     */
    bare?: boolean;
}

export function ChainOfThought({
    children,
    className,
    title,
    badge,
    icon,
    collapsible,
    defaultOpen = true,
    open: controlledOpen,
    onToggle,
    bordered = false,
    bare = false,
    ...rest
}: ChainOfThoughtProps) {
    const isControlled = controlledOpen !== undefined;
    const [internalOpen, setInternalOpen] = useState(defaultOpen);
    const isOpen = isControlled ? controlledOpen : internalOpen;

    const hasHeader = Boolean(title || badge) && !bare;
    const isCollapsible = collapsible ?? hasHeader;

    const toggleOpen = () => {
        if (!isCollapsible) return;
        const next = !isOpen;
        if (!isControlled) {
            setInternalOpen(next);
        }
        onToggle?.(next);
    };

    const validChildren = Children.toArray(children).filter(isValidElement);
    const count = validChildren.length;

    // Bare canvas presentation - no enclosing accordion, renders directly on main canvas
    if (!hasHeader) {
        return (
            <div
                className={cn(
                    "cot-tree-container",
                    "is-bare",
                    className
                )}
                {...rest}
            >
                <div className="cot-steps-list">
                    {validChildren.map((child, index) => {
                        const isLast = index === count - 1;
                        return cloneElement(child as React.ReactElement<{ isLast?: boolean }>, {
                            isLast: (child as React.ReactElement<{ isLast?: boolean }>).props.isLast ?? isLast,
                        });
                    })}
                </div>
            </div>
        );
    }

    return (
        <div
            className={cn(
                "cot-tree-container",
                bordered && "is-bordered",
                isOpen && "is-open",
                className
            )}
            {...rest}
        >
            <div className="cot-header-row">
                <button
                    type="button"
                    className={cn("cot-header-trigger", isCollapsible && "is-clickable")}
                    onClick={toggleOpen}
                    aria-expanded={isCollapsible ? isOpen : undefined}
                >
                    <span className="cot-header-icon" aria-hidden="true">
                        {icon ?? <IconBrain size={14} />}
                    </span>

                    <span className="cot-header-title">
                        {title ?? "Reasoning"}
                    </span>

                    {badge && (
                        <span className="cot-header-badge font-mono">
                            {badge}
                        </span>
                    )}

                    {isCollapsible && (
                        <span
                            className={cn("cot-header-chevron", isOpen && "rotated")}
                            aria-hidden="true"
                        >
                            <IconChevronDown size={14} />
                        </span>
                    )}
                </button>
            </div>

            {/* Collapsible Steps list with GPU-accelerated CSS Grid */}
            <div className={cn("cot-steps-wrapper", (!isCollapsible || isOpen) && "open")}>
                <div className="cot-steps-inner">
                    <div className="cot-steps-list">
                        {validChildren.map((child, index) => {
                            const isLast = index === count - 1;
                            return cloneElement(child as React.ReactElement<{ isLast?: boolean }>, {
                                isLast: (child as React.ReactElement<{ isLast?: boolean }>).props.isLast ?? isLast,
                            });
                        })}
                    </div>
                </div>
            </div>
        </div>
    );
}

export default ChainOfThought;
