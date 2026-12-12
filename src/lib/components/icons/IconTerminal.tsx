import { Terminal } from "lucide-react";
import type { IconProps } from "./types";

export function IconTerminal({ size = 20, strokeWidth = 2, className, ...props }: IconProps) {
    return <Terminal size={size} strokeWidth={strokeWidth} className={className} {...props} />;
}

export default IconTerminal;
