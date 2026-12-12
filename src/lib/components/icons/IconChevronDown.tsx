import { ChevronDown } from "lucide-react";
import type { IconProps } from "./types";

export function IconChevronDown({ size = 20, strokeWidth = 2, className, ...props }: IconProps) {
    return <ChevronDown size={size} strokeWidth={strokeWidth} className={className} {...props} />;
}

export default IconChevronDown;
