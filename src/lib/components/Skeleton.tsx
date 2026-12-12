import type { HTMLAttributes } from "react";
import { cn } from "../utils";

export interface SkeletonProps extends HTMLAttributes<HTMLDivElement> {
    className?: string;
    width?: string;
    height?: string;
}

export function Skeleton({ className, width, height, style, ...rest }: SkeletonProps) {
    return (
        <div
            className={cn("skeleton", className)}
            style={{ width, height, ...style }}
            {...rest}
        />
    );
}

export default Skeleton;
