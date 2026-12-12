import { forwardRef, type SelectHTMLAttributes, type ReactNode } from "react";
import { IconChevronDown } from "./icons/IconChevronDown";
import { cn } from "../utils";

export interface DropdownOption {
    value: string;
    label: string;
    disabled?: boolean;
    hint?: string;
}

export interface DropdownProps extends Omit<SelectHTMLAttributes<HTMLSelectElement>, "onChange" | "size"> {
    value?: string;
    options?: readonly DropdownOption[];
    placeholder?: string;
    small?: boolean;
    pill?: boolean;
    placement?: "top" | "bottom";
    width?: string;
    className?: string;
    "aria-label"?: string;
    children?: ReactNode;
    onChange?: ((value: string) => void) | ((e: React.ChangeEvent<HTMLSelectElement>) => void);
}

export const Dropdown = forwardRef<HTMLSelectElement, DropdownProps>(function Dropdown(
    {
        value,
        options = [],
        placeholder,
        small = false,
        pill = false,
        placement,
        width,
        className,
        style,
        disabled = false,
        "aria-label": ariaLabel,
        children,
        onChange,
        ...rest
    },
    ref
) {
    const handleChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
        if (onChange) {
            (onChange as (val: string, ev: React.ChangeEvent<HTMLSelectElement>) => void)(e.target.value, e);
        }
    };

    const selectValueProps =
        value !== undefined
            ? { value }
            : rest.defaultValue !== undefined
            ? { defaultValue: rest.defaultValue }
            : placeholder
            ? { defaultValue: "" }
            : {};

    return (
        <label
            className={cn(
                "dropdown",
                {
                    small,
                    pill,
                    disabled,
                },
                className
            )}
            style={{ width, ...style }}
        >
            <select
                ref={ref}
                className={cn({ placeholder: !value && Boolean(placeholder) })}
                aria-label={ariaLabel}
                disabled={disabled}
                onChange={handleChange}
                {...rest}
                {...selectValueProps}
            >
                {placeholder && (
                    <option value="" disabled hidden>
                        {placeholder}
                    </option>
                )}
                {options && options.length > 0 ? (
                    options.map((opt) => (
                        <option key={opt.value} value={opt.value} disabled={opt.disabled}>
                            {opt.label}
                        </option>
                    ))
                ) : (
                    children
                )}
            </select>
            <span className="dropdown-icon" aria-hidden="true">
                <IconChevronDown />
            </span>
        </label>
    );
});

export default Dropdown;
