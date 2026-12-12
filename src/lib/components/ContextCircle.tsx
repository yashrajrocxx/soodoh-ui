import { Button } from "./Button";
import { Spinner } from "./Spinner";
import { cn } from "../utils";

export interface ContextCircleProps {
    percentage?: number;
    isCompacting?: boolean;
    estimatedTokens?: number;
    maxTokens?: number;
    canCompact?: boolean;
    className?: string;
    onClick?: () => void;
    onCompact?: () => void;
}

export function ContextCircle({
    percentage = 0,
    isCompacting = false,
    estimatedTokens = 0,
    maxTokens = 16384,
    canCompact = false,
    className,
    onClick,
    onCompact,
}: ContextCircleProps) {
    const handleClick = onCompact ?? onClick;
    const radius = 8.5;
    const circumference = 2 * Math.PI * radius;
    const validPercentage = Math.max(0, Math.min(100, percentage));
    const strokeDashoffset =
        circumference - (Math.max(validPercentage, validPercentage > 0 ? 3 : 0) / 100) * circumference;

    const tooltipText = `Context Memory: ${estimatedTokens.toLocaleString()} / ${maxTokens.toLocaleString()} tokens (${validPercentage}% full). ${
        canCompact ? "Click to compact older history." : "Compact becomes available after 4+ messages."
    }`;

    return (
        <div className={cn("context-circle-wrapper", className)}>
            <Button
                circle
                transparent
                onClick={handleClick}
                disabled={isCompacting || !canCompact}
                title={tooltipText}
                aria-label="Context Memory Utilization"
                className="context-compaction-btn"
            >
                {isCompacting ? (
                    <Spinner size={14} />
                ) : (
                    <div className={cn("ring-container", canCompact && "can-compact")}>
                        <svg className="progress-svg" viewBox="0 0 24 24" aria-hidden="true">
                            <circle
                                className="progress-track"
                                strokeWidth="2.2"
                                fill="transparent"
                                r={radius}
                                cx="12"
                                cy="12"
                            />
                            {validPercentage > 0 && (
                                <circle
                                    className={cn(
                                        "progress-fill",
                                        validPercentage > 85 ? "danger" : validPercentage > 65 ? "warning" : "normal"
                                    )}
                                    strokeWidth="2.2"
                                    strokeLinecap="round"
                                    fill="transparent"
                                    r={radius}
                                    cx="12"
                                    cy="12"
                                    style={{
                                        strokeDasharray: `${circumference}`,
                                        strokeDashoffset: `${strokeDashoffset}`,
                                    }}
                                />
                            )}
                        </svg>

                        {canCompact && (
                            <span className="compact-hover-icon" aria-hidden="true">
                                <svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                                    <polyline points="4 14 10 14 10 20" />
                                    <polyline points="20 10 14 10 14 4" />
                                    <line x1="14" y1="10" x2="21" y2="3" />
                                    <line x1="3" y1="21" x2="10" y2="14" />
                                </svg>
                            </span>
                        )}
                    </div>
                )}
            </Button>
        </div>
    );
}

export default ContextCircle;
