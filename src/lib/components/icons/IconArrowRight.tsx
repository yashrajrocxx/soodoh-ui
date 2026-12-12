import { ArrowRight } from "lucide-react";
import type { IconProps } from "./types";

export function IconArrowRight({ size = 20, strokeWidth = 2, className, ...props }: IconProps) {
    return <ArrowRight size={size} strokeWidth={strokeWidth} className={className} {...props} />;
}

export default IconArrowRight;
