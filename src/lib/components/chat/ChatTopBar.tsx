import React from 'react';
import { PanelLeft, Menu, Pin, Share2 } from 'lucide-react';
import { TemporaryChatIcon } from '../SoodohIcons';
import { cn } from '../../utils';

export interface ChatTopBarProps {
  /** Mobile drawer menu button handler. */
  onOpenMobileSidebar?: () => void;
  /** Desktop sidebar expand handler (shown only when sidebar is collapsed). */
  isSidebarCollapsed?: boolean;
  onExpandSidebar?: () => void;
  /** Active thread title (omit on fresh new-chat canvas). */
  title?: string;
  /** Pin toggle for active thread. */
  pinned?: boolean;
  onTogglePin?: () => void;
  /** Share button callback for active thread. */
  onShare?: () => void;
  /** Temporary chat toggle state + callback (kept isolated on right edge). */
  isTemporaryChat?: boolean;
  onToggleTemporaryChat?: () => void;
  showTemporaryButton?: boolean;
  className?: string;
}

/**
 * Sticky 52px frosted chat canvas header bar with collapsed sidebar trigger,
 * active thread controls, and isolated Temporary Chat button.
 */
export const ChatTopBar: React.FC<ChatTopBarProps> = ({
  onOpenMobileSidebar,
  isSidebarCollapsed = false,
  onExpandSidebar,
  title,
  pinned = false,
  onTogglePin,
  onShare,
  isTemporaryChat = false,
  onToggleTemporaryChat,
  showTemporaryButton = true,
  className,
}) => {
  return (
    <header
      className={cn(
        'sticky top-0 z-10 flex h-[52px] shrink-0 items-center justify-between gap-2 bg-[var(--bg-default)]/85 px-3 sm:px-4 backdrop-blur-md transition-colors',
        className,
      )}
    >
      <div className="flex min-w-0 items-center gap-2">
        {onOpenMobileSidebar && (
          <button
            type="button"
            onClick={onOpenMobileSidebar}
            className="flex h-8 w-8 items-center justify-center rounded-lg text-[var(--text-subtle)] transition-colors hover:bg-[var(--state-ghost-hover)] hover:text-[var(--text-default)] lg:hidden"
            aria-label="Open sidebar"
          >
            <Menu className="h-[18px] w-[18px]" />
          </button>
        )}

        {isSidebarCollapsed && onExpandSidebar && (
          <button
            type="button"
            onClick={onExpandSidebar}
            className="hidden h-8 w-8 items-center justify-center rounded-lg text-[var(--text-subtle)] transition-colors hover:bg-[var(--state-ghost-hover)] hover:text-[var(--text-default)] lg:flex"
            aria-label="Expand sidebar"
            title="Expand sidebar"
          >
            <PanelLeft className="h-[18px] w-[18px]" />
          </button>
        )}

        {title && (
          <h1 className="truncate text-[14px] font-medium text-[var(--text-default)]">{title}</h1>
        )}
      </div>

      <div className="flex shrink-0 items-center gap-1">
        {title && onTogglePin && (
          <button
            type="button"
            onClick={onTogglePin}
            className={cn(
              'flex h-8 w-8 items-center justify-center rounded-lg transition-colors',
              pinned
                ? 'bg-[var(--state-soft)] text-[#fa500f]'
                : 'text-[var(--text-muted)] hover:bg-[var(--state-ghost-hover)] hover:text-[var(--text-default)]',
            )}
            title={pinned ? 'Unpin chat' : 'Pin chat'}
            aria-label={pinned ? 'Unpin chat' : 'Pin chat'}
          >
            <Pin className="h-4 w-4" />
          </button>
        )}

        {title && onShare && (
          <button
            type="button"
            onClick={onShare}
            className="flex h-8 w-8 items-center justify-center rounded-lg text-[var(--text-muted)] transition-colors hover:bg-[var(--state-ghost-hover)] hover:text-[var(--text-default)]"
            title="Share conversation"
            aria-label="Share conversation"
          >
            <Share2 className="h-4 w-4" />
          </button>
        )}

        {showTemporaryButton && onToggleTemporaryChat && (
          <button
            type="button"
            onClick={onToggleTemporaryChat}
            className={cn(
              'flex h-8 items-center gap-1.5 rounded-lg px-2.5 text-[12.5px] font-medium transition-colors',
              isTemporaryChat
                ? 'border border-[#fa500f]/30 bg-[#fa500f]/12 text-[#fa500f]'
                : 'text-[var(--text-subtle)] hover:bg-[var(--state-ghost-hover)] hover:text-[var(--text-default)]',
            )}
            title={isTemporaryChat ? 'Exit temporary chat' : 'Temporary chat'}
            aria-label="Toggle temporary chat"
            aria-pressed={isTemporaryChat}
          >
            <TemporaryChatIcon className="h-4 w-4" />
            <span className="hidden sm:inline">{isTemporaryChat ? 'Temporary' : ''}</span>
          </button>
        )}
      </div>
    </header>
  );
};
