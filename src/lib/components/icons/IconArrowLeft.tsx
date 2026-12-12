import { ArrowLeft } from "lucide-react";
import type { IconProps } from "./types";

export function IconArrowLeft({ size = 20, strokeWidth = 2, className, ...props }: IconProps) {
    return <ArrowLeft size={size} strokeWidth={strokeWidth} className={className} {...props} />;
}

export default IconArrowLeft;
