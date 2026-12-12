import { Paperclip } from "lucide-react";
import type { IconProps } from "./types";

export function IconPaperclip({ size = 20, strokeWidth = 2, className, ...props }: IconProps) {
    return <Paperclip size={size} strokeWidth={strokeWidth} className={className} {...props} />;
}

export default IconPaperclip;
