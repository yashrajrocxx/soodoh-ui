import { useState, useMemo, useRef, useEffect, type ReactNode } from "react";
import { Button } from "./Button";
import { IconCopy } from "./icons/IconCopy";
import { IconCheck } from "./icons/IconCheck";
import { IconRotateCcw } from "./icons/IconRotateCcw";
import { ActivityTimeline, type ActivityData } from "./ActivityTimeline";
import { ActionApproval, type ActionApprovalData, type ApprovalResult } from "./ActionApproval";
import { cn } from "../utils";

export interface ChatMessage {
    id: string;
    role: "user" | "assistant";
    content: string;
    activity?: ActivityData;
    pendingAction?: ActionApprovalData;
    streaming?: boolean;
}

export interface MessageBubbleProps {
    message: ChatMessage;
    className?: string;
    contentSnippet?: (content: string) => ReactNode;
    onRegenerate?: (msg: ChatMessage) => void;
    onActionApprove?: (result: ApprovalResult) => void;
    onActionDeny?: () => void;
}

const renderInline = (str: string) => {
    return str
        .replace(/&/g, "&amp;")
        .replace(/</g, "&lt;")
        .replace(/>/g, "&gt;")
        .replace(/"/g, "&quot;")
        .replace(/'/g, "&#39;")
        .replace(/\*\*([^*]+)\*\*/g, "<strong>$1</strong>")
        .replace(/`([^`]+)`/g, "<code class=\"msg-inline-code\">$1</code>")
        .replace(/\n/g, "<br />");
};

const renderMarkdownToHtml = (raw: string) => {
    if (!raw) return "";
    const blocks = raw.split(/\n\n+/);
    return blocks
        .map((block) => {
            const trimmed = block.trim();
            if (trimmed.startsWith("### ")) {
                return `<h3 class="msg-h3">${renderInline(trimmed.slice(4))}</h3>`;
            }
            if (trimmed.startsWith("## ")) {
                return `<h2 class="msg-h2">${renderInline(trimmed.slice(3))}</h2>`;
            }
            if (trimmed.startsWith("# ")) {
                return `<h1 class="msg-h1">${renderInline(trimmed.slice(2))}</h1>`;
            }

            if (/^\d+\.\s+/m.test(trimmed)) {
                const items = trimmed.split(/\n(?=\d+\.\s+)/);
                const listItems = items
                    .map((it) => `<li>${renderInline(it.replace(/^\d+\.\s+/, ""))}</li>`)
                    .join("");
                return `<ol class="msg-ol">${listItems}</ol>`;
            }

            if (/^[-*]\s+/m.test(trimmed)) {
                const items = trimmed.split(/\n(?=[-*]\s+)/);
                const listItems = items
                    .map((it) => `<li>${renderInline(it.replace(/^[-*]\s+/, ""))}</li>`)
                    .join("");
                return `<ul class="msg-ul">${listItems}</ul>`;
            }

            return `<p class="msg-p">${renderInline(trimmed)}</p>`;
        })
        .join("");
};

export function MessageBubble({
    message,
    className,
    contentSnippet,
    onRegenerate,
    onActionApprove,
    onActionDeny,
}: MessageBubbleProps) {
    const [copied, setCopied] = useState(false);
    const copyTimerRef = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
    const isUser = message.role === "user";

    useEffect(() => {
        return () => {
            if (copyTimerRef.current) clearTimeout(copyTimerRef.current);
        };
    }, []);

    const copyText = async () => {
        try {
            await navigator.clipboard.writeText(message.content);
            setCopied(true);
            if (copyTimerRef.current) clearTimeout(copyTimerRef.current);
            copyTimerRef.current = setTimeout(() => setCopied(false), 2000);
        } catch (e) {
            console.error("Copy failed", e);
        }
    };

    const renderedHtml = useMemo(() => renderMarkdownToHtml(message.content), [message.content]);

    return (
        <div
            className={cn(
                "message-bubble-row",
                isUser ? "user-row" : "assistant-row",
                className
            )}
        >
            {isUser ? (
                <div className="user-bubble">
                    <p className="user-content">{message.content}</p>
                </div>
            ) : (
                <div className="assistant-column">
                    {message.activity && (
                        <ActivityTimeline
                            activity={message.activity}
                            streaming={message.streaming}
                        />
                    )}

                    {message.pendingAction && (
                        <ActionApproval
                            action={message.pendingAction}
                            onApprove={onActionApprove}
                            onDeny={onActionDeny}
                        />
                    )}

                    {message.content && (
                        <div className="assistant-prose">
                            {contentSnippet ? (
                                contentSnippet(message.content)
                            ) : (
                                <div
                                    className="markdown-body"
                                    dangerouslySetInnerHTML={{ __html: renderedHtml }}
                                />
                            )}
                        </div>
                    )}

                    {!message.streaming && message.content && (
                        <div className="assistant-actions-bar">
                            <Button
                                circle
                                style={{ ["--size" as any]: "28px" }}
                                className="msg-action-btn"
                                title={copied ? "Copied" : "Copy message"}
                                aria-label="Copy message"
                                onClick={copyText}
                            >
                                {copied ? <IconCheck size={13} /> : <IconCopy size={13} />}
                            </Button>

                            {onRegenerate && (
                                <Button
                                    circle
                                    style={{ ["--size" as any]: "28px" }}
                                    className="msg-action-btn"
                                    title="Regenerate response"
                                    aria-label="Regenerate response"
                                    onClick={() => onRegenerate(message)}
                                >
                                    <IconRotateCcw size={13} />
                                </Button>
                            )}
                        </div>
                    )}
                </div>
            )}
        </div>
    );
}

export default MessageBubble;
