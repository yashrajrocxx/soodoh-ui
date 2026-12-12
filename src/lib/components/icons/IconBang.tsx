import { AlertCircle } from "lucide-react";
import type { IconProps } from "./types";

export function IconBang({ size = 20, strokeWidth = 2, className, ...props }: IconProps) {
    return <AlertCircle size={size} strokeWidth={strokeWidth} className={className} {...props} />;
}

export default IconBang;
