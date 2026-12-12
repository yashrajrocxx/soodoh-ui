import type { AnchorHTMLAttributes, ReactNode } from "react";
import { cn } from "../utils";

export interface LinkProps extends AnchorHTMLAttributes<HTMLAnchorElement> {
    href: string;
    children?: ReactNode;
    className?: string;
}

const isExternalHref = (href: string) => {
    try {
        if (typeof window === "undefined") return true;
        return new URL(href, window.location.href).origin !== window.location.origin;
    } catch {
        return true;
    }
};

export function Link({
    href,
    children,
    className,
    target: targetProp,
    rel: relProp,
    ...rest
}: LinkProps) {
    const isExternal = isExternalHref(href);
    const target = isExternal ? (targetProp ?? "_blank") : targetProp;
    const rel = isExternal ? (relProp ?? "noopener noreferrer") : relProp;

    return (
        <a className={cn("p-link", className)} href={href} target={target} rel={rel} {...rest}>
            {children}
        </a>
    );
}

export default Link;
