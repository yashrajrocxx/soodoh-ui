import { RotateCcw } from "lucide-react";
import type { IconProps } from "./types";

export function IconRotateCcw({ size = 20, strokeWidth = 2, className, ...props }: IconProps) {
    return <RotateCcw size={size} strokeWidth={strokeWidth} className={className} {...props} />;
}

export default IconRotateCcw;
