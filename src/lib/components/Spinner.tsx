import type { HTMLAttributes } from "react";
import { IconLoader } from "./icons/IconLoader";
import { cn } from "../utils";

export interface SpinnerProps extends HTMLAttributes<HTMLDivElement> {
    size?: number | string;
    accent?: boolean;
    color?: string;
    className?: string;
}

export function Spinner({
    size = 24,
    accent = false,
    color,
    className,
    style,
    ...rest
}: SpinnerProps) {
    const dimension = typeof size === "number" ? `${size}px` : size;
    return (
        <div
            className={cn("spinner", accent && "accent", className)}
            style={{
                ...style,
                ["--size" as any]: dimension,
                color: color ?? (accent ? "var(--accent)" : undefined),
            }}
            role="status"
            aria-label="Loading"
            {...rest}
        >
            <IconLoader />
        </div>
    );
}

export default Spinner;
