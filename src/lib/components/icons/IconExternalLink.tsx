import { ExternalLink } from "lucide-react";
import type { IconProps } from "./types";

export function IconExternalLink({ size = 20, strokeWidth = 2, className, ...props }: IconProps) {
    return <ExternalLink size={size} strokeWidth={strokeWidth} className={className} {...props} />;
}

export default IconExternalLink;
