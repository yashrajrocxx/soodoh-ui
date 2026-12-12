import { Link } from "lucide-react";
import type { IconProps } from "./types";

export function IconLink({ size = 20, strokeWidth = 2, className, ...props }: IconProps) {
    return <Link size={size} strokeWidth={strokeWidth} className={className} {...props} />;
}

export default IconLink;
