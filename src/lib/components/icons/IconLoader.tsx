import { Loader2 } from "lucide-react";
import type { IconProps } from "./types";

export function IconLoader({ size = 20, strokeWidth = 2, className, ...props }: IconProps) {
    return <Loader2 size={size} strokeWidth={strokeWidth} className={className} {...props} />;
}

export default IconLoader;
