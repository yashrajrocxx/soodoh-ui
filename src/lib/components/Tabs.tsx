import { useState, useRef, type ElementType } from "react";
import { cn } from "../utils";

export interface TabItem {
    id: string;
    label: string;
    icon?: ElementType<{ size?: number | string; className?: string }>;
    badge?: string | number;
    disabled?: boolean;
}

export interface TabsProps {
    value?: string;
    selected?: string;
    defaultValue?: string;
    items?: TabItem[];
    pill?: boolean;
    small?: boolean;
    disabled?: boolean;
    className?: string;
    onChange?: (id: string) => void;
}

export function Tabs({
    value: controlledValue,
    selected: controlledSelected,
    defaultValue,
    items = [],
    pill = false,
    small = false,
    disabled = false,
    className,
    onChange,
}: TabsProps) {
    const controlled = controlledValue ?? controlledSelected;
    const isControlled = controlled !== undefined;
    const [internalValue, setInternalValue] = useState(
        defaultValue ?? (items.length > 0 ? items[0].id : "")
    );
    const currentValue = isControlled ? controlled : internalValue;

    const tabListRef = useRef<HTMLDivElement>(null);

    const selectTab = (id: string, itemDisabled?: boolean) => {
        if (disabled || itemDisabled) return;
        if (!isControlled) {
            setInternalValue(id);
        }
        onChange?.(id);
    };

    const handleKeydown = (e: React.KeyboardEvent, index: number) => {
        if (disabled || items.length === 0) return;

        let nextIndex = index;
        if (e.key === "ArrowRight") {
            e.preventDefault();
            nextIndex = (index + 1) % items.length;
        } else if (e.key === "ArrowLeft") {
            e.preventDefault();
            nextIndex = (index - 1 + items.length) % items.length;
        } else if (e.key === "Home") {
            e.preventDefault();
            nextIndex = 0;
        } else if (e.key === "End") {
            e.preventDefault();
            nextIndex = items.length - 1;
        } else {
            return;
        }

        const nextItem = items[nextIndex];
        if (nextItem && !nextItem.disabled) {
            selectTab(nextItem.id);
            if (tabListRef.current) {
                const buttons = tabListRef.current.querySelectorAll<HTMLButtonElement>("button[role='tab']");
                buttons[nextIndex]?.focus();
            }
        }
    };

    return (
        <div
            ref={tabListRef}
            role="tablist"
            className={cn(
                "soodoh-tabs",
                pill ? "pill" : "squary",
                small && "small",
                disabled && "disabled",
                className
            )}
        >
            {items.map((item, idx) => {
                const isSelected = item.id === currentValue;
                const isDisabled = disabled || item.disabled;
                const IconComp = item.icon;

                return (
                    <button
                        key={item.id}
                        type="button"
                        role="tab"
                        aria-selected={isSelected}
                        tabIndex={isSelected ? 0 : -1}
                        disabled={isDisabled}
                        className={cn(
                            "tab-button",
                            isSelected && "selected",
                            isDisabled && "disabled"
                        )}
                        onClick={() => selectTab(item.id, item.disabled)}
                        onKeyDown={(e) => handleKeydown(e, idx)}
                    >
                        {IconComp && (
                            <span className="tab-icon">
                                <IconComp size={small ? 12 : 14} />
                            </span>
                        )}
                        <span className="tab-label">{item.label}</span>
                        {item.badge !== undefined && (
                            <span className="tab-badge">{item.badge}</span>
                        )}
                    </button>
                );
            })}
        </div>
    );
}

export default Tabs;
