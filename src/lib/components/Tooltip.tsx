import { useState, useRef, useEffect, useId, useCallback, type ReactNode } from "react";
import { cn } from "../utils";

export interface TooltipProps {
    anchor?: ReactNode;
    children?: ReactNode;
    content: ReactNode;
    id?: string;
    className?: string;
}

export function Tooltip({ anchor, children, content, id: propId, className }: TooltipProps) {
    const trigger = anchor ?? children;
    const generatedId = useId();
    const id = propId ?? generatedId;

    const anchorRef = useRef<HTMLDivElement>(null);
    const popoverRef = useRef<HTMLDivElement>(null);

    const [coords, setCoords] = useState({ x: 0, y: 0 });
    const [isOpen, setIsOpen] = useState(false);
    const hideTimer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);

    const updatePosition = useCallback(() => {
        if (!anchorRef.current) return;
        const rect = anchorRef.current.getBoundingClientRect();
        const tipW = popoverRef.current?.offsetWidth || 140;
        const tipH = popoverRef.current?.offsetHeight || 34;

        const padding = 12;
        let x = rect.left + rect.width / 2 - tipW / 2;
        x = Math.max(padding, Math.min(x, window.innerWidth - tipW - padding));

        let y: number;
        if (rect.top - tipH - 8 >= padding) {
            y = rect.top - tipH - 8;
        } else {
            y = rect.bottom + 8;
        }

        setCoords({ x: Math.round(x), y: Math.round(y) });
    }, []);

    const show = useCallback(() => {
        if (hideTimer.current) {
            clearTimeout(hideTimer.current);
            hideTimer.current = undefined;
        }
        updatePosition();
        if (popoverRef.current && typeof (popoverRef.current as any).showPopover === "function") {
            try {
                (popoverRef.current as any).showPopover();
            } catch {}
        }
        requestAnimationFrame(() => {
            updatePosition();
            setIsOpen(true);
        });
    }, [updatePosition]);

    const hide = useCallback(() => {
        setIsOpen(false);
        if (hideTimer.current) clearTimeout(hideTimer.current);
        hideTimer.current = setTimeout(() => {
            if (popoverRef.current && typeof (popoverRef.current as any).hidePopover === "function") {
                try {
                    (popoverRef.current as any).hidePopover();
                } catch {}
            }
        }, 180);
    }, []);

    const handleClick = () => {
        if (isOpen) hide();
        else show();
    };

    useEffect(() => {
        return () => {
            if (hideTimer.current) clearTimeout(hideTimer.current);
        };
    }, []);

    useEffect(() => {
        if (!isOpen) return;
        const handlePointer = (e: PointerEvent) => {
            const target = e.target as Node;
            if (anchorRef.current && anchorRef.current.contains(target)) return;
            if (popoverRef.current && popoverRef.current.contains(target)) return;
            hide();
        };
        const handleUpdate = () => updatePosition();

        window.addEventListener("pointerdown", handlePointer);
        window.addEventListener("resize", handleUpdate);
        window.addEventListener("scroll", handleUpdate, true);
        return () => {
            window.removeEventListener("pointerdown", handlePointer);
            window.removeEventListener("resize", handleUpdate);
            window.removeEventListener("scroll", handleUpdate, true);
        };
    }, [isOpen, hide, updatePosition]);

    return (
        <>
            <div
                ref={anchorRef}
                className={cn("tooltip-anchor", className)}
                onPointerEnter={show}
                onPointerLeave={hide}
                onFocus={show}
                onBlur={hide}
                onClick={handleClick}
                role="group"
                aria-describedby={isOpen ? id : undefined}
            >
                {trigger}
            </div>

            <div
                ref={popoverRef}
                {...({ popover: "manual" } as any)}
                className={cn("tooltip-container", isOpen && "is-open")}
                role="tooltip"
                id={id}
                style={{
                    left: `${coords.x}px`,
                    top: `${coords.y}px`,
                }}
            >
                <div className="tooltip-content">{content}</div>
            </div>
        </>
    );
}

export default Tooltip;
