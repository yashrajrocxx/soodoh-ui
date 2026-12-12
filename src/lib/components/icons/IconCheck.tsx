import { Check } from "lucide-react";
import type { IconProps } from "./types";

export function IconCheck({ size = 20, strokeWidth = 2, className, ...props }: IconProps) {
    return <Check size={size} strokeWidth={strokeWidth} className={className} {...props} />;
}

export default IconCheck;
