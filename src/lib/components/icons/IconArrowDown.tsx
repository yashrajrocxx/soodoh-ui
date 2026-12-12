import { ArrowDown } from "lucide-react";
import type { IconProps } from "./types";

export function IconArrowDown({ size = 20, strokeWidth = 2, className, ...props }: IconProps) {
    return <ArrowDown size={size} strokeWidth={strokeWidth} className={className} {...props} />;
}

export default IconArrowDown;
