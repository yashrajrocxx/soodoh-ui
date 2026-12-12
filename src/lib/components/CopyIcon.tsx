import type { HTMLAttributes } from "react";
import { IconCopy } from "./icons/IconCopy";
import { IconLink } from "./icons/IconLink";
import { IconCheck } from "./icons/IconCheck";
import { cn } from "../utils";

export interface CopyIconProps extends HTMLAttributes<HTMLDivElement> {
    check: boolean;
    link?: boolean;
    className?: string;
}

export function CopyIcon({ check, link = false, className, ...rest }: CopyIconProps) {
    return (
        <div className={cn("copy-animation", check && "check", className)} {...rest}>
            <div className="icon-copy">
                {link ? <IconLink /> : <IconCopy />}
            </div>
            <div className="icon-check">
                <IconCheck />
            </div>
        </div>
    );
}

export default CopyIcon;
