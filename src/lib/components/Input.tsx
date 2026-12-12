import { forwardRef, type InputHTMLAttributes, type ReactNode } from "react";
import { cn } from "../utils";

export interface InputProps extends Omit<InputHTMLAttributes<HTMLInputElement>, "size" | "width"> {
    small?: boolean;
    width?: string;
    leading?: ReactNode;
    trailing?: ReactNode;
    className?: string;
}

export const Input = forwardRef<HTMLInputElement, InputProps>(function Input(
    {
        small = false,
        width,
        leading,
        trailing,
        className,
        style,
        disabled,
        ...rest
    },
    ref
) {
    return (
        <label
            className={cn(
                {
                    "input-field": true,
                    small,
                    disabled,
                },
                className
            )}
            style={{ width, ...style }}
        >
            {leading && (
                <span className="input-accessory" aria-hidden="true">
                    {leading}
                </span>
            )}
            <input ref={ref} disabled={disabled} {...rest} />
            {trailing && (
                <span className="input-accessory" aria-hidden="true">
                    {trailing}
                </span>
            )}
        </label>
    );
});

export default Input;
