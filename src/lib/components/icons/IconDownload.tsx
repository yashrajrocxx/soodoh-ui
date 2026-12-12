import { Download } from "lucide-react";
import type { IconProps } from "./types";

export function IconDownload({ size = 20, strokeWidth = 2, className, ...props }: IconProps) {
    return <Download size={size} strokeWidth={strokeWidth} className={className} {...props} />;
}

export default IconDownload;
