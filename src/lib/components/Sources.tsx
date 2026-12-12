import { Source } from "./Source";
import { cn } from "../utils";

export interface SourceItem {
    url: string;
    domain?: string;
    title?: string;
    snippet?: string;
}

export interface SourcesProps {
    sources?: SourceItem[];
    className?: string;
}

export function Sources({ sources = [], className }: SourcesProps) {
    if (!sources || sources.length === 0) return null;

    return (
        <div className={cn("sources-list", className)}>
            {sources.map((s, idx) => (
                <Source
                    key={`${s.url}-${idx}`}
                    href={s.url}
                    domain={s.domain}
                    title={s.title}
                    snippet={s.snippet}
                    index={idx + 1}
                />
            ))}
        </div>
    );
}

export default Sources;
