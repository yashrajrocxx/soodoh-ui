import { useState, useEffect, useRef, useMemo } from "react";
import { Button } from "./Button";
import { IconCopy } from "./icons/IconCopy";
import { IconCheck } from "./icons/IconCheck";
import { cn } from "../utils";

export interface CodeBlockProps {
    code?: string;
    language?: string;
    filename?: string;
    lineNumbers?: boolean;
    maxHeight?: string;
    className?: string;
    onCopy?: () => void;
}

interface SyntaxToken {
    text: string;
    type?: string;
}

// Zero-dependency GitHub-style syntax tokenizer
function tokenizeLine(line: string): SyntaxToken[] {
    if (!line) return [{ text: "" }];

    const tokens: SyntaxToken[] = [];
    const pattern = /(?<comment>\/\/.*|\/\*.*?\*\/|#.*)|(?<string>"(?:[^"\\]|\\.)*"|'(?:[^'\\]|\\.)*'|`(?:[^`\\]|\\.)*`)|(?<jsxTag><\/?(?:[A-Za-z0-9_]+:)?([A-Za-z0-9_]+))|(?<jsxCloseTag>\/?>)|(?<keyword>\b(?:import|export|from|default|function|return|const|let|var|if|else|switch|case|break|continue|for|while|do|try|catch|finally|throw|class|extends|interface|type|implements|new|async|await|typeof|instanceof|void|yield|as|in|of)\b)|(?<boolean>\b(?:true|false|null|undefined|NaN)\b)|(?<prop>\b[a-zA-Z0-9_-]+(?=\s*=))|(?<component>\b[A-Z][a-zA-Z0-9_]*\b)|(?<fnCall>\b[a-zA-Z_$][a-zA-Z0-9_$]*(?=\s*\())|(?<number>\b\d+(?:\.\d+)?(?:px|rem|em|ms|s|%)?\b)|(?<operator>=>|===|!==|==|!=|<=|>=|&&|\|\||[+\-*/%&|^~!=<>?:])|(?<punctuation>[{}()[\].,;])/g;

    let lastIndex = 0;
    let match: RegExpExecArray | null;

    while ((match = pattern.exec(line)) !== null) {
        if (match.index > lastIndex) {
            tokens.push({ text: line.slice(lastIndex, match.index) });
        }

        const groups = match.groups || {};
        let type: string | undefined;

        if (groups.comment) {
            type = "syn-comment";
        } else if (groups.string) {
            type = "syn-string";
        } else if (groups.jsxTag) {
            const tagName = match[0].replace(/^<\/?/, "");
            type = /^[A-Z]/.test(tagName) ? "syn-component" : "syn-tag";
        } else if (groups.jsxCloseTag) {
            type = "syn-tag";
        } else if (groups.keyword) {
            type = "syn-keyword";
        } else if (groups.boolean) {
            type = "syn-boolean";
        } else if (groups.prop) {
            type = "syn-prop";
        } else if (groups.component) {
            type = "syn-component";
        } else if (groups.fnCall) {
            type = "syn-function";
        } else if (groups.number) {
            type = "syn-number";
        } else if (groups.operator) {
            type = "syn-operator";
        } else if (groups.punctuation) {
            type = "syn-punctuation";
        }

        tokens.push({ text: match[0], type });
        lastIndex = pattern.lastIndex;
    }

    if (lastIndex < line.length) {
        tokens.push({ text: line.slice(lastIndex) });
    }

    return tokens;
}

export function CodeBlock({
    code = "",
    language = "text",
    filename,
    lineNumbers = false,
    maxHeight = "420px",
    className,
    onCopy,
}: CodeBlockProps) {
    const [copied, setCopied] = useState(false);
    const copyTimer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);

    useEffect(() => {
        return () => {
            if (copyTimer.current) clearTimeout(copyTimer.current);
        };
    }, []);

    const safeCode = code || "";

    const handleCopy = async () => {
        try {
            await navigator.clipboard.writeText(safeCode);
            setCopied(true);
            onCopy?.();
            if (copyTimer.current) clearTimeout(copyTimer.current);
            copyTimer.current = setTimeout(() => setCopied(false), 2000);
        } catch (e) {
            console.error("Failed to copy code:", e);
        }
    };

    const lines = useMemo(() => safeCode.split(/\r?\n/), [safeCode]);
    const tokenizedLines = useMemo(() => lines.map((line) => tokenizeLine(line)), [lines]);

    return (
        <div className={cn("code-block-container", className)}>
            <div className="code-block-header">
                <div className="header-info">
                    <span className="language-pill font-mono">{language}</span>
                    {filename && (
                        <>
                            <span className="file-divider">/</span>
                            <span className="filename-text font-mono">{filename}</span>
                        </>
                    )}
                </div>

                <Button
                    circle
                    transparent
                    style={{ ["--size" as any]: "26px" }}
                    className="copy-button"
                    title={copied ? "Copied" : "Copy code"}
                    aria-label="Copy code"
                    onClick={handleCopy}
                >
                    {copied ? <IconCheck size={13} /> : <IconCopy size={13} />}
                </Button>
            </div>

            <div className="code-viewer-wrap" style={{ maxHeight }}>
                {lineNumbers && (
                    <div className="line-numbers-col font-mono" aria-hidden="true">
                        {lines.map((_, idx) => (
                            <span key={idx} className="line-num">
                                {idx + 1}
                            </span>
                        ))}
                    </div>
                )}
                <pre className="code-pre font-mono">
                    <code>
                        {tokenizedLines.map((toks, lineIdx) => (
                            <span key={lineIdx} className="code-line">
                                {toks.map((tok, tIdx) =>
                                    tok.type ? (
                                        <span key={tIdx} className={tok.type}>
                                            {tok.text}
                                        </span>
                                    ) : (
                                        tok.text
                                    )
                                )}
                                {lineIdx < tokenizedLines.length - 1 ? "\n" : ""}
                            </span>
                        ))}
                    </code>
                </pre>
            </div>
        </div>
    );
}

export default CodeBlock;
