import type { AnchorHTMLAttributes } from "react";
import { IconExternalLink } from "./icons/IconExternalLink";
import { cn } from "../utils";

export interface CardLinkProps extends AnchorHTMLAttributes<HTMLAnchorElement> {
    title: string;
    desc: string;
    href: string;
    disabled?: boolean;
    className?: string;
}

export function CardLink({
    title,
    desc,
    href,
    disabled = false,
    className,
    ...rest
}: CardLinkProps) {
    return (
        <a
            className={cn(
                {
                    button: true,
                    card: true,
                    disabled,
                    "card-link": true,
                },
                className
            )}
            href={disabled ? undefined : href}
            target="_blank"
            rel="noopener noreferrer"
            aria-disabled={disabled}
            tabIndex={disabled ? -1 : undefined}
            {...rest}
        >
            <div className="link-text">
                <h4>{title}</h4>
                <p>{desc}</p>
            </div>
            <IconExternalLink />
        </a>
    );
}

export default CardLink;
