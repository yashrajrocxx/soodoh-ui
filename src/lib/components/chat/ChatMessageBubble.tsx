import React from 'react';
import {
  Check,
  Copy,
  FileText,
  Pencil,
  RotateCcw,
  ThumbsDown,
  ThumbsUp,
  Trash2,
  Volume2,
} from 'lucide-react';
import { ProseMarkdown } from './ProseMarkdown';
import { cn, useCopyToClipboard } from '../../utils';

export interface ChatMessageItem {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  createdAt?: string;
  attachments?: Array<{ id: string; name: string; size?: string }>;
  feedback?: 'up' | 'down' | null;
}

export interface ChatMessageBubbleProps {
  message: ChatMessageItem;
  /** Keep assistant action bar always visible (typical for the final response in a thread). */
  isLastAssistant?: boolean;
  onCopy?: (content: string) => void;
  onEdit?: (message: ChatMessageItem) => void;
  onDelete?: (id: string) => void;
  onRegenerate?: (id: string) => void;
  onFeedback?: (id: string, vote: 'up' | 'down') => void;
  onSpeak?: (content: string) => void;
  className?: string;
}

/**
 * Editorial chat message bubble supporting user pills and rich assistant ProseMarkdown turns
 * with Soodoh hover-only action chrome (`opacity-0 group-hover:opacity-100 focus-within:opacity-100`).
 */
export const ChatMessageBubble: React.FC<ChatMessageBubbleProps> = ({
  message,
  isLastAssistant = false,
  onCopy,
  onEdit,
  onDelete,
  onRegenerate,
  onFeedback,
  onSpeak,
  className,
}) => {
  const { copied, copy } = useCopyToClipboard();

  const handleCopy = () => {
    copy(message.content);
    onCopy?.(message.content);
  };

  if (message.role === 'user') {
    return (
      <div className={cn('group flex flex-col items-end gap-1.5', className)}>
        {message.attachments && message.attachments.length > 0 && (
          <div className="flex flex-wrap justify-end gap-1.5">
            {message.attachments.map((file) => (
              <span
                key={file.id}
                className="inline-flex items-center gap-1.5 rounded-lg border border-[var(--border-default)] bg-[var(--bg-card)] px-2.5 py-1 text-[12px] text-[var(--text-subtle)]"
              >
                <FileText className="h-3.5 w-3.5 text-[#fa500f]" />
                <span className="max-w-[160px] truncate">{file.name}</span>
                {file.size && <span className="text-[var(--text-muted)]">{file.size}</span>}
              </span>
            ))}
          </div>
        )}

        <div className="max-w-[85%] rounded-[20px] bg-[var(--bg-user-bubble)] px-4 py-2.5 text-[15px] leading-[1.6] text-[var(--text-default)] sm:max-w-[75%]">
          <p className="whitespace-pre-wrap break-words">{message.content}</p>
        </div>

        <div className="flex items-center gap-1 text-[11.5px] text-[var(--text-muted)] opacity-0 transition-opacity duration-150 group-hover:opacity-100 focus-within:opacity-100">
          {message.createdAt && <span className="mr-1 font-mono text-[11px]">{message.createdAt}</span>}
          <button
            type="button"
            onClick={handleCopy}
            className="flex h-6 w-6 items-center justify-center rounded-md hover:bg-[var(--state-ghost-hover)] hover:text-[var(--text-default)]"
            aria-label="Copy prompt"
            title={copied ? 'Copied' : 'Copy prompt'}
          >
            {copied ? <Check className="h-3.5 w-3.5 text-emerald-500" /> : <Copy className="h-3.5 w-3.5" />}
          </button>
          {onEdit && (
            <button
              type="button"
              onClick={() => onEdit(message)}
              className="flex h-6 w-6 items-center justify-center rounded-md hover:bg-[var(--state-ghost-hover)] hover:text-[var(--text-default)]"
              aria-label="Edit prompt"
              title="Edit"
            >
              <Pencil className="h-3.5 w-3.5" />
            </button>
          )}
          {onDelete && (
            <button
              type="button"
              onClick={() => onDelete(message.id)}
              className="flex h-6 w-6 items-center justify-center rounded-md hover:bg-red-500/10 hover:text-red-500"
              aria-label="Delete prompt"
              title="Delete"
            >
              <Trash2 className="h-3.5 w-3.5" />
            </button>
          )}
        </div>
      </div>
    );
  }

  return (
    <div className={cn('group flex flex-col items-start gap-2', className)}>
      <div className="w-full min-w-0 text-[var(--text-default)]">
        <ProseMarkdown content={message.content} />
      </div>

      <div
        className={cn(
          'flex flex-wrap items-center gap-1 text-[var(--text-muted)] transition-opacity duration-150',
          isLastAssistant
            ? 'opacity-100'
            : 'opacity-0 group-hover:opacity-100 focus-within:opacity-100',
        )}
      >
        <button
          type="button"
          onClick={handleCopy}
          className="flex h-7 items-center gap-1 rounded-lg px-2 text-[12px] transition-colors hover:bg-[var(--state-ghost-hover)] hover:text-[var(--text-default)]"
          title={copied ? 'Copied' : 'Copy response'}
        >
          {copied ? <Check className="h-3.5 w-3.5 text-emerald-500" /> : <Copy className="h-3.5 w-3.5" />}
          <span className="hidden sm:inline">{copied ? 'Copied' : 'Copy'}</span>
        </button>

        {onFeedback && (
          <>
            <button
              type="button"
              onClick={() => onFeedback(message.id, 'up')}
              className={cn(
                'flex h-7 w-7 items-center justify-center rounded-lg transition-colors hover:bg-[var(--state-ghost-hover)]',
                message.feedback === 'up' && 'bg-[var(--state-soft)] text-emerald-600 dark:text-emerald-400',
              )}
              aria-label="Helpful response"
              title="Good response"
            >
              <ThumbsUp className="h-3.5 w-3.5" />
            </button>
            <button
              type="button"
              onClick={() => onFeedback(message.id, 'down')}
              className={cn(
                'flex h-7 w-7 items-center justify-center rounded-lg transition-colors hover:bg-[var(--state-ghost-hover)]',
                message.feedback === 'down' && 'bg-red-500/10 text-red-500',
              )}
              aria-label="Needs improvement"
              title="Bad response"
            >
              <ThumbsDown className="h-3.5 w-3.5" />
            </button>
          </>
        )}

        {onRegenerate && (
          <button
            type="button"
            onClick={() => onRegenerate(message.id)}
            className="flex h-7 items-center gap-1 rounded-lg px-2 text-[12px] transition-colors hover:bg-[var(--state-ghost-hover)] hover:text-[var(--text-default)]"
            title="Regenerate response"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            <span className="hidden sm:inline">Retry</span>
          </button>
        )}

        {onSpeak && (
          <button
            type="button"
            onClick={() => onSpeak(message.content)}
            className="flex h-7 w-7 items-center justify-center rounded-lg transition-colors hover:bg-[var(--state-ghost-hover)] hover:text-[var(--text-default)]"
            aria-label="Read aloud"
            title="Read aloud"
          >
            <Volume2 className="h-3.5 w-3.5" />
          </button>
        )}

        {message.createdAt && (
          <span className="ml-1.5 font-mono text-[11px] text-[var(--text-muted)]">{message.createdAt}</span>
        )}
      </div>
    </div>
  );
};
