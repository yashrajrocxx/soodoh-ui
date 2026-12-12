import type { HTMLAttributes, ReactNode } from "react";
import { cn } from "../utils";

export interface BadgeProps extends HTMLAttributes<HTMLSpanElement> {
    children?: ReactNode;
    variant?: "default" | "accent" | "soft" | "success" | "warning" | "error" | "outline" | "mono";
    dot?: boolean;
    pulse?: boolean;
    className?: string;
}

export function Badge({
    children,
    variant = "default",
    dot = false,
    pulse = false,
    className,
    ...rest
}: BadgeProps) {
    return (
        <span className={cn("pill-badge", variant, className)} {...rest}>
            {dot && <span className={cn("status-dot", pulse && "pulsing")} />}
            {children}
        </span>
    );
}

export default Badge;
