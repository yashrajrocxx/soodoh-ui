import { useCallback, useEffect, useRef, useState } from "react";

export type ClassValue =
    | string
    | number
    | boolean
    | null
    | undefined
    | ClassValue[]
    | Record<string, boolean | null | undefined>;

/**
 * Joins class names conditionally without runtime dependencies.
 */
export function cn(...inputs: ClassValue[]): string {
    const out: string[] = [];
    const visit = (item: ClassValue) => {
        if (!item && item !== 0) return;
        if (typeof item === "string" || typeof item === "number") {
            const str = String(item).trim();
            if (str) out.push(str);
            return;
        }
        if (Array.isArray(item)) {
            item.forEach(visit);
            return;
        }
        if (typeof item === "object") {
            for (const [k, v] of Object.entries(item)) {
                if (v) out.push(k);
            }
        }
    };
    inputs.forEach(visit);
    return out.join(" ");
}

export interface UseCopyOptions {
    resetDelay?: number;
}

/**
 * Clipboard copy helper with automatic transient confirmation state.
 */
export function useCopyToClipboard(options: UseCopyOptions = {}) {
    const { resetDelay = 1600 } = options;
    const [copied, setCopied] = useState(false);
    const timerRef = useRef<number | null>(null);

    const copy = useCallback(
        async (text: string): Promise<boolean> => {
            if (!text) return false;
            try {
                if (navigator.clipboard?.writeText) {
                    await navigator.clipboard.writeText(text);
                } else {
                    const ta = document.createElement("textarea");
                    ta.value = text;
                    ta.style.position = "fixed";
                    ta.style.opacity = "0";
                    document.body.appendChild(ta);
                    ta.select();
                    document.execCommand("copy");
                    document.body.removeChild(ta);
                }
                setCopied(true);
                if (timerRef.current) window.clearTimeout(timerRef.current);
                timerRef.current = window.setTimeout(() => setCopied(false), resetDelay);
                return true;
            } catch {
                return false;
            }
        },
        [resetDelay]
    );

    useEffect(() => {
        return () => {
            if (timerRef.current) window.clearTimeout(timerRef.current);
        };
    }, []);

    return { copied, copy };
}
