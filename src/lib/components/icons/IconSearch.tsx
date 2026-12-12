import { Search } from "lucide-react";
import type { IconProps } from "./types";

export function IconSearch({ size = 20, strokeWidth = 2, className, ...props }: IconProps) {
    return <Search size={size} strokeWidth={strokeWidth} className={className} {...props} />;
}

export default IconSearch;
