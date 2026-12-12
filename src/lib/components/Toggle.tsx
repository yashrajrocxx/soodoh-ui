import { useState, type ButtonHTMLAttributes, type ReactNode } from "react";
import { cn } from "../utils";

export interface ToggleProps extends Omit<ButtonHTMLAttributes<HTMLButtonElement>, "onChange"> {
    children?: ReactNode;
    name?: string;
    desc?: string;
    checked?: boolean;
    defaultChecked?: boolean;
    onChange?: (checked: boolean) => void;
    onCheckedChange?: (checked: boolean) => void;
    className?: string;
}

export function Toggle({
    checked,
    defaultChecked = false,
    name,
    desc,
    children,
    onChange,
    onCheckedChange,
    className,
    type = "button",
    disabled,
    onClick,
    ...rest
}: ToggleProps) {
    const isControlled = checked !== undefined;
    const [internalChecked, setInternalChecked] = useState(defaultChecked);
    const isChecked = isControlled ? checked : internalChecked;

    const handleToggle = (event: React.MouseEvent<HTMLButtonElement>) => {
        onClick?.(event);
        if (event.defaultPrevented || disabled) return;

        const next = !isChecked;
        if (!isControlled) {
            setInternalChecked(next);
        }
        onChange?.(next);
        onCheckedChange?.(next);
    };

    return (
        <button
            className={cn("button toggle-button card", className)}
            disabled={disabled}
            type={type}
            role="switch"
            aria-checked={isChecked}
            onClick={handleToggle}
            {...rest}
        >
            <div className="toggle-text">
                {children ? (
                    children
                ) : (
                    <>
                        {name && <h4>{name}</h4>}
                        {desc && <p>{desc}</p>}
                    </>
                )}
            </div>
            <div className={cn("toggle", isChecked && "enabled")} aria-hidden="true">
                <div className="runner" />
            </div>
        </button>
    );
}

export default Toggle;
