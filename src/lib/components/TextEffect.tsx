import type { HTMLAttributes, ElementType } from "react";
import { cn } from "../utils";

export interface TextEffectProps extends HTMLAttributes<HTMLElement> {
    text: string;
    speed?: number;
    as?: ElementType;
    className?: string;
}

export function TextEffect({
    text = "",
    speed = 20,
    as: Component = "span",
    className,
    ...rest
}: TextEffectProps) {
    const words = text.split(/(\s+)/);

    return (
        <Component className={cn("text-effect-root", className)} {...rest}>
            {words.map((word, idx) => {
                if (/^\s+$/.test(word)) {
                    return <span key={`${idx}-${word}`}>{word}</span>;
                }
                return (
                    <span
                        key={`${idx}-${word}`}
                        className="effect-word"
                        style={{ animationDelay: `${idx * speed}ms` }}
                    >
                        {word}
                    </span>
                );
            })}
        </Component>
    );
}

export default TextEffect;
