import type { HTMLAttributes } from "react";
import { SoodohLogoRaw } from "./logos/SoodohLogoRaw";
import { SoodohTextRaw } from "./logos/SoodohTextRaw";
import { cn } from "../utils";

export interface SoodohLogoProps extends HTMLAttributes<HTMLSpanElement> {
    height?: string;
    text?: boolean;
    className?: string;
}

export function SoodohLogo({
    height = "28px",
    text = false,
    className,
    style,
    ...rest
}: SoodohLogoProps) {
    return (
        <span
            className={cn("soodoh-logo", className)}
            style={{ height, ...style }}
            aria-hidden="true"
            {...rest}
        >
            {text ? <SoodohTextRaw /> : <SoodohLogoRaw />}
        </span>
    );
}

export default SoodohLogo;
