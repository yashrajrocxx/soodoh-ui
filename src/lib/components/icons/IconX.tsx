import { X } from "lucide-react";
import type { IconProps } from "./types";

export function IconX({ size = 20, strokeWidth = 2, className, ...props }: IconProps) {
    return <X size={size} strokeWidth={strokeWidth} className={className} {...props} />;
}

export default IconX;
