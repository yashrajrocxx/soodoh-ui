import type { CSSProperties, ReactNode } from "react";
import { SoodohSparkle } from "./SoodohSparkle";
import { cn } from "../utils";

export interface PromptSuggestionsProps {
    title?: string;
    columns?: 1 | 2 | 3;
    children?: ReactNode;
    className?: string;
}

export function PromptSuggestions({
    title = "Suggested Topics",
    columns = 2,
    children,
    className,
}: PromptSuggestionsProps) {
    return (
        <div className={cn("prompt-suggestions-container", className)}>
            {title && (
                <div className="suggestions-header">
                    <SoodohSparkle size={13} animated />
                    <span className="suggestions-title font-mono">{title}</span>
                </div>
            )}

            <div className="suggestions-grid" style={{ "--cols": columns } as CSSProperties}>
                {children}
            </div>
        </div>
    );
}

export default PromptSuggestions;
