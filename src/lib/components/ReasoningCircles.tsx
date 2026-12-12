import { useState } from "react";
import { cn } from "../utils";

export type ReasoningLevel = "off" | "low" | "medium" | "high" | "max";

export interface ReasoningCirclesProps {
    level?: ReasoningLevel;
    defaultLevel?: ReasoningLevel;
    levels?: ReasoningLevel[];
    disabled?: boolean;
    className?: string;
    onChange?: (level: ReasoningLevel) => void;
}

export function ReasoningCircles({
    level: controlledLevel,
    defaultLevel = "medium",
    levels = ["low", "medium", "high", "max"],
    disabled = false,
    className,
    onChange,
}: ReasoningCirclesProps) {
    const isControlled = controlledLevel !== undefined;
    const [internalLevel, setInternalLevel] = useState<ReasoningLevel>(defaultLevel);
    const level = isControlled ? controlledLevel : internalLevel;

    const activeIndex = levels.indexOf(level);

    const setLevel = (lvl: ReasoningLevel) => {
        if (disabled) return;
        const next = level === lvl ? "off" : lvl;
        if (!isControlled) {
            setInternalLevel(next);
        }
        onChange?.(next);
    };

    return (
        <div
            className={cn("reasoning-circles", className)}
            title={level === "off" ? "Reasoning effort: Off" : `Reasoning effort: ${level}`}
            aria-label="Reasoning Effort"
        >
            {levels.map((lvl, idx) => {
                const isActive = activeIndex !== -1 && idx <= activeIndex;
                const isCurrent = idx === activeIndex;
                const dist = activeIndex - idx;

                return (
                    <button
                        key={lvl}
                        type="button"
                        disabled={disabled}
                        onClick={() => setLevel(lvl)}
                        className={cn(
                            "circle-dot",
                            isActive && "active",
                            isCurrent && "current",
                            dist === 1 && "dist-1",
                            dist === 2 && "dist-2",
                            dist >= 3 && "dist-3"
                        )}
                        title={`Reasoning: ${lvl}`}
                        aria-label={`Set reasoning to ${lvl}`}
                    />
                );
            })}
        </div>
    );
}

export default ReasoningCircles;
