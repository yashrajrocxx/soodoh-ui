import React from 'react';
import { cn } from '../../utils';

export interface ProseMarkdownProps {
  /** Markdown-flavored text (headings, lists, code fences, inline code, links, bold/italic, blockquotes). */
  content: string;
  className?: string;
}

function renderInline(text: string): React.ReactNode {
  const parts: React.ReactNode[] = [];
  const regex = /(\*\*[^*]+\*\*|\*[^*]+\*|`[^`]+`|\[[^\]]+\]\([^)]+\))/g;
  let lastIndex = 0;
  let match: RegExpExecArray | null;
  let key = 0;

  while ((match = regex.exec(text)) !== null) {
    if (match.index > lastIndex) {
      parts.push(text.slice(lastIndex, match.index));
    }
    const token = match[0];
    if (token.startsWith('**') && token.endsWith('**')) {
      parts.push(
        <strong key={key++} className="font-semibold text-[var(--text-default)]">
          {token.slice(2, -2)}
        </strong>,
      );
    } else if (token.startsWith('*') && token.endsWith('*')) {
      parts.push(<em key={key++}>{token.slice(1, -1)}</em>);
    } else if (token.startsWith('`') && token.endsWith('`')) {
      parts.push(
        <code
          key={key++}
          className="rounded-md border border-[var(--border-default)] bg-[var(--state-soft)] px-1.5 py-0.5 font-mono text-[13px] text-[var(--text-default)]"
        >
          {token.slice(1, -1)}
        </code>,
      );
    } else if (token.startsWith('[')) {
      const linkMatch = token.match(/^\[([^\]]+)\]\(([^)]+)\)$/);
      if (linkMatch) {
        const [, label, href] = linkMatch;
        const isSafe = /^(https?:\/\/|\/|#)/.test(href);
        parts.push(
          isSafe ? (
            <a
              key={key++}
              href={href}
              target={href.startsWith('http') ? '_blank' : undefined}
              rel={href.startsWith('http') ? 'noreferrer' : undefined}
              className="text-[#fa500f] underline decoration-[#fa500f]/40 underline-offset-2 hover:decoration-[#fa500f]"
            >
              {label}
            </a>
          ) : (
            <span key={key++}>{label}</span>
          ),
        );
      } else {
        parts.push(token);
      }
    }
    lastIndex = regex.lastIndex;
  }

  if (lastIndex < text.length) {
    parts.push(text.slice(lastIndex));
  }
  return parts.length > 0 ? parts : text;
}

/**
 * Lightweight editorial markdown renderer for AI responses and documentation previews.
 */
export const ProseMarkdown: React.FC<ProseMarkdownProps> = ({ content, className }) => {
  const lines = content.split('\n');
  const elements: React.ReactNode[] = [];
  let inCode = false;
  let codeLang = '';
  let codeLines: string[] = [];
  let i = 0;

  while (i < lines.length) {
    const line = lines[i];

    if (line.trim().startsWith('```')) {
      if (!inCode) {
        inCode = true;
        codeLang = line.trim().slice(3).trim();
        codeLines = [];
      } else {
        elements.push(
          <div
            key={`code-${i}`}
            className="my-3 overflow-hidden rounded-xl border border-[var(--border-default)] bg-[var(--bg-card)]"
          >
            <div className="flex items-center justify-between border-b border-[var(--border-default)] bg-[var(--bg-subtle)] px-3.5 py-1.5 text-[11px] font-mono uppercase tracking-[0.06em] text-[var(--text-muted)]">
              <span>{codeLang || 'code'}</span>
              <span>{codeLines.length} lines</span>
            </div>
            <pre className="soodoh-scrollbar overflow-x-auto p-3.5 font-mono text-[13px] leading-[1.55] text-[var(--text-default)]">
              <code>{codeLines.join('\n')}</code>
            </pre>
          </div>,
        );
        inCode = false;
        codeLang = '';
        codeLines = [];
      }
      i++;
      continue;
    }

    if (inCode) {
      codeLines.push(line);
      i++;
      continue;
    }

    if (line.startsWith('### ')) {
      elements.push(
        <h3 key={`h3-${i}`} className="mb-1.5 mt-4 text-[16px] font-semibold text-[var(--text-default)]">
          {renderInline(line.slice(4))}
        </h3>,
      );
      i++;
      continue;
    }

    if (line.startsWith('## ')) {
      elements.push(
        <h2 key={`h2-${i}`} className="mb-2 mt-5 text-[18px] font-semibold text-[var(--text-default)]">
          {renderInline(line.slice(3))}
        </h2>,
      );
      i++;
      continue;
    }

    if (line.startsWith('> ')) {
      elements.push(
        <blockquote
          key={`bq-${i}`}
          className="my-2.5 border-l-2 border-[#fa500f]/60 pl-3.5 text-[14.5px] italic text-[var(--text-subtle)]"
        >
          {renderInline(line.slice(2))}
        </blockquote>,
      );
      i++;
      continue;
    }

    if (/^[-*]\s+/.test(line)) {
      const listItems: string[] = [];
      while (i < lines.length && /^[-*]\s+/.test(lines[i])) {
        listItems.push(lines[i].replace(/^[-*]\s+/, ''));
        i++;
      }
      elements.push(
        <ul key={`ul-${i}`} className="my-2 list-disc space-y-1.5 pl-5 text-[15px] leading-[1.6] text-[var(--text-default)]">
          {listItems.map((item, idx) => (
            <li key={idx}>{renderInline(item)}</li>
          ))}
        </ul>,
      );
      continue;
    }

    if (/^\d+\.\s+/.test(line)) {
      const listItems: string[] = [];
      while (i < lines.length && /^\d+\.\s+/.test(lines[i])) {
        listItems.push(lines[i].replace(/^\d+\.\s+/, ''));
        i++;
      }
      elements.push(
        <ol key={`ol-${i}`} className="my-2 list-decimal space-y-1.5 pl-5 text-[15px] leading-[1.6] text-[var(--text-default)]">
          {listItems.map((item, idx) => (
            <li key={idx}>{renderInline(item)}</li>
          ))}
        </ol>,
      );
      continue;
    }

    if (line.trim() === '') {
      elements.push(<div key={`sp-${i}`} className="h-2" />);
      i++;
      continue;
    }

    elements.push(
      <p key={`p-${i}`} className="text-[15.5px] leading-[1.65] text-[var(--text-default)]">
        {renderInline(line)}
      </p>,
    );
    i++;
  }

  return <div className={cn('space-y-1.5', className)}>{elements}</div>;
};
