import type { ReactNode } from "react";
import { Button } from "./Button";
import { Badge } from "./Badge";
import { ContextCircle } from "./ContextCircle";
import { SoodohSparkle } from "./SoodohSparkle";
import { cn } from "../utils";

export type ModelTier = "fast" | "mid" | "long" | "reasoning" | string;

export interface ChatHeaderProps {
    title?: string;
    workspace?: string;
    tier?: ModelTier;
    tierLabel?: string;
    contextPercentage?: number;
    estimatedTokens?: number;
    maxTokens?: number;
    canCompact?: boolean;
    isCompacting?: boolean;
    showContext?: boolean;
    showShare?: boolean;
    showMenuButton?: boolean;
    className?: string;
    onCompact?: () => void;
    onShare?: () => void;
    onMenuToggle?: () => void;
    leading?: ReactNode;
    trailing?: ReactNode;
}

export function ChatHeader({
    title = "New Conversation",
    workspace = "soodoh",
    tier,
    tierLabel,
    contextPercentage = 0,
    estimatedTokens = 0,
    maxTokens = 16384,
    canCompact = false,
    isCompacting = false,
    showContext = true,
    showShare = true,
    showMenuButton = false,
    className,
    onCompact,
    onShare,
    onMenuToggle,
    leading,
    trailing,
}: ChatHeaderProps) {
    const displayTierLabel = (() => {
        if (tierLabel) return tierLabel;
        if (!tier) return null;
        switch (tier.toLowerCase()) {
            case "fast":
                return "Fast";
            case "mid":
                return "Balanced";
            case "long":
                return "Long Context";
            case "reasoning":
                return "Reasoning";
            default:
                return tier;
        }
    })();

    return (
        <header className={cn("soodoh-chat-header", className)}>
            <div className="header-left">
                {leading ? (
                    leading
                ) : showMenuButton ? (
                    <Button
                        circle
                        transparent
                        onClick={onMenuToggle}
                        aria-label="Toggle Navigation"
                        title="Toggle Navigation"
                        className="header-action-btn"
                    >
                        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                            <line x1="3" y1="12" x2="21" y2="12" />
                            <line x1="3" y1="6" x2="21" y2="6" />
                            <line x1="3" y1="18" x2="21" y2="18" />
                        </svg>
                    </Button>
                ) : null}

                <div className="breadcrumb-container">
                    <span className="workspace-crumb">{workspace}</span>
                    <span className="crumb-separator">/</span>
                    <span className="title-crumb" title={title}>
                        {title}
                    </span>
                </div>

                {tier && (
                    <div className="tier-badge-wrap">
                        <Badge className="tier-pill">
                            {tier === "reasoning" ? (
                                <SoodohSparkle size={10} />
                            ) : tier === "fast" ? (
                                <svg width="10" height="10" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                                    <polygon points="13 2 3 14 12 14 11 22 21 10 12 10 13 2" />
                                </svg>
                            ) : null}
                            <span>{displayTierLabel}</span>
                        </Badge>
                    </div>
                )}
            </div>

            <div className="header-right">
                {showContext && (
                    <ContextCircle
                        percentage={contextPercentage}
                        isCompacting={isCompacting}
                        estimatedTokens={estimatedTokens}
                        maxTokens={maxTokens}
                        canCompact={canCompact}
                        onClick={onCompact}
                    />
                )}

                {showShare && (
                    <Button
                        circle
                        transparent
                        onClick={onShare}
                        aria-label="Share Conversation"
                        title="Share Conversation"
                        className="header-action-btn"
                    >
                        <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                            <circle cx="18" cy="5" r="3" />
                            <circle cx="6" cy="12" r="3" />
                            <circle cx="18" cy="19" r="3" />
                            <line x1="8.59" y1="13.51" x2="15.42" y2="17.49" />
                            <line x1="15.41" y1="6.51" x2="8.59" y2="10.49" />
                        </svg>
                    </Button>
                )}

                {trailing}
            </div>
        </header>
    );
}

export default ChatHeader;
