import { useMemo } from "react";
import { ChainOfThought } from "./ChainOfThought";
import { ChainOfThoughtStep } from "./ChainOfThoughtStep";
import { Spinner } from "./Spinner";
import { Sources, type SourceItem } from "./Sources";
import { TerminalBlock } from "./TerminalBlock";
import { IconBrain } from "./icons/IconBrain";
import { IconSearch } from "./icons/IconSearch";
import { IconTerminal } from "./icons/IconTerminal";
import { cn } from "../utils";

export interface TimelineStep {
    type: "think" | "search" | "tool";
    title?: string;
    steps?: string[];
    query?: string;
    toolName?: string;
    output?: string;
    sources?: SourceItem[];
}

export interface ActivityData {
    phase?: "thinking" | "searching" | "executing" | "done";
    thinkingSteps?: string[];
    searchQuery?: string;
    sources?: SourceItem[];
    timeline?: TimelineStep[];
}

export interface ActivityTimelineProps {
    activity: ActivityData;
    streaming?: boolean;
    className?: string;
}

export function ActivityTimeline({
    activity,
    streaming = false,
    className,
}: ActivityTimelineProps) {
    const active = streaming && activity.phase !== "done";

    const steps = useMemo(() => {
        if (activity.timeline && activity.timeline.length > 0) {
            return activity.timeline;
        }

        const list: TimelineStep[] = [];
        if (activity.thinkingSteps && activity.thinkingSteps.length > 0) {
            list.push({
                type: "think",
                title:
                    active && activity.phase === "thinking"
                        ? "Reasoning phase: Understanding & planning"
                        : "Analysis & Reasoning",
                steps: activity.thinkingSteps,
            });
        }
        if (activity.searchQuery) {
            list.push({
                type: "search",
                title: `Research phase: ${activity.searchQuery}`,
                query: activity.searchQuery,
                sources: activity.sources,
            });
        }
        return list;
    }, [activity, active]);

    if (!steps.length) return null;

    return (
        <div className={cn("activity-timeline-root", className)}>
            <ChainOfThought>
                {steps.map((step, idx) => {
                    const isCurrentActive = active && idx === steps.length - 1;
                    const isLast = idx === steps.length - 1;

                    const stepKey = step.title ? `${step.type}-${step.title}` : `${step.type}-${idx}`;

                    if (step.type === "think") {
                        return (
                            <ChainOfThoughtStep
                                key={stepKey}
                                title={
                                    step.title ||
                                    (isCurrentActive
                                        ? "Reasoning and formulating plan"
                                        : "Thought process")
                                }
                                subtitle={step.steps && step.steps.length > 0 ? `${step.steps.length} reasoning steps` : undefined}
                                active={isCurrentActive}
                                status={isCurrentActive ? "running" : "done"}
                                isLast={isLast}
                                icon={<IconBrain size={13} />}
                            >
                                {step.steps && step.steps.length > 0 ? (
                                    <div className="think-steps-list">
                                        {step.steps.map((s, sIdx) => (
                                            <div key={sIdx} className="think-step-item">
                                                <span>{s}</span>
                                            </div>
                                        ))}
                                    </div>
                                ) : isCurrentActive ? (
                                    <div className="streaming-indicator-line">
                                        <Spinner size={12} />
                                        <span>Formulating approach and analyzing context...</span>
                                    </div>
                                ) : null}
                            </ChainOfThoughtStep>
                        );
                    }

                    if (step.type === "search") {
                        return (
                            <ChainOfThoughtStep
                                key={stepKey}
                                title={
                                    step.title ||
                                    (step.query
                                        ? `Searched the web for "${step.query}"`
                                        : "Web research")
                                }
                                subtitle={step.sources?.length ? `${step.sources.length} sources reviewed` : undefined}
                                active={isCurrentActive}
                                status={isCurrentActive ? "running" : "done"}
                                isLast={isLast}
                                icon={<IconSearch size={13} />}
                            >
                                {step.sources && step.sources.length > 0 ? (
                                    <Sources sources={step.sources} />
                                ) : isCurrentActive ? (
                                    <div className="streaming-indicator-line">
                                        <Spinner size={12} />
                                        <span>Querying real-time search engine...</span>
                                    </div>
                                ) : null}
                            </ChainOfThoughtStep>
                        );
                    }

                    if (step.type === "tool") {
                        return (
                            <ChainOfThoughtStep
                                key={stepKey}
                                title={
                                    step.title ||
                                    `Called tool: ${step.toolName || "tool"}`
                                }
                                subtitle={step.query}
                                active={isCurrentActive}
                                status={isCurrentActive ? "running" : "done"}
                                isLast={isLast}
                                icon={<IconTerminal size={13} />}
                            >
                                {(step.toolName === "shell" || step.output) && (
                                    <TerminalBlock
                                        command={step.query || step.toolName || "run"}
                                        output={step.output || ""}
                                        isRunning={isCurrentActive}
                                    />
                                )}
                                {step.sources && step.sources.length > 0 && (
                                    <Sources sources={step.sources} />
                                )}
                            </ChainOfThoughtStep>
                        );
                    }

                    return null;
                })}
            </ChainOfThought>

            {active && (
                <div className="timeline-active-footer">
                    <Spinner size={14} />
                    <span className="active-footer-text">Processing next step…</span>
                </div>
            )}
        </div>
    );
}

export default ActivityTimeline;
