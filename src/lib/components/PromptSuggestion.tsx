import type { ElementType, ReactNode } from "react";
import { Button } from "./Button";
import { IconArrowRight } from "./icons/IconArrowRight";
import { Text } from "./Text";
import { cn } from "../utils";

export interface PromptSuggestionProps {
    title: string;
    description?: string;
    icon?: ElementType<{ size?: number | string; className?: string }>;
    iconSnippet?: ReactNode;
    disabled?: boolean;
    className?: string;
    onClick?: () => void;
}

export function PromptSuggestion({
    title,
    description,
    icon: Icon,
    iconSnippet,
    disabled = false,
    className,
    onClick,
}: PromptSuggestionProps) {
    return (
        <Button
            card
            disabled={disabled}
            onClick={onClick}
            className={cn("prompt-suggestion-card", className)}
        >
            {iconSnippet ? (
                <div className="suggestion-icon-wrap" aria-hidden="true">
                    {iconSnippet}
                </div>
            ) : Icon ? (
                <div className="suggestion-icon-wrap" aria-hidden="true">
                    <Icon size={16} />
                </div>
            ) : null}

            <div className="card-button-text">
                <Text variant="subheading">{title}</Text>
                {description && <Text variant="body">{description}</Text>}
            </div>

            <IconArrowRight />
        </Button>
    );
}

export default PromptSuggestion;
