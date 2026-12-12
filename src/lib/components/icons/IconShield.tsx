import { Shield } from "lucide-react";
import type { IconProps } from "./types";

export function IconShield({ size = 20, strokeWidth = 2, className, ...props }: IconProps) {
    return <Shield size={size} strokeWidth={strokeWidth} className={className} {...props} />;
}

export default IconShield;
