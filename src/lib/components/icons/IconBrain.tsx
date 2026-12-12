import { Brain } from "lucide-react";
import type { IconProps } from "./types";

export function IconBrain({ size = 20, strokeWidth = 2, className, ...props }: IconProps) {
    return <Brain size={size} strokeWidth={strokeWidth} className={className} {...props} />;
}

export default IconBrain;
