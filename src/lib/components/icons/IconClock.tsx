import { Clock } from "lucide-react";
import type { IconProps } from "./types";

export function IconClock({ size = 20, strokeWidth = 2, className, ...props }: IconProps) {
    return <Clock size={size} strokeWidth={strokeWidth} className={className} {...props} />;
}

export default IconClock;
