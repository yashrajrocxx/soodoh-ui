import { ArrowUp } from "lucide-react";
import type { IconProps } from "./types";

export function IconArrowUp({ size = 20, strokeWidth = 2, className, ...props }: IconProps) {
    return <ArrowUp size={size} strokeWidth={strokeWidth} className={className} {...props} />;
}

export default IconArrowUp;
