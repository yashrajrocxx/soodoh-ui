import { useState, useEffect, useRef, type InputHTMLAttributes, type ReactNode } from "react";
import { IconCheck } from "./icons/IconCheck";
import { cn } from "../utils";

export interface CheckboxProps extends Omit<InputHTMLAttributes<HTMLInputElement>, "type"> {
    children?: ReactNode;
    className?: string;
}

export function Checkbox({
    checked,
    defaultChecked,
    children,
    className,
    disabled,
    onChange,
    ...rest
}: CheckboxProps) {
    const isControlled = checked !== undefined;
    const [internalChecked, setInternalChecked] = useState(defaultChecked ?? false);
    const currentChecked = isControlled ? checked : internalChecked;

    const [toggling, setToggling] = useState(false);
    const prevCheckedRef = useRef(currentChecked);

    useEffect(() => {
        if (currentChecked !== prevCheckedRef.current) {
            prevCheckedRef.current = currentChecked;
            setToggling(true);
            const raf = requestAnimationFrame(() => {
                setToggling(false);
            });
            return () => cancelAnimationFrame(raf);
        }
    }, [currentChecked]);

    const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        if (!isControlled) {
            setInternalChecked(e.target.checked);
        }
        onChange?.(e);
    };

    return (
        <label
            className={cn(
                {
                    checkbox: true,
                    disabled,
                    toggling,
                },
                className
            )}
        >
            <input
                type="checkbox"
                checked={currentChecked}
                disabled={disabled}
                onChange={handleChange}
                {...rest}
            />
            <span className="checkbox-control" aria-hidden="true">
                <IconCheck />
            </span>
            {children && <span className="checkbox-content">{children}</span>}
        </label>
    );
}

export default Checkbox;
