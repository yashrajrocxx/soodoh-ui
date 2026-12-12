import type { HTMLAttributes } from "react";
import { cn } from "../utils";

export interface ThinkingOrbProps extends HTMLAttributes<HTMLDivElement> {
    thinking?: boolean;
    label?: string;
    size?: number | string;
    speed?: number;
    state?: string;
    className?: string;
}

export function ThinkingOrb({
    thinking = true,
    label,
    size = 18,
    speed = 1,
    state = "thinking",
    className,
    style,
    ...rest
}: ThinkingOrbProps) {
    if (thinking === false) return null;

    const dimension = typeof size === "number" ? `${size}px` : size;
    const pulseDuration = `${2.2 / speed}s`;
    const spinDuration = `${1.4 / speed}s`;
    const accessibleLabel = label ?? `${state}…`;

    return (
        <div
            role="img"
            aria-label={accessibleLabel}
            className={cn("thinking-orb-root", className)}
            style={{ width: dimension, height: dimension, ...style }}
            {...rest}
        >
            {/* Soft breathing ambient glow */}
            <span
                className="orb-ambient-glow"
                style={{ animationDuration: pulseDuration }}
            />

            {/* Fluid morphing nucleus */}
            <span
                className="orb-nucleus"
                style={{ animationDuration: spinDuration }}
            />

            {/* Radiant center spark */}
            <span className="orb-spark" />
        </div>
    );
}

export default ThinkingOrb;
