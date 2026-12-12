import type { SVGProps } from "react";
import { cn } from "../utils";

export interface SoodohSparkleProps extends SVGProps<SVGSVGElement> {
    size?: number | string;
    animated?: boolean;
    className?: string;
}

export function SoodohSparkle({
    size = 14,
    animated = false,
    className,
    ...rest
}: SoodohSparkleProps) {
    const dimension = typeof size === "number" ? `${size}px` : size;

    return (
        <svg
            width={dimension}
            height={dimension}
            viewBox="0 0 32 32"
            className={cn("soodoh-sparkle", animated && "is-animated", className)}
            aria-hidden="true"
            {...rest}
        >
            <g fill="currentColor">
                {/* Cardinal rays */}
                <path d="M16 0 L18 15 L16 16 L14 15 Z" />
                <path d="M16 32 L18 17 L16 16 L14 17 Z" />
                <path d="M0 16 L15 14 L16 16 L15 18 Z" />
                <path d="M32 16 L17 14 L16 16 L17 18 Z" />
                {/* Diagonal rays */}
                <g opacity="0.85">
                    <path d="M4 4 L13.5 13 L16 16 L13 13.5 Z" />
                    <path d="M28 4 L18.5 13 L16 16 L19 13.5 Z" />
                    <path d="M4 28 L13.5 19 L16 16 L13 18.5 Z" />
                    <path d="M28 28 L18.5 19 L16 16 L19 18.5 Z" />
                </g>
            </g>
        </svg>
    );
}

export default SoodohSparkle;
