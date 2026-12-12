import { useState, useEffect, useRef } from "react";
import { Badge } from "./Badge";
import { Button } from "./Button";
import { Dropdown, type DropdownOption } from "./Dropdown";
import { IconCopy } from "./icons/IconCopy";
import { IconCheck } from "./icons/IconCheck";
import { Spinner } from "./Spinner";
import { InteractiveQuestions, type QuestionResult } from "./InteractiveQuestions";
import { cn } from "../utils";

export interface ActionApprovalData {
    id?: string;
    tool?: string;
    command?: string;
    question?: string;
    description?: string;
    risk_reason?: string;
    category?: string;
    options?: string[];
}

export interface ApprovalResult {
    approved: boolean;
    modifiedCommand?: string;
    scope?: string;
    userResponse?: string;
}

export interface ActionApprovalProps {
    action?: ActionApprovalData;
    title?: string;
    command?: string;
    question?: string;
    description?: string;
    risk?: string;
    scope?: string;
    loading?: boolean;
    className?: string;
    /**
     * Whether to display the category badge in the top right. Defaults to false.
     */
    showCategory?: boolean;
    onApprove?: (result: ApprovalResult) => void;
    onDeny?: () => void;
    onReject?: () => void;
}

const scopeOptions: DropdownOption[] = [
    { value: "once", label: "Allow once" },
    { value: "session", label: "Allow for session" },
    { value: "always", label: "Always allow" },
];

export function ActionApproval({
    action,
    title,
    command,
    question,
    description,
    risk,
    scope = "once",
    loading = false,
    className,
    showCategory = false,
    onApprove,
    onDeny,
    onReject,
}: ActionApprovalProps) {
    const effectiveId = action?.id ?? "action-1";
    const effectiveTool = action?.tool ?? "shell";
    const effectiveCommand = action?.command ?? command;
    const effectiveQuestion = action?.question ?? question ?? title;
    const effectiveDesc = action?.risk_reason ?? action?.description ?? description ?? (risk ? `Risk Level: ${risk}` : undefined);
    const effectiveCategory = action?.category ?? (risk ? `Risk: ${risk}` : undefined);
    const effectiveReject = onReject ?? onDeny;

    const isQuestion = effectiveTool === "ask_user" || (!effectiveCommand && Boolean(effectiveQuestion && action?.options));

    const [selectedScope, setSelectedScope] = useState(scope);
    const [commandText, setCommandText] = useState(effectiveCommand || "");
    const [isEditing, setIsEditing] = useState(false);
    const [copied, setCopied] = useState(false);
    const copyTimer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);

    useEffect(() => {
        setCommandText(effectiveCommand || "");
    }, [effectiveCommand]);

    useEffect(() => {
        return () => {
            if (copyTimer.current) clearTimeout(copyTimer.current);
        };
    }, []);

    const handleAllow = () => {
        if (loading) return;
        onApprove?.({
            approved: true,
            modifiedCommand: commandText !== effectiveCommand ? commandText : undefined,
            scope: selectedScope,
        });
    };

    const handleDeny = () => {
        if (loading) return;
        effectiveReject?.();
    };

    const copyCommand = async () => {
        if (!commandText) return;
        try {
            await navigator.clipboard.writeText(commandText);
            setCopied(true);
            if (copyTimer.current) clearTimeout(copyTimer.current);
            copyTimer.current = setTimeout(() => setCopied(false), 1800);
        } catch {
            // fallback
        }
    };

    const handleQuestionSubmit = (res: QuestionResult) => {
        onApprove?.({
            approved: true,
            userResponse: res.customResponse ?? res.selectedOptions[0],
        });
    };

    if (isQuestion) {
        return (
            <InteractiveQuestions
                data={{
                    id: effectiveId,
                    question: effectiveQuestion ?? "User input required",
                    category: effectiveCategory,
                    options: action?.options,
                    description: effectiveDesc,
                }}
                loading={loading}
                className={className}
                onSubmit={handleQuestionSubmit}
                onSkip={handleDeny}
            />
        );
    }

    return (
        <div className={cn("soodoh-action-card", className)} role="alertdialog" aria-label="Action Approval">
            <div className="action-header">
                <div className="action-title-group">
                    <h4 className="action-title font-brand">
                        {effectiveQuestion || (effectiveTool === "shell" ? "Execute Shell Command" : "Approve Action")}
                    </h4>
                    {effectiveDesc && (
                        <p className="action-desc">{effectiveDesc}</p>
                    )}
                </div>
                {showCategory && effectiveCategory && <Badge variant="outline">{effectiveCategory}</Badge>}
            </div>

            {commandText && (
                <div className="command-box">
                    <span className="prompt-sym font-mono" aria-hidden="true">$</span>
                    {isEditing ? (
                        <input
                            type="text"
                            value={commandText}
                            onChange={(e) => setCommandText(e.target.value)}
                            disabled={loading}
                            spellCheck="false"
                            className="command-input font-mono"
                            aria-label="Edit Command"
                        />
                    ) : (
                        <code className="command-text font-mono">{commandText}</code>
                    )}

                    <div className="command-actions">
                        <button
                            type="button"
                            className="text-btn font-mono"
                            onClick={() => setIsEditing(!isEditing)}
                        >
                            {isEditing ? "Done" : "Edit"}
                        </button>
                        <Button
                            circle
                            transparent
                            onClick={copyCommand}
                            title="Copy command"
                            aria-label="Copy command"
                            className="command-copy-btn"
                        >
                            {copied ? <IconCheck size={14} /> : <IconCopy size={14} />}
                        </Button>
                    </div>
                </div>
            )}

            <div className="action-footer">
                <div className="footer-scope">
                    <span className="scope-text">Scope:</span>
                    <Dropdown
                        small
                        pill
                        options={scopeOptions}
                        value={selectedScope}
                        onChange={(v: string) => setSelectedScope(v)}
                        aria-label="Approval Scope"
                    />
                </div>

                <div className="action-buttons">
                    <Button disabled={loading} onClick={handleDeny} className="action-deny-btn">
                        Deny
                    </Button>

                    <Button primary disabled={loading} onClick={handleAllow} className="action-approve-btn">
                        {loading ? (
                            <>
                                <Spinner size={16} />
                                <span>Approving...</span>
                            </>
                        ) : (
                            <span>Approve</span>
                        )}
                    </Button>
                </div>
            </div>
        </div>
    );
}

export default ActionApproval;
