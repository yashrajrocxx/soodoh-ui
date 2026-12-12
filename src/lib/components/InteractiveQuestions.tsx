import { useState, useEffect, useMemo, useRef, useCallback } from "react";
import { Badge } from "./Badge";
import { Button } from "./Button";
import { Input } from "./Input";
import { Spinner } from "./Spinner";
import { IconCheck } from "./icons/IconCheck";
import { cn } from "../utils";

export interface QuestionOption {
    id?: string;
    label: string;
    description?: string;
    recommended?: boolean;
}

export interface QuestionData {
    id: string;
    question: string;
    description?: string;
    category?: string;
    options?: (string | QuestionOption)[];
    isMultiSelect?: boolean;
    allowWriteIn?: boolean;
    placeholder?: string;
}

export interface QuestionResult {
    questionId: string;
    selectedOptions: string[];
    customResponse?: string;
    skipped?: boolean;
}

export interface InteractiveQuestionsProps {
    data: QuestionData;
    loading?: boolean;
    className?: string;
    onSubmit?: (result: QuestionResult) => void;
    onSkip?: () => void;
}

export function InteractiveQuestions({
    data,
    loading = false,
    className,
    onSubmit,
    onSkip,
}: InteractiveQuestionsProps) {
    const normalizedOptions = useMemo<QuestionOption[]>(() => {
        return (data.options ?? []).map((opt, idx) => {
            if (typeof opt === "string") {
                const isRec = opt.includes("(Recommended)");
                return {
                    id: `opt-${idx}`,
                    label: opt.replace("(Recommended)", "").trim(),
                    recommended: isRec,
                };
            }
            return {
                id: opt.id ?? `opt-${idx}`,
                label: opt.label,
                description: opt.description,
                recommended: opt.recommended,
            };
        });
    }, [data.options]);

    const [selectedSet, setSelectedSet] = useState<Set<string>>(() => {
        const initial = new Set<string>();
        const rec = normalizedOptions.find((o) => o.recommended);
        if (rec) {
            initial.add(rec.label);
        } else if (!data.isMultiSelect && normalizedOptions.length > 0) {
            const first = normalizedOptions[0];
            if (first) initial.add(first.label);
        }
        return initial;
    });

    const [customText, setCustomText] = useState("");

    useEffect(() => {
        const initial = new Set<string>();
        const rec = normalizedOptions.find((o) => o.recommended);
        if (rec) {
            initial.add(rec.label);
        } else if (!data.isMultiSelect && normalizedOptions.length > 0) {
            const first = normalizedOptions[0];
            if (first) initial.add(first.label);
        }
        setSelectedSet(initial);
    }, [normalizedOptions, data.isMultiSelect]);

    const isOptionSelected = (label: string) => selectedSet.has(label);

    const toggleOption = useCallback((label: string) => {
        if (loading) return;
        if (data.isMultiSelect) {
            setSelectedSet((prev) => {
                const next = new Set(prev);
                if (next.has(label)) {
                    next.delete(label);
                } else {
                    next.add(label);
                }
                return next;
            });
        } else {
            setSelectedSet(new Set([label]));
        }
    }, [loading, data.isMultiSelect]);

    const hasSelection = selectedSet.size > 0 || customText.trim().length > 0;

    const submit = useCallback(() => {
        if (loading || !hasSelection) return;
        onSubmit?.({
            questionId: data.id,
            selectedOptions: Array.from(selectedSet),
            customResponse: customText.trim() || undefined,
            skipped: false,
        });
    }, [loading, hasSelection, onSubmit, data.id, selectedSet, customText]);

    const skip = useCallback(() => {
        if (loading) return;
        onSkip?.();
    }, [loading, onSkip]);

    // Keep handlers in refs to avoid re-binding keydown listener on every render
    const handlersRef = useRef({ toggleOption, submit, normalizedOptions, loading });
    useEffect(() => {
        handlersRef.current = { toggleOption, submit, normalizedOptions, loading };
    });

    useEffect(() => {
        const handleKeyDown = (e: globalThis.KeyboardEvent) => {
            const { loading: isLoading, normalizedOptions: opts, toggleOption: toggle, submit: doSubmit } = handlersRef.current;
            if (isLoading) return;

            if (/^[1-9]$/.test(e.key) && !e.metaKey && !e.ctrlKey && !e.altKey) {
                if (e.target instanceof HTMLElement && ["INPUT", "TEXTAREA"].includes(e.target.tagName)) return;
                const index = parseInt(e.key, 10) - 1;
                if (index < opts.length) {
                    const opt = opts[index];
                    if (opt) {
                        e.preventDefault();
                        toggle(opt.label);
                    }
                }
            }

            if (e.key === "Enter" && !e.shiftKey) {
                if (e.target instanceof HTMLElement && e.target.tagName === "TEXTAREA") return;
                e.preventDefault();
                doSubmit();
            }
        };

        window.addEventListener("keydown", handleKeyDown);
        return () => window.removeEventListener("keydown", handleKeyDown);
    }, []); // Clean single listener binding with refs

    return (
        <div className={cn("soodoh-question-card", className)} role="region" aria-label="Interactive Question">
            <div className="question-header">
                <div className="header-titles">
                    <h4 className="question-title font-brand">{data.question}</h4>
                    {data.description && <p className="question-description">{data.description}</p>}
                </div>
                {data.isMultiSelect && <Badge variant="outline" className="mode-pill">Multi-select</Badge>}
            </div>

            {normalizedOptions.length > 0 && (
                <div
                    className="options-container"
                    role={data.isMultiSelect ? "group" : "radiogroup"}
                    aria-label="Options"
                >
                    {normalizedOptions.map((opt) => {
                        const selected = isOptionSelected(opt.label);
                        return (
                            <button
                                key={opt.id}
                                type="button"
                                className={cn("button card option-row", selected && "is-selected")}
                                role={data.isMultiSelect ? "checkbox" : "radio"}
                                aria-checked={selected}
                                onClick={() => toggleOption(opt.label)}
                            >
                                <div className="option-indicator" aria-hidden="true">
                                    {data.isMultiSelect ? (
                                        <span className={cn("checkbox-control", selected && "checked")}>
                                            {selected && <IconCheck size={12} />}
                                        </span>
                                    ) : (
                                        <span className={cn("radio-circle", selected && "checked")}>
                                            <span className="radio-inner" />
                                        </span>
                                    )}
                                </div>

                                <div className="option-content">
                                    <div className="option-label-line">
                                        <span className="option-label">{opt.label}</span>
                                        {opt.recommended && (
                                            <Badge variant="mono" className="rec-badge">
                                                Recommended
                                            </Badge>
                                        )}
                                    </div>
                                    {opt.description && <p className="option-desc">{opt.description}</p>}
                                </div>
                            </button>
                        );
                    })}
                </div>
            )}

            {data.allowWriteIn !== false && (
                <div className="write-in-wrap">
                    <Input
                        aria-label="Custom response"
                        value={customText}
                        onChange={(e) => setCustomText(e.target.value)}
                        placeholder={data.placeholder ?? "Other or custom guidance..."}
                        disabled={loading}
                    />
                </div>
            )}

            <div className="action-buttons question-footer">
                <Button transparent disabled={loading} onClick={skip}>
                    Skip
                </Button>

                <Button primary disabled={loading || !hasSelection} onClick={submit}>
                    {loading ? (
                        <>
                            <Spinner size={16} />
                            <span>Submitting...</span>
                        </>
                    ) : (
                        <span>Continue</span>
                    )}
                </Button>
            </div>
        </div>
    );
}

export default InteractiveQuestions;
