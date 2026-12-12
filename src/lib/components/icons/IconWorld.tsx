import { Globe } from "lucide-react";
import type { IconProps } from "./types";

export function IconWorld({ size = 20, strokeWidth = 2, className, ...props }: IconProps) {
    return <Globe size={size} strokeWidth={strokeWidth} className={className} {...props} />;
}

export default IconWorld;
