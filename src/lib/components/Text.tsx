import type { HTMLAttributes, ReactNode, ElementType } from "react";
import { cn } from "../utils";

export type TextVariant =
    | "display"
    | "title"
    | "heading"
    | "subheading"
    | "body"
    | "caption";
export type TextTone = "primary" | "secondary" | "tertiary" | "white";
export type TextTag = "h1" | "h2" | "h3" | "h4" | "h5" | "h6" | "p" | "span" | "div";

export interface TextProps extends HTMLAttributes<HTMLElement> {
    children?: ReactNode;
    tone?: TextTone;
    center?: boolean;
    className?: string;
    variant?: TextVariant;
    tag?: TextTag;
    as?: ElementType;
}

const defaultTag = (variant: TextVariant): TextTag => {
    if (variant === "display") return "h1";
    if (variant === "title") return "h2";
    if (variant === "heading") return "h3";
    if (variant === "subheading") return "h4";
    return "p";
};

export function Text({
    children,
    variant = "body",
    tone,
    tag,
    as,
    center = false,
    className,
    ...rest
}: TextProps) {
    const Component = (as || tag || defaultTag(variant)) as ElementType;

    return (
        <Component
            className={cn(
                "text",
                tone && `tone-${tone}`,
                center && "center",
                className
            )}
            {...rest}
        >
            {children}
        </Component>
    );
}

export default Text;
