import { Zap } from "lucide-react";
import type { IconProps } from "./types";

export function IconZap({ size = 20, strokeWidth = 2, className, ...props }: IconProps) {
    return <Zap size={size} strokeWidth={strokeWidth} className={className} {...props} />;
}

export default IconZap;
