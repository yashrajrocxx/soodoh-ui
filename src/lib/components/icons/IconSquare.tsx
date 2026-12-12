import { Square } from "lucide-react";
import type { IconProps } from "./types";

export function IconSquare({ size = 20, strokeWidth = 2, className, ...props }: IconProps) {
    return <Square size={size} strokeWidth={strokeWidth} className={className} {...props} />;
}

export default IconSquare;
