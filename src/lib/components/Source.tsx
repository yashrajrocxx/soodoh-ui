import { CitationChip } from "./CitationChip";

export interface SourceProps {
    href: string;
    domain?: string;
    title?: string;
    snippet?: string;
    index?: number | string;
    showFavicon?: boolean;
    className?: string;
}

export function Source({
    href,
    domain,
    title,
    snippet,
    index,
    showFavicon = true,
    className,
}: SourceProps) {
    return (
        <CitationChip
            href={href}
            label={domain}
            title={title}
            snippet={snippet}
            index={index}
            showFavicon={showFavicon}
            className={className}
        />
    );
}

export default Source;
