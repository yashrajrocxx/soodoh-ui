import { useState, useEffect, useRef } from "react";
import { IconCopy } from "./icons/IconCopy";
import { IconCheck } from "./icons/IconCheck";
import { Badge } from "./Badge";
import { Button } from "./Button";
import { Dropdown, type DropdownOption } from "./Dropdown";
import { cn } from "../utils";

export type MemoryStatus = "active" | "candidate" | "conflicted" | "archived";

export interface MemoryItem {
    id?: string;
    layer?: string;
    entity: string;
    attribute?: string;
    value: string;
    confidence?: number;
    evidenceCount?: number;
    decay?: string;
    status?: MemoryStatus;
}

export interface MemoryCardProps {
    memory?: MemoryItem;
    layer?: string;
    entity?: string;
    attribute?: string;
    value?: string;
    confidence?: number;
    evidenceCount?: number;
    decay?: string;
    status?: MemoryStatus;
    className?: string;
    allowStatusChange?: boolean;
    onClick?: () => void;
    onStatusChange?: (newStatus: MemoryStatus) => void;
}

export function MemoryCard({
    memory,
    layer,
    entity = "",
    attribute,
    value = "",
    confidence = 0.92,
    evidenceCount,
    decay,
    status = "active",
    className,
    allowStatusChange = false,
    onClick,
    onStatusChange,
}: MemoryCardProps) {
    const itemEntity = memory?.entity ?? entity;
    const itemValue = memory?.value ?? value;
    const itemLayer = memory?.layer ?? layer;
    const itemAttribute = memory?.attribute ?? attribute;
    const itemConfidence = memory?.confidence ?? confidence;
    const itemEvidenceCount = memory?.evidenceCount ?? evidenceCount;
    const itemDecay = memory?.decay ?? decay;
    const initialStatus = memory?.status ?? status;

    const [currentStatus, setCurrentStatus] = useState<MemoryStatus>(initialStatus);
    const [copied, setCopied] = useState(false);
    const copyTimer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);

    useEffect(() => {
        setCurrentStatus(memory?.status ?? status);
    }, [memory?.status, status]);

    useEffect(() => {
        return () => {
            if (copyTimer.current) clearTimeout(copyTimer.current);
        };
    }, []);

    const confidencePercent = Math.round(Math.max(0, Math.min(1, itemConfidence)) * 100);

    const statusOptions: DropdownOption[] = [
        { value: "active", label: "Active" },
        { value: "candidate", label: "Candidate" },
        { value: "conflicted", label: "Conflicted" },
        { value: "archived", label: "Archived" },
    ];

    const copyMemory = async (e: React.MouseEvent) => {
        e.stopPropagation();
        try {
            const str = itemAttribute ? `${itemEntity} - ${itemAttribute}: ${itemValue}` : `${itemEntity}: ${itemValue}`;
            await navigator.clipboard.writeText(str);
            setCopied(true);
            if (copyTimer.current) clearTimeout(copyTimer.current);
            copyTimer.current = setTimeout(() => setCopied(false), 1800);
        } catch {
            // fallback
        }
    };

    const handleStatusSelect = (newVal: string) => {
        const next = newVal as MemoryStatus;
        setCurrentStatus(next);
        onStatusChange?.(next);
    };

    const handleKeyDown = (e: React.KeyboardEvent) => {
        if (onClick && (e.key === "Enter" || e.key === " ")) {
            e.preventDefault();
            onClick();
        }
    };

    const statusVariant =
        currentStatus === "active"
            ? "default"
            : currentStatus === "candidate"
            ? "soft"
            : currentStatus === "conflicted"
            ? "warning"
            : "mono";

    return (
        <div
            className={cn("memory-card", className)}
            onClick={onClick}
            onKeyDown={handleKeyDown}
            role={onClick ? "button" : undefined}
            tabIndex={onClick ? 0 : undefined}
        >
            <div className="card-top">
                <div className="entity-wrap">
                    <span className="entity-name font-brand">{itemEntity}</span>
                    {itemLayer && (
                        <Badge variant="soft" className="layer-tag font-mono">
                            {itemLayer}
                        </Badge>
                    )}
                </div>

                <div className="card-controls" onClick={(e) => e.stopPropagation()}>
                    {allowStatusChange ? (
                        <Dropdown
                            pill
                            small
                            options={statusOptions}
                            value={currentStatus}
                            onChange={handleStatusSelect}
                        />
                    ) : (
                        <Badge variant={statusVariant} dot>
                            {currentStatus}
                        </Badge>
                    )}

                    <Button
                        circle
                        transparent
                        className="memory-copy-btn"
                        onClick={copyMemory}
                        title="Copy fact"
                        aria-label="Copy memory fact"
                    >
                        {copied ? <IconCheck size={14} /> : <IconCopy size={14} />}
                    </Button>
                </div>
            </div>

            <p className="memory-value">
                {itemAttribute && <span className="attr-name font-mono">{itemAttribute}: </span>}
                {itemValue}
            </p>

            {(confidencePercent !== undefined || itemEvidenceCount !== undefined) && (
                <div className="card-meta">
                    <span>{confidencePercent}% confidence</span>
                    {itemEvidenceCount !== undefined && (
                        <>
                            <span className="meta-dot">·</span>
                            <span>{itemEvidenceCount} proofs</span>
                        </>
                    )}
                    {itemDecay && (
                        <>
                            <span className="meta-dot">·</span>
                            <span>{itemDecay}</span>
                        </>
                    )}
                </div>
            )}
        </div>
    );
}

export default MemoryCard;
