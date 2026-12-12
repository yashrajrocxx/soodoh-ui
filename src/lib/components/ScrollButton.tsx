import { useState, useEffect } from "react";
import { Button } from "./Button";
import { IconArrowDown } from "./icons/IconArrowDown";
import { cn } from "../utils";

export interface ScrollButtonProps {
    target?: HTMLElement | null;
    threshold?: number;
    size?: number;
    className?: string;
    onClick?: () => void;
}

export function ScrollButton({
    target,
    threshold = 120,
    size = 36,
    className,
    onClick,
}: ScrollButtonProps) {
    const [visible, setVisible] = useState(false);

    useEffect(() => {
        const checkScroll = () => {
            if (target) {
                const distance = target.scrollHeight - target.scrollTop - target.clientHeight;
                setVisible(distance > threshold);
            } else if (typeof window !== "undefined") {
                const scrollY = window.scrollY || document.documentElement.scrollTop;
                const maxScroll = document.documentElement.scrollHeight - window.innerHeight;
                setVisible(maxScroll - scrollY > threshold);
            }
        };

        if (target) {
            target.addEventListener("scroll", checkScroll, { passive: true });
            checkScroll();
            return () => target.removeEventListener("scroll", checkScroll);
        } else if (typeof window !== "undefined") {
            window.addEventListener("scroll", checkScroll, { passive: true });
            checkScroll();
            return () => window.removeEventListener("scroll", checkScroll);
        }
    }, [target, threshold]);

    const scrollToBottom = () => {
        if (target) {
            target.scrollTo({
                top: target.scrollHeight,
                behavior: "smooth",
            });
        } else if (typeof window !== "undefined") {
            window.scrollTo({
                top: document.documentElement.scrollHeight,
                behavior: "smooth",
            });
        }
        onClick?.();
    };

    if (!visible) return null;

    return (
        <div
            className={cn("scroll-button-wrap", className)}
            style={{ ["--btn-size" as any]: `${size}px` }}
        >
            <Button
                circle
                style={{ ["--size" as any]: `${size}px` }}
                className="scroll-bottom-btn"
                title="Scroll to bottom"
                aria-label="Scroll to bottom"
                onClick={scrollToBottom}
            >
                <IconArrowDown size={Math.round(size * 0.44)} />
            </Button>
        </div>
    );
}

export default ScrollButton;
