import React, { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { MessageSquare, Search, X } from '../PixelIcons';
import { ChatThread, filterAndSortThreads } from '../../data/workspaceData';
import {
  BACKDROP_TRANSITION,
  MODAL_TRANSITION,
  TAB_PANEL_MOTION,
} from '../../data/motionTokens';
import { TactileButton } from '../ui/TactileButton';

interface SearchModalProps {
  open: boolean;
  onClose: () => void;
  threads: ChatThread[];
  onSelectThread: (threadId: string) => void;
  onNewChat: () => void;
}

export function SearchModal({
  open,
  onClose,
  threads,
  onSelectThread,
  onNewChat,
}: SearchModalProps) {
  const [query, setQuery] = useState('');

  useEffect(() => {
    if (!open) {
      setQuery('');
      return;
    }
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.stopPropagation();
        onClose();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [open, onClose]);

  const results = filterAndSortThreads(threads, { query });

  return (
    <AnimatePresence>
    {open && (
      <motion.div
        key="search-modal-backdrop"
        {...BACKDROP_TRANSITION}
        className="fixed inset-0 z-50 flex items-start justify-center bg-black/45 px-3 sm:px-4 pt-12 sm:pt-24 backdrop-blur-[2px]"
        onClick={onClose}
      >
        <motion.div
          key="search-modal-panel"
          {...MODAL_TRANSITION}
          role="dialog"
          aria-modal="true"
          aria-label="Search chats"
          onClick={(e) => e.stopPropagation()}
          className="flex w-full max-w-lg max-h-[min(78dvh,480px)] flex-col overflow-hidden rounded-xl border border-[var(--border-default)] bg-[var(--bg-card)] text-[var(--text-default)] shadow-2xl"
        >
        <div className="flex shrink-0 items-center gap-2.5 border-b border-[var(--border-default)] px-3.5 sm:px-4 py-3">
          <Search className="size-4 text-[var(--text-muted)] shrink-0" />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search chats and messages..."
            autoFocus
            aria-label="Search chats and messages"
            className="w-full min-w-0 bg-transparent text-sm text-[var(--text-default)] placeholder:text-[var(--text-muted)] focus:outline-none"
          />
          <button
            type="button"
            onClick={onClose}
            aria-label="Close search"
            className="flex size-7 shrink-0 items-center justify-center rounded-md text-[var(--text-muted)] hover:bg-[var(--state-ghost-hover)] hover:text-[var(--text-default)] cursor-pointer"
          >
            <X className="size-4" />
          </button>
        </div>

        <div className="min-h-0 flex-1 overflow-y-auto p-2 soodoh-scrollbar">
          {results.length === 0 ? (
            <div className="px-3 py-8 text-center text-sm text-[var(--text-muted)]">
              {query.trim() ? `No chats match “${query.trim()}”.` : 'No chats yet.'}
            </div>
          ) : (
            <ul className="space-y-0.5">
              {results.map((t) => (
                <li key={t.id}>
                  <button
                    type="button"
                    onClick={() => {
                      onSelectThread(t.id);
                      onClose();
                    }}
                    className="flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-left hover:bg-[var(--state-ghost-hover)] cursor-pointer"
                  >
                    <MessageSquare className="size-4 text-[var(--text-muted)] shrink-0" />
                    <div className="min-w-0 flex-1">
                      <div className="truncate text-sm font-medium text-[var(--text-default)]">
                        {t.title}
                      </div>
                      {t.messages[0] && (
                        <div className="truncate text-xs text-[var(--text-muted)] mt-0.5">
                          {t.messages[0].content}
                        </div>
                      )}
                    </div>
                  </button>
                </li>
              ))}
            </ul>
          )}
        </div>

        <div className="flex shrink-0 items-center justify-between border-t border-[var(--border-default)] bg-[var(--bg-subtle)] px-3.5 sm:px-4 py-2.5 text-xs text-[var(--text-muted)]">
          <span>Press Esc to close</span>
          <button
            type="button"
            onClick={() => {
              onNewChat();
              onClose();
            }}
            className="font-medium text-[var(--text-default)] hover:text-[#fa500f] cursor-pointer"
          >
            Start new chat
          </button>
        </div>
        </motion.div>
      </motion.div>
    )}
    </AnimatePresence>
  );
}

interface AccountSettingsModalProps {
  openTab: 'general' | 'security' | null;
  onClose: () => void;
  activeOrganization: string;
  activeWorkspace: string;
}

export function AccountSettingsModal({
  openTab,
  onClose,
  activeOrganization,
  activeWorkspace,
}: AccountSettingsModalProps) {
  const [tab, setTab] = useState<'general' | 'security'>(openTab ?? 'general');
  const [trainingOptOut, setTrainingOptOut] = useState(true);
  const [twoFactorEnabled, setTwoFactorEnabled] = useState(true);

  useEffect(() => {
    if (openTab) setTab(openTab);
  }, [openTab]);

  useEffect(() => {
    if (!openTab) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.stopPropagation();
        onClose();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [openTab, onClose]);

  return (
    <AnimatePresence>
    {openTab && (
    <motion.div
      key="account-settings-backdrop"
      {...BACKDROP_TRANSITION}
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/25 px-4 backdrop-blur-[2px]"
      onClick={onClose}
    >
      <motion.div
        key="account-settings-panel"
        {...MODAL_TRANSITION}
        role="dialog"
        aria-modal="true"
        aria-label={tab === 'security' ? 'Security & Access' : 'Settings'}
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-lg overflow-hidden rounded-2xl border border-[var(--border-default)] bg-[var(--bg-card)] p-6 text-[var(--text-default)] shadow-2xl"
      >
        <div className="flex items-center justify-between gap-4">
          <div className="flex items-center gap-1 rounded-lg bg-[var(--bg-sidebar-subtle)] p-0.5">
            <button
              type="button"
              onClick={() => setTab('general')}
              className={`rounded-md px-3 py-1 text-xs font-medium transition-colors cursor-pointer ${
                tab === 'general'
                  ? 'bg-[var(--bg-card)] text-[var(--text-default)] shadow-2xs'
                  : 'text-[var(--text-subtle)] hover:text-[var(--text-default)]'
              }`}
            >
              Settings
            </button>
            <button
              type="button"
              onClick={() => setTab('security')}
              className={`rounded-md px-3 py-1 text-xs font-medium transition-colors cursor-pointer ${
                tab === 'security'
                  ? 'bg-[var(--bg-card)] text-[var(--text-default)] shadow-2xs'
                  : 'text-[var(--text-subtle)] hover:text-[var(--text-default)]'
              }`}
            >
              Security &amp; Access
            </button>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close settings dialog"
            className="flex size-8 items-center justify-center rounded-md text-[var(--text-muted)] hover:bg-[var(--state-ghost-hover)] hover:text-[var(--text-default)] cursor-pointer"
          >
            <X className="size-4" />
          </button>
        </div>

        <motion.div key={`acct-tab-${tab}`} {...TAB_PANEL_MOTION}>
        {tab === 'general' ? (
          <div className="mt-5 space-y-4">
            <div className="flex items-center justify-between border-b border-[var(--border-default)] pb-3">
              <div>
                <div className="text-sm font-medium">Account</div>
                <div className="text-xs text-[var(--text-muted)]">
                  Soodoh User · hello@soodoh.ai
                </div>
              </div>
              <span className="text-xs text-[var(--text-subtle)]">{activeOrganization}</span>
            </div>

            <div className="flex items-center justify-between border-b border-[var(--border-default)] pb-3">
              <div>
                <div className="text-sm font-medium">Active Workspace</div>
                <div className="text-xs text-[var(--text-muted)]">
                  Used for chats, projects, and scheduled tasks
                </div>
              </div>
              <span className="text-xs font-medium text-[var(--text-default)]">
                {activeWorkspace}
              </span>
            </div>

            <div className="flex items-center justify-between">
              <div>
                <div className="text-sm font-medium">Opt out of model training</div>
                <div className="text-xs text-[var(--text-muted)]">
                  Keep workspace prompts excluded from future model training
                </div>
              </div>
              <button
                type="button"
                role="switch"
                aria-checked={trainingOptOut}
                onClick={() => setTrainingOptOut((v) => !v)}
                className={`h-7 rounded-md px-3 text-xs font-medium cursor-pointer ${
                  trainingOptOut
                    ? 'bg-[#1a1a19] text-white dark:bg-[#f3f3ef] dark:text-[#161615]'
                    : 'bg-[var(--bg-sidebar-subtle)] text-[var(--text-subtle)]'
                }`}
              >
                {trainingOptOut ? 'Enabled' : 'Disabled'}
              </button>
            </div>
          </div>
        ) : (
          <div className="mt-5 space-y-4">
            <div className="flex items-center justify-between border-b border-[var(--border-default)] pb-3">
              <div>
                <div className="text-sm font-medium">Two-factor authentication</div>
                <div className="text-xs text-[var(--text-muted)]">
                  Require authenticator verification on new devices
                </div>
              </div>
              <button
                type="button"
                role="switch"
                aria-checked={twoFactorEnabled}
                onClick={() => setTwoFactorEnabled((v) => !v)}
                className={`h-7 rounded-md px-3 text-xs font-medium cursor-pointer ${
                  twoFactorEnabled
                    ? 'bg-[#1a1a19] text-white dark:bg-[#f3f3ef] dark:text-[#161615]'
                    : 'bg-[var(--bg-sidebar-subtle)] text-[var(--text-subtle)]'
                }`}
              >
                {twoFactorEnabled ? 'Protected' : 'Off'}
              </button>
            </div>

            <div className="flex items-center justify-between">
              <div>
                <div className="text-sm font-medium">Active sessions</div>
                <div className="text-xs text-[var(--text-muted)]">
                  Current browser session · Verified today
                </div>
              </div>
              <span className="text-xs text-[var(--text-subtle)]">1 device</span>
            </div>
          </div>
        )}
        </motion.div>

        <div className="mt-6 flex justify-end">
          <TactileButton variant="accent" size="md" onClick={onClose}>
            Done
          </TactileButton>
        </div>
      </motion.div>
    </motion.div>
    )}
    </AnimatePresence>
  );
}

