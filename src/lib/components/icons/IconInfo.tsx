import { Info } from "lucide-react";
import type { IconProps } from "./types";

export function IconInfo({ size = 20, strokeWidth = 2, className, ...props }: IconProps) {
    return <Info size={size} strokeWidth={strokeWidth} className={className} {...props} />;
}

export default IconInfo;
