import type { ButtonHTMLAttributes, ReactNode } from "react";
import { cn } from "../utils";

export interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
    children?: ReactNode;
    className?: string;
    card?: boolean;
    selected?: boolean;
    circle?: boolean;
    primary?: boolean;
    transparent?: boolean;
}

export function Button({
    children,
    className,
    type = "button",
    primary = false,
    card = false,
    selected = false,
    circle = false,
    transparent = false,
    ...rest
}: ButtonProps) {
    return (
        <button
            className={cn(
                {
                    button: true,
                    primary,
                    card,
                    selected,
                    circle,
                    transparent,
                },
                className
            )}
            type={type}
            {...rest}
        >
            {children}
        </button>
    );
}

export default Button;
