import { useState, useRef, useEffect, useMemo, useCallback } from "react";
import { IconExternalLink } from "./icons/IconExternalLink";
import { cn } from "../utils";

export interface CitationChipProps {
    href: string;
    label?: string;
    title?: string;
    snippet?: string;
    index?: number | string;
    showFavicon?: boolean;
    className?: string;
}

export function CitationChip({
    href = "",
    label,
    title,
    snippet,
    index,
    showFavicon = true,
    className,
}: CitationChipProps) {
    const anchorRef = useRef<HTMLAnchorElement>(null);
    const popoverRef = useRef<HTMLDivElement>(null);

    const [faviconError, setFaviconError] = useState(false);
    const [isOpen, setIsOpen] = useState(false);
    const [coords, setCoords] = useState({ x: 0, y: 0 });

    useEffect(() => {
        setFaviconError(false);
    }, [href]);

    const isChipHovered = useRef(false);
    const isPopoverHovered = useRef(false);
    const hideTimer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
    const popoverHideTimer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);

    const domain = useMemo(() => {
        if (!href) return "source";
        try {
            return new URL(href).hostname.replace(/^www\./, "");
        } catch {
            return href.split("/").pop() || "source";
        }
    }, [href]);

    const displayLabel = label ?? (index !== undefined ? `[${index}] ${domain}` : domain);
    const faviconUrl = useMemo(() => {
        return href && href.startsWith("http")
            ? `https://www.google.com/s2/favicons?sz=64&domain_url=${encodeURIComponent(href)}`
            : null;
    }, [href]);

    const updatePosition = useCallback(() => {
        if (!anchorRef.current) return;
        const rect = anchorRef.current.getBoundingClientRect();
        const cardW = popoverRef.current?.offsetWidth || 280;
        const cardH = popoverRef.current?.offsetHeight || 120;
        const padding = 12;

        let x = rect.left;
        if (x + cardW > window.innerWidth - padding) {
            x = Math.max(padding, window.innerWidth - cardW - padding);
        } else {
            x = Math.max(padding, x);
        }

        let y: number;
        if (rect.bottom + cardH + padding <= window.innerHeight) {
            y = rect.bottom + 4;
        } else if (rect.top - cardH - 4 >= padding) {
            y = rect.top - cardH - 4;
        } else {
            y = Math.max(padding, rect.bottom + 4);
        }

        setCoords({ x: Math.round(x), y: Math.round(y) });
    }, []);

    const showPopover = useCallback(() => {
        if (!title && !snippet) return;
        if (hideTimer.current) {
            clearTimeout(hideTimer.current);
            hideTimer.current = undefined;
        }
        if (popoverHideTimer.current) {
            clearTimeout(popoverHideTimer.current);
            popoverHideTimer.current = undefined;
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
    }, [title, snippet, updatePosition]);

    const scheduleHide = useCallback(() => {
        if (hideTimer.current) clearTimeout(hideTimer.current);
        hideTimer.current = setTimeout(() => {
            if (!isChipHovered.current && !isPopoverHovered.current) {
                setIsOpen(false);
                if (popoverHideTimer.current) clearTimeout(popoverHideTimer.current);
                popoverHideTimer.current = setTimeout(() => {
                    if (popoverRef.current && typeof (popoverRef.current as any).hidePopover === "function") {
                        try {
                            (popoverRef.current as any).hidePopover();
                        } catch {}
                    }
                }, 180);
            }
        }, 120);
    }, []);

    const handleChipEnter = () => {
        isChipHovered.current = true;
        showPopover();
    };

    const handleChipLeave = () => {
        isChipHovered.current = false;
        scheduleHide();
    };

    const handlePopoverEnter = () => {
        isPopoverHovered.current = true;
        if (hideTimer.current) {
            clearTimeout(hideTimer.current);
            hideTimer.current = undefined;
        }
        if (popoverHideTimer.current) {
            clearTimeout(popoverHideTimer.current);
            popoverHideTimer.current = undefined;
        }
    };

    const handlePopoverLeave = () => {
        isPopoverHovered.current = false;
        scheduleHide();
    };

    useEffect(() => {
        return () => {
            if (hideTimer.current) clearTimeout(hideTimer.current);
            if (popoverHideTimer.current) clearTimeout(popoverHideTimer.current);
        };
    }, []);

    useEffect(() => {
        if (!isOpen) return;
        const handleWindowPointer = (e: PointerEvent) => {
            const target = e.target as Node;
            if (anchorRef.current && anchorRef.current.contains(target)) return;
            if (popoverRef.current && popoverRef.current.contains(target)) return;
            isChipHovered.current = false;
            isPopoverHovered.current = false;
            scheduleHide();
        };
        const handleUpdate = () => updatePosition();

        window.addEventListener("pointerdown", handleWindowPointer);
        window.addEventListener("resize", handleUpdate);
        window.addEventListener("scroll", handleUpdate, true);
        return () => {
            window.removeEventListener("pointerdown", handleWindowPointer);
            window.removeEventListener("resize", handleUpdate);
            window.removeEventListener("scroll", handleUpdate, true);
        };
    }, [isOpen, scheduleHide, updatePosition]);

    return (
        <>
            <a
                ref={anchorRef}
                href={href}
                target="_blank"
                rel="noopener noreferrer"
                className={cn("citation-chip", className)}
                onPointerEnter={handleChipEnter}
                onPointerLeave={handleChipLeave}
                onFocus={handleChipEnter}
                onBlur={handleChipLeave}
            >
                {showFavicon && faviconUrl && !faviconError ? (
                    <img
                        src={faviconUrl}
                        alt=""
                        className="chip-favicon"
                        loading="lazy"
                        decoding="async"
                        onError={() => setFaviconError(true)}
                    />
                ) : (
                    <span className="chip-avatar">
                        {domain.charAt(0).toUpperCase()}
                    </span>
                )}
                <span className="chip-label">{displayLabel}</span>
            </a>

            {(title || snippet) && (
                <div
                    ref={popoverRef}
                    {...({ popover: "manual" } as any)}
                    role="tooltip"
                    className={cn("citation-popover-portal", isOpen && "is-open")}
                    style={{ left: `${coords.x}px`, top: `${coords.y}px` }}
                    onPointerEnter={handlePopoverEnter}
                    onPointerLeave={handlePopoverLeave}
                >
                    <div className="popover-card">
                        <div className="popover-top">
                            <span className="popover-domain">{domain}</span>
                            <span className="popover-link-icon">
                                <IconExternalLink />
                            </span>
                        </div>
                        {title && <div className="popover-title font-brand">{title}</div>}
                        {snippet && <div className="popover-snippet">{snippet}</div>}
                    </div>
                </div>
            )}
        </>
    );
}

export default CitationChip;
