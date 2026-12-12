import { CornerDownLeft } from "lucide-react";
import type { IconProps } from "./types";

export function IconCornerDownLeft({ size = 20, strokeWidth = 2, className, ...props }: IconProps) {
    return <CornerDownLeft size={size} strokeWidth={strokeWidth} className={className} {...props} />;
}

export default IconCornerDownLeft;
