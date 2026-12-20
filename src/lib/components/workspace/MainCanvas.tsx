import React, { Suspense, lazy, useCallback, useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import {
  ArrowDown,
  Check,
  ChevronDown,
  ChevronLeft,
  Compass,
  Copy,
  FlaskConical,
  MoreHorizontal,
  PanelLeft,
  Pencil,
  Pin,
  Play,
  RotateCcw,
  Share2,
  Terminal,
  Trash2,
  Volume2,
} from '../PixelIcons';
import {
  ChatThread,
  ConnectedApp,
  EXTRA_WORK_SUGGESTIONS,
  ModelId,
  NavView,
  ProjectFile,
  ProjectItem,
  PromptSuggestion,
  ScheduledTask,
  WORK_SUGGESTIONS,
} from '../../data/workspaceData';
import {
  APPLE_SHEET_EASE,
  APPLE_SPRING,
  CHECK_POP_MOTION,
  EXPAND_MOTION,
  POPOVER_TRANSITION,
} from '../../data/motionTokens';
import { ChatComposer } from './ChatComposer';
import { AssistantTrace } from '../agent/AssistantTrace';
import {
  DropdownMenu,
  DropdownMenuDivider,
  DropdownMenuItem,
} from '../ui/DropdownMenu';
import {
  MobileContextHub,
  MobileMoreHub,
  MobileProjectsHub,
  MobileTopBar,
} from './MobileShell';
import type { SettingsTabId } from './SettingsDialog';

const FullVoiceMode = lazy(() =>
  import('../agent/FullVoiceMode').then((m) => ({ default: m.FullVoiceMode }))
);
const ProjectView = lazy(() =>
  import('./ProjectView').then((m) => ({ default: m.ProjectView }))
);
const SecondaryViews = lazy(() =>
  import('./SecondaryViews').then((m) => ({ default: m.SecondaryViews }))
);
import {
  GoogleCalendarIcon,
  SoodohMark,
  TemporaryChatIcon,
} from '../SoodohIcons';

interface MainCanvasProps {
  sidebarCollapsed: boolean;
  onExpandSidebar: () => void;
  onOpenMobileSidebar: () => void;
  activeView: NavView;
  onSelectView: (view: NavView) => void;
  canGoBack: boolean;
  backLabel: string | null;
  onGoBack: () => void;
  activeThread: ChatThread | null;
  activeProject: ProjectItem | null;
  projects: ProjectItem[];
  allThreads: ChatThread[];
  projectThreads: ChatThread[];
  onSelectProject: (projectId: string) => void;
  onCreateProject: (name: string) => void;
  onSelectThread: (threadId: string) => void;
  onOpenSearch: () => void;
  onOpenSettings: (tab: SettingsTabId) => void;
  temporaryMode: boolean;
  onToggleTemporaryMode: () => void;
  composerValue: string;
  onComposerChange: (val: string) => void;
  onSendMessage: (prompt: string) => void;
  onFinishStreaming?: (threadId: string, messageId: string) => void;
  model: ModelId;
  onModelChange: (model: ModelId) => void;
  enabledTools: string[];
  onToggleTool: (toolId: string) => void;
  apps: ConnectedApp[];
  onToggleApp: (appId: string) => void;
  tasks: ScheduledTask[];
  onToggleTask: (taskId: string) => void;
  onAddTask: (title: string, cadence: string, prompt: string) => void;
  instructions: string;
  onSaveInstructions: (next: string) => void;
  userFirstName?: string;
  onTogglePinThread: (threadId: string) => void;
  onRenameThread: (threadId: string, title: string) => void;
  onDeleteThread: (threadId: string) => void;
  onDeleteMessage: (threadId: string, messageId: string) => void;
  onRenameProject: (projectId: string, nextName: string) => void;
  onUpdateProjectDescription: (projectId: string, nextDescription: string) => void;
  onDeleteProject: (projectId: string) => void;
  onAddProjectFile: (projectId: string, file: ProjectFile) => void;
  onRemoveProjectFile: (projectId: string, fileId: string) => void;
  fullVoiceMode: boolean;
  onOpenFullVoice: () => void;
  onCloseFullVoice: () => void;
  onCommitVoiceExchange: (prompt: string, reply: string) => void;
}

function renderInline(text: string): React.ReactNode {
  const parts = text.split(/(\*\*[^*]+\*\*|`[^`]+`|_[^_]+_)/g);
  return parts.map((part, i) => {
    if (part.startsWith('**') && part.endsWith('**')) {
      return (
        <strong key={i} className="font-semibold text-[var(--text-default)]">
          {part.slice(2, -2)}
        </strong>
      );
    }
    if (part.startsWith('`') && part.endsWith('`')) {
      return (
        <code
          key={i}
          className="rounded bg-[var(--state-soft)] px-1.5 py-0.5 font-mono text-[13px] text-[var(--text-default)]"
        >
          {part.slice(1, -1)}
        </code>
      );
    }
    if (part.startsWith('_') && part.endsWith('_') && part.length > 2) {
      return (
        <em key={i} className="italic text-[var(--text-subtle)]">
          {part.slice(1, -1)}
        </em>
      );
    }
    return <React.Fragment key={i}>{part}</React.Fragment>;
  });
}

function renderFormattedContent(content: string) {
  const lines = content.split('\n');
  const elements: React.ReactNode[] = [];
  let inCodeBlock = false;
  let codeLines: string[] = [];
  let bulletBuffer: string[] = [];

  const flushBullets = (keyPrefix: string) => {
    if (bulletBuffer.length === 0) return;
    elements.push(
      <ul
        key={`ul-${keyPrefix}`}
        className="my-2 list-disc pl-6 space-y-2 text-[15px] leading-[1.58] text-[var(--text-default)] marker:text-[var(--text-default)]"
      >
        {bulletBuffer.map((item, i) => (
          <li key={i} className="ps-0.5">
            {renderInline(item)}
          </li>
        ))}
      </ul>
    );
    bulletBuffer = [];
  };

  lines.forEach((line, idx) => {
    const trimmed = line.trim();

    if (trimmed.startsWith('```')) {
      flushBullets(`pre-${idx}`);
      if (inCodeBlock) {
        elements.push(
          <pre
            key={`code-${idx}`}
            className="my-3 overflow-x-auto rounded-lg border border-[var(--border-default)] bg-[var(--bg-default)] p-3.5 font-mono text-[13px] leading-relaxed text-[var(--text-default)]"
          >
            <code>{codeLines.join('\n')}</code>
          </pre>
        );
        codeLines = [];
        inCodeBlock = false;
      } else {
        inCodeBlock = true;
      }
      return;
    }

    if (inCodeBlock) {
      codeLines.push(line);
      return;
    }

    if (line.trimStart().startsWith('- ')) {
      bulletBuffer.push(line.trimStart().slice(2));
      return;
    }

    flushBullets(`b-${idx}`);

    if (!trimmed) {
      return;
    }

    if (trimmed.startsWith('### ')) {
      elements.push(
        <h3
          key={`h3-${idx}`}
          className="mt-6 mb-2.5 text-[16px] font-semibold leading-[1.4] tracking-[-0.01em] text-[var(--text-default)]"
        >
          {renderInline(trimmed.slice(4))}
        </h3>
      );
      return;
    }

    if (line.startsWith('> ')) {
      elements.push(
        <p
          key={`bq-${idx}`}
          className="my-2 pl-3 text-sm italic text-[var(--text-subtle)] border-l-2 border-[var(--border-darker)]"
        >
          {renderInline(line.slice(2))}
        </p>
      );
      return;
    }

    elements.push(
      <p key={`p-${idx}`} className="my-2.5 text-[15px] leading-[1.6] text-[var(--text-default)] first:mt-0">
        {renderInline(line)}
      </p>
    );
  });

  flushBullets('end');

  return elements;
}

export function MainCanvas({
  sidebarCollapsed,
  onExpandSidebar,
  onOpenMobileSidebar,
  activeView,
  onSelectView,
  canGoBack,
  backLabel,
  onGoBack,
  activeThread,
  activeProject,
  projects,
  allThreads,
  projectThreads,
  onSelectProject,
  onCreateProject,
  onSelectThread,
  onOpenSearch,
  onOpenSettings,
  temporaryMode,
  onToggleTemporaryMode,
  composerValue,
  onComposerChange,
  onSendMessage,
  onFinishStreaming,
  model,
  onModelChange,
  enabledTools,
  onToggleTool,
  apps,
  onToggleApp,
  tasks,
  onToggleTask,
  onAddTask,
  instructions,
  onSaveInstructions,
  userFirstName = 'Soodoh',
  onTogglePinThread,
  onRenameThread,
  onDeleteThread,
  onDeleteMessage,
  onRenameProject,
  onUpdateProjectDescription,
  onDeleteProject,
  onAddProjectFile,
  onRemoveProjectFile,
  fullVoiceMode,
  onOpenFullVoice,
  onCloseFullVoice,
  onCommitVoiceExchange,
}: MainCanvasProps) {
  const [showMoreSuggestions, setShowMoreSuggestions] = useState(false);
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [shareCopied, setShareCopied] = useState(false);
  const [threadMenuOpen, setThreadMenuOpen] = useState(false);
  const [renamingHeader, setRenamingHeader] = useState(false);
  const [headerRenameDraft, setHeaderRenameDraft] = useState('');
  const [speakingMsgId, setSpeakingMsgId] = useState<string | null>(null);
  const [showScrollDown, setShowScrollDown] = useState(false);
  const [learnMoreOpen, setLearnMoreOpen] = useState(false);
  const [streamState, setStreamState] = useState<{
    msgId: string;
    visibleSteps: number;
    charCount: number;
    phase: 'trace' | 'text';
  } | null>(null);
  const [isDesktop, setIsDesktop] = useState(() =>
    typeof window !== 'undefined' ? window.matchMedia('(min-width: 768px)').matches : true
  );

  useEffect(() => {
    if (typeof window === 'undefined') return;
    const mql = window.matchMedia('(min-width: 768px)');
    const onChange = (e: MediaQueryListEvent) => setIsDesktop(e.matches);
    setIsDesktop(mql.matches);
    mql.addEventListener('change', onChange);
    return () => mql.removeEventListener('change', onChange);
  }, []);

  const VOICE_MORPH_ID = 'soodoh-voice-morph';

  const chatScrollRef = useRef<HTMLDivElement>(null);
  const threadMenuRef = useRef<HTMLDivElement>(null);
  const prevThreadIdRef = useRef<string | null>(null);
  const prevMsgCountRef = useRef<number>(0);

  const updateScrollButton = useCallback(() => {
    const el = chatScrollRef.current;
    if (!el) {
      setShowScrollDown(false);
      return;
    }
    const distanceFromBottom = el.scrollHeight - el.scrollTop - el.clientHeight;
    setShowScrollDown(distanceFromBottom > 48);
  }, []);

  // Scroll behavior: opening an existing thread starts cleanly at the top (showing the prompt & down-arrow pill),
  // while appending a new message in the current thread smoothly scrolls to the latest reply.
  useEffect(() => {
    const el = chatScrollRef.current;
    if (!activeThread || !el) {
      prevThreadIdRef.current = null;
      prevMsgCountRef.current = 0;
      setShowScrollDown(false);
      return;
    }

    const threadChanged = prevThreadIdRef.current !== activeThread.id;
    const messageAppended =
      !threadChanged && activeThread.messages.length > prevMsgCountRef.current;

    prevThreadIdRef.current = activeThread.id;
    prevMsgCountRef.current = activeThread.messages.length;

    if (threadChanged) {
      el.scrollTop = 0;
      requestAnimationFrame(() => updateScrollButton());
    } else if (messageAppended) {
      requestAnimationFrame(() => {
        el.scrollTo({ top: el.scrollHeight, behavior: 'smooth' });
        setTimeout(updateScrollButton, 350);
      });
    }
  }, [activeThread?.id, activeThread?.messages.length, updateScrollButton]);

  // Live step-by-step trace + prose streaming for newly sent messages & /demo chat
  const streamingMsg = activeThread?.messages.find(
    (m) => m.role === 'assistant' && m.isStreaming
  );

  useEffect(() => {
    if (!activeThread || !streamingMsg) {
      setStreamState(null);
      return;
    }

    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    if (prefersReduced) {
      onFinishStreaming?.(activeThread.id, streamingMsg.id);
      setStreamState(null);
      return;
    }

    const totalSteps = streamingMsg.trace?.steps.length ?? 0;
    const totalChars = streamingMsg.content.length;
    const isDemo = activeThread.title.toLowerCase().includes('demo') || totalSteps >= 4;
    const stepDelay = isDemo ? 380 : 260;
    const charsPerTick = Math.max(24, Math.ceil(totalChars / (isDemo ? 38 : 24)));

    let cancelled = false;
    let timerId: number | undefined;

    const scrollToBottom = () => {
      const el = chatScrollRef.current;
      if (el) {
        el.scrollTo({ top: el.scrollHeight, behavior: 'auto' });
      }
    };

    const runTextStream = (charCount: number) => {
      if (cancelled) return;
      const nextChars = Math.min(totalChars, charCount + charsPerTick);
      setStreamState({
        msgId: streamingMsg.id,
        visibleSteps: totalSteps,
        charCount: nextChars,
        phase: 'text',
      });
      requestAnimationFrame(scrollToBottom);

      if (nextChars >= totalChars) {
        timerId = window.setTimeout(() => {
          if (!cancelled) {
            onFinishStreaming?.(activeThread.id, streamingMsg.id);
            setStreamState(null);
            requestAnimationFrame(updateScrollButton);
          }
        }, 60);
      } else {
        timerId = window.setTimeout(() => runTextStream(nextChars), 18);
      }
    };

    const runTraceStep = (stepIndex: number) => {
      if (cancelled) return;
      if (stepIndex > totalSteps) {
        runTextStream(0);
        return;
      }
      setStreamState({
        msgId: streamingMsg.id,
        visibleSteps: stepIndex,
        charCount: 0,
        phase: 'trace',
      });
      requestAnimationFrame(scrollToBottom);
      timerId = window.setTimeout(() => runTraceStep(stepIndex + 1), stepDelay);
    };

    if (totalSteps > 0) {
      runTraceStep(1);
    } else {
      runTextStream(0);
    }

    return () => {
      cancelled = true;
      if (timerId !== undefined) window.clearTimeout(timerId);
    };
  }, [activeThread?.id, streamingMsg?.id, onFinishStreaming, updateScrollButton]);

  useEffect(() => {
    function handleOutside(e: MouseEvent) {
      if (threadMenuRef.current && !threadMenuRef.current.contains(e.target as Node)) {
        setThreadMenuOpen(false);
      }
    }
    document.addEventListener('mousedown', handleOutside);
    return () => document.removeEventListener('mousedown', handleOutside);
  }, []);

  const renderSuggestionIcon = (icon: PromptSuggestion['icon']) => {
    switch (icon) {
      case 'flask':
        return <FlaskConical className="size-[15px] text-[var(--text-muted)] stroke-[1.65]" />;
      case 'calendar':
        return <GoogleCalendarIcon className="size-4 shrink-0" />;
      case 'compass':
        return <Compass className="size-[15px] text-[var(--text-muted)] stroke-[1.65]" />;
      case 'sparkles':
        return <Terminal className="size-[15px] text-[var(--text-muted)] stroke-[1.65]" />;
      default:
        return <MoreHorizontal className="size-[15px] text-[var(--text-muted)] stroke-[1.75]" />;
    }
  };

  const handleCopy = (id: string, text: string) => {
    if (navigator.clipboard) {
      navigator.clipboard.writeText(text).catch(() => {});
    }
    setCopiedId(id);
    setTimeout(() => setCopiedId((curr) => (curr === id ? null : curr)), 1500);
  };

  const handleShareThread = () => {
    if (!activeThread) return;
    const shareUrl = `${window.location.origin}/work/${activeThread.id}`;
    if (navigator.clipboard) {
      navigator.clipboard.writeText(shareUrl).catch(() => {});
    }
    setShareCopied(true);
    setTimeout(() => setShareCopied(false), 1800);
  };

  const handleReadAloud = (msgId: string, content: string) => {
    if (speakingMsgId === msgId) {
      if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
        window.speechSynthesis.cancel();
      }
      setSpeakingMsgId(null);
      return;
    }
    setSpeakingMsgId(msgId);
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      try {
        window.speechSynthesis.cancel();
        const plain = content.replace(/[#*_`>-]/g, ' ').replace(/\s+/g, ' ').trim();
        const utter = new SpeechSynthesisUtterance(plain);
        utter.onend = () => setSpeakingMsgId((curr) => (curr === msgId ? null : curr));
        utter.onerror = () => setSpeakingMsgId((curr) => (curr === msgId ? null : curr));
        window.speechSynthesis.speak(utter);
      } catch {
        // Fallback visual toggle only
      }
    }
  };

  const isActiveConversation = activeView === 'chat' && activeThread !== null;
  const isChatLanding = activeView === 'chat' && activeThread === null;
  const isFullVoiceActive = fullVoiceMode && activeView === 'chat';
  const showDesktopBack = activeView !== 'chat' && canGoBack && !isFullVoiceActive;

  return (
    <main className="relative flex min-w-0 flex-1 flex-col overflow-hidden bg-[var(--bg-sidebar)] md:bg-[var(--bg-subtle)] text-[var(--text-default)] h-dvh max-h-dvh min-h-dvh">
      {/* Persistent Mobile Top Bar (identical in Normal and Voice mode) */}
      <MobileTopBar
        onOpenDrawer={onOpenMobileSidebar}
        onOpenSearch={onOpenSearch}
        temporaryMode={temporaryMode}
        onToggleTemporaryMode={onToggleTemporaryMode}
        activeView={activeView}
        activeThread={activeThread}
        onTogglePinThread={onTogglePinThread}
        onShareThread={handleShareThread}
        shareCopied={shareCopied}
        onBackToHub={canGoBack ? onGoBack : null}
        backLabel={backLabel ?? undefined}
      />

      {/* Rounded Inner Canvas Sheet on Mobile (< md), Seamless Full Canvas on Tablet & Desktop (>= md) */}
      <div className="relative flex flex-1 min-h-0 flex-col overflow-hidden bg-[var(--bg-subtle)] rounded-t-[28px] md:rounded-none border-t border-x md:border-0 border-[var(--border-default)]/80">
      {/* Persistent Desktop & Tablet Top Navigation Bar (identical in Normal and Voice mode) */}
      <header
        data-chat-navigation-bar="true"
        className="absolute inset-x-0 top-0 z-30 hidden md:flex h-16 w-full flex-col justify-start min-w-0 pointer-events-none"
      >
        <div aria-hidden="true" className="pointer-events-none absolute inset-0">
          <div className="bg-[var(--bg-subtle)] absolute inset-x-0 top-0 bottom-5" />
          <div className="bg-gradient-to-b from-[var(--bg-subtle)] to-transparent absolute inset-x-0 bottom-0 h-5" />
        </div>

        <div className="relative flex h-[52px] w-full items-center justify-between px-2.5 md:px-4">
          {/* Left Controls */}
          <div className="flex min-w-0 flex-1 items-center gap-1.5 md:gap-2 pointer-events-auto">
            {sidebarCollapsed && (
              <button
                type="button"
                aria-label="Expand sidebar"
                title="Expand sidebar"
                onClick={onExpandSidebar}
                className="apple-press animate-soodoh-fade hidden md:flex size-8 items-center justify-center rounded-md text-[var(--text-muted)] hover:bg-[var(--state-ghost-hover)] hover:text-[var(--text-default)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--border-darker)] cursor-pointer"
              >
                <PanelLeft className="size-[15px] stroke-[1.75]" />
              </button>
            )}

            <AnimatePresence initial={false}>
              {showDesktopBack && (
                <motion.button
                  key="desktop-back-btn"
                  type="button"
                  initial={{ opacity: 0, x: -4, scale: 0.96 }}
                  animate={{ opacity: 1, x: 0, scale: 1 }}
                  exit={{ opacity: 0, x: -4, scale: 0.96 }}
                  transition={{ duration: 0.15, ease: APPLE_SHEET_EASE }}
                  aria-label={backLabel ? `Back to ${backLabel}` : 'Go back'}
                  title={backLabel ? `Back to ${backLabel}` : 'Go back'}
                  onClick={onGoBack}
                  className="apple-press hidden md:inline-flex h-8 shrink-0 items-center gap-1 rounded-md px-2 text-[13px] font-medium text-[var(--text-muted)] hover:bg-[var(--state-ghost-hover)] hover:text-[var(--text-default)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--border-darker)] cursor-pointer"
                >
                  <ChevronLeft className="size-4 shrink-0" />
                  {backLabel && (
                    <span className="max-w-[140px] truncate">{backLabel}</span>
                  )}
                </motion.button>
              )}
            </AnimatePresence>

            {/* Active Thread Title Menu (visible on mobile, tablet, and desktop) */}
            {isActiveConversation && activeThread && (
              <div className="relative flex items-center min-w-0" ref={threadMenuRef}>
                {renamingHeader ? (
                  <form
                    onSubmit={(e) => {
                      e.preventDefault();
                      if (headerRenameDraft.trim()) {
                        onRenameThread(activeThread.id, headerRenameDraft.trim());
                      }
                      setRenamingHeader(false);
                    }}
                  >
                    <input
                      type="text"
                      value={headerRenameDraft}
                      onChange={(e) => setHeaderRenameDraft(e.target.value)}
                      onBlur={() => {
                        if (headerRenameDraft.trim()) {
                          onRenameThread(activeThread.id, headerRenameDraft.trim());
                        }
                        setRenamingHeader(false);
                      }}
                      onKeyDown={(e) => {
                        if (e.key === 'Escape') setRenamingHeader(false);
                      }}
                      autoFocus
                      aria-label="Rename conversation"
                      className="h-7 w-44 sm:w-64 rounded-md border border-[var(--border-darker)] bg-[var(--bg-input)] px-2 text-sm font-medium text-[var(--text-default)] focus:outline-none"
                    />
                  </form>
                ) : (
                  <button
                    type="button"
                    aria-haspopup="menu"
                    aria-expanded={threadMenuOpen}
                    onClick={() => setThreadMenuOpen((v) => !v)}
                    className="apple-press-soft flex h-8 items-center gap-1.5 rounded-md px-2 text-[14px] font-medium text-[var(--text-default)] hover:bg-[var(--state-ghost-hover)] cursor-pointer max-w-[52vw] sm:max-w-md"
                  >
                    <span className="truncate">{activeThread.title}</span>
                    <ChevronDown
                      className={`size-3.5 shrink-0 text-[var(--text-muted)] transition-transform duration-200 ease-[cubic-bezier(0.32,0.72,0,1)] ${
                        threadMenuOpen ? 'rotate-180' : ''
                      }`}
                    />
                  </button>
                )}

                {temporaryMode && (
                  <span className="ms-1 text-xs text-[#fa500f] font-medium whitespace-nowrap">
                    · Temporary
                  </span>
                )}

                <AnimatePresence>
                  {threadMenuOpen && (
                    <DropdownMenu
                      key="header-thread-menu"
                      transformOrigin="top left"
                      aria-label="Conversation actions"
                      className="absolute left-0 top-10 z-50 w-48"
                    >
                      <DropdownMenuItem
                        icon={<Pencil className="size-4" />}
                        label="Rename"
                        onClick={() => {
                          setHeaderRenameDraft(activeThread.title);
                          setRenamingHeader(true);
                          setThreadMenuOpen(false);
                        }}
                      />
                      <DropdownMenuItem
                        icon={<Pin className="size-4" />}
                        label={activeThread.pinned ? 'Unpin chat' : 'Pin chat'}
                        onClick={() => {
                          onTogglePinThread(activeThread.id);
                          setThreadMenuOpen(false);
                        }}
                      />
                      <DropdownMenuDivider />
                      <DropdownMenuItem
                        icon={<Trash2 className="size-4" />}
                        label="Delete"
                        destructive
                        onClick={() => {
                          onDeleteThread(activeThread.id);
                          setThreadMenuOpen(false);
                        }}
                      />
                    </DropdownMenu>
                  )}
                </AnimatePresence>
              </div>
            )}
          </div>

          {/* Right Header Controls */}
          {isActiveConversation && activeThread && (
            <div className="flex flex-none items-center gap-0.5 pointer-events-auto">
              <button
                type="button"
                aria-label={activeThread.pinned ? 'Unpin chat' : 'Pin chat'}
                aria-pressed={activeThread.pinned}
                title={activeThread.pinned ? 'Unpin chat' : 'Pin chat'}
                onClick={() => onTogglePinThread(activeThread.id)}
                className={`apple-press flex size-8 items-center justify-center rounded-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--border-darker)] cursor-pointer ${
                  activeThread.pinned
                    ? 'text-[#fa500f] bg-[#fa500f]/10'
                    : 'text-[var(--text-subtle)] hover:bg-[var(--state-ghost-hover)] hover:text-[var(--text-default)]'
                }`}
              >
                <Pin className="size-[16px] stroke-[1.65]" />
              </button>
              <button
                type="button"
                aria-label="Share chat"
                title={shareCopied ? 'Link copied' : 'Share chat'}
                onClick={handleShareThread}
                className="apple-press flex size-8 items-center justify-center rounded-md text-[var(--text-subtle)] hover:bg-[var(--state-ghost-hover)] hover:text-[var(--text-default)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--border-darker)] cursor-pointer"
              >
                <AnimatePresence initial={false} mode="popLayout">
                  {shareCopied ? (
                    <motion.span key="hdr-share-ok" {...CHECK_POP_MOTION} className="inline-flex">
                      <Check className="size-[16px] text-[#22c55e] stroke-[1.8]" />
                    </motion.span>
                  ) : (
                    <motion.span key="hdr-share-idle" {...CHECK_POP_MOTION} className="inline-flex">
                      <Share2 className="size-[16px] stroke-[1.65]" />
                    </motion.span>
                  )}
                </AnimatePresence>
              </button>
            </div>
          )}

          {isChatLanding && (
            <div className="flex flex-none items-center pointer-events-auto">
              <button
                type="button"
                aria-label={temporaryMode ? 'Exit temporary chat' : 'Temporary chat'}
                aria-pressed={temporaryMode}
                title={temporaryMode ? 'Temporary chat active' : 'Temporary chat'}
                onClick={onToggleTemporaryMode}
                className={`apple-press flex size-8 items-center justify-center rounded-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--border-darker)] cursor-pointer ${
                  temporaryMode
                    ? 'bg-[#fa500f]/12 text-[#fa500f]'
                    : 'text-[var(--text-default)] hover:bg-[var(--state-ghost-hover)]'
                }`}
              >
                <TemporaryChatIcon className="size-[18px]" />
              </button>
            </div>
          )}
        </div>
      </header>

      {/* Main Body — simultaneous zero-gap overlapping cross-choreography between Normal <-> Voice Mode */}
      <div className="relative flex-1 min-h-0 w-full overflow-hidden">
        {/* Normal Stage stays mounted so scroll/draft/view state never flashes or resets */}
        <motion.div
          animate={
            isFullVoiceActive
              ? { opacity: 0, y: 12, scale: 0.985, visibility: 'hidden' as const }
              : { opacity: 1, y: 0, scale: 1, visibility: 'visible' as const }
          }
          transition={{
            opacity: { duration: isFullVoiceActive ? 0.18 : 0.24, ease: APPLE_SHEET_EASE },
            y: APPLE_SPRING,
            scale: APPLE_SPRING,
            visibility: { delay: isFullVoiceActive ? 0.2 : 0 },
          }}
          aria-hidden={isFullVoiceActive || undefined}
          className={`absolute inset-0 flex flex-col ${
            isFullVoiceActive ? 'pointer-events-none' : 'pointer-events-auto'
          }`}
        >
        <AnimatePresence initial={false} mode="popLayout">
        <motion.div
          key={`normal-view-${activeView}`}
          initial={{ opacity: 0, y: 6 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -4 }}
          transition={{ duration: 0.1, ease: APPLE_SHEET_EASE }}
          className="flex flex-1 min-h-0 w-full flex-col"
        >
      {activeView === 'project' && activeProject ? (
        <Suspense fallback={null}>
        <ProjectView
          project={activeProject}
          threads={projectThreads}
          onSelectThread={onSelectThread}
          composerValue={composerValue}
          onComposerChange={onComposerChange}
          onSendMessage={onSendMessage}
          model={model}
          onModelChange={onModelChange}
          enabledTools={enabledTools}
          onToggleTool={onToggleTool}
          onRenameProject={onRenameProject}
          onUpdateDescription={onUpdateProjectDescription}
          onDeleteProject={onDeleteProject}
          onAddFile={onAddProjectFile}
          onRemoveFile={onRemoveProjectFile}
          onOpenFullVoice={onOpenFullVoice}
        />
        </Suspense>
      ) : activeView === 'projects-hub' ? (
        <div
          data-landing-scroller="true"
          className="flex-1 min-h-0 w-full overflow-y-auto overscroll-contain soodoh-scrollbar"
        >
          <MobileProjectsHub
            projects={projects}
            threads={allThreads}
            onSelectProject={onSelectProject}
            onCreateProject={onCreateProject}
          />
        </div>
      ) : activeView === 'context-hub' ? (
        <div
          data-landing-scroller="true"
          className="flex-1 min-h-0 w-full overflow-y-auto overscroll-contain soodoh-scrollbar"
        >
          <MobileContextHub onSelectView={onSelectView} />
        </div>
      ) : activeView === 'more-hub' ? (
        <div
          data-landing-scroller="true"
          className="flex-1 min-h-0 w-full overflow-y-auto overscroll-contain soodoh-scrollbar"
        >
          <MobileMoreHub onSelectView={onSelectView} onOpenSettings={onOpenSettings} />
        </div>
      ) : activeView !== 'chat' && activeView !== 'project' ? (
        <div
          data-landing-scroller="true"
          className="flex-1 min-h-0 w-full overflow-y-auto overscroll-contain soodoh-scrollbar"
        >
          <Suspense fallback={null}>
          <SecondaryViews
            view={activeView}
            apps={apps}
            onToggleApp={onToggleApp}
            tasks={tasks}
            onToggleTask={onToggleTask}
            onAddTask={onAddTask}
            onRunPrompt={onSendMessage}
            instructions={instructions}
            onSaveInstructions={onSaveInstructions}
          />
          </Suspense>
        </div>
      ) : activeThread === null ? (
        /* LANDING SCREEN: Mobile Framed Layout (< md) + Desktop/Tablet Layout (>= md) */
        <>
          {/* Mobile (< md): Centered hero mark & greeting + bottom-docked two-row composer */}
          <div className="flex md:hidden flex-1 min-h-0 flex-col justify-between">
            <div className="flex flex-1 min-h-0 overflow-y-auto flex-col items-center justify-center px-6 py-4 text-center select-none soodoh-scrollbar">
              <SoodohMark className="w-[36px] h-[44px] shrink-0 text-[#fa500f]" />
              <h1 className="mt-3.5 text-[28px] leading-[34px] tracking-[-0.02em] font-medium text-[var(--text-default)]">
                Evening, {userFirstName}
              </h1>
              {temporaryMode && (
                <p className="mt-2 text-[13px] font-medium text-[#fa500f]">
                  Temporary chat · Not saved to history
                </p>
              )}
              <button
                type="button"
                onClick={() => onSendMessage('/demo')}
                className="apple-press-soft mt-5 inline-flex items-center gap-2 rounded-full border border-[var(--border-default)] bg-[var(--bg-card)] px-3.5 py-2 text-[13px] font-medium text-[var(--text-subtle)] hover:border-[var(--border-darker)] hover:text-[var(--text-default)] cursor-pointer"
              >
                <Play className="size-3.5 text-[#fa500f]" aria-hidden="true" />
                <span>Try live agent demo</span>
              </button>
            </div>

            <div className="shrink-0 px-3.5 pt-2 pb-[max(14px,env(safe-area-inset-bottom))]">
              <ChatComposer
                value={composerValue}
                onChange={onComposerChange}
                onSubmit={onSendMessage}
                model={model}
                onModelChange={onModelChange}
                enabledTools={enabledTools}
                onToggleTool={onToggleTool}
                onOpenFullVoice={onOpenFullVoice}
                morphLayoutId={!isDesktop ? VOICE_MORPH_ID : undefined}
                placeholder="Ask soodoh"
              />
            </div>
          </div>

          {/* Desktop & Tablet (>= md): Unchanged 3-row landing grid */}
          <div
            data-landing-scroller="true"
            className="hidden md:block flex-1 min-h-0 w-full overflow-y-auto overscroll-contain soodoh-scrollbar"
          >
            <div className="flex flex-col w-full min-h-full">
              <div className="mx-auto w-full max-w-[50.625rem] min-w-0 px-4 sm:px-6 pt-[56px] pb-6 flex flex-1 flex-col">
                <div
                  className="grid grid-cols-1 flex-1 cursor-default select-none"
                  style={{ gridTemplateRows: '1fr auto 1fr' }}
                >
                  {/* Row 1: Soodoh Logo Mark + Greeting */}
                  <div className="flex flex-col justify-end gap-4 sm:gap-5 min-w-0 ps-1 sm:ps-5 pb-4 sm:pb-5">
                    <div className="flex items-center gap-3">
                      <SoodohMark className="w-[36px] h-[44px] sm:w-[40px] sm:h-[49px] text-[#fa500f]" />
                      {temporaryMode && (
                        <span className="text-xs font-medium text-[var(--text-muted)]">
                          Temporary chat — not saved to history
                        </span>
                      )}
                    </div>
                    <div className="flex flex-col gap-2">
                      <h1 className="text-[var(--text-default)] text-[26px] leading-[32px] sm:text-[30px] sm:leading-[36px] tracking-[-0.02em] font-normal text-balance">
                        {`Late night, ${userFirstName}? Ready when you are.`}
                      </h1>
                    </div>
                  </div>

                  {/* Row 2: Composer Card */}
                  <div className="w-full">
                    <ChatComposer
                      value={composerValue}
                      onChange={onComposerChange}
                      onSubmit={onSendMessage}
                      model={model}
                      onModelChange={onModelChange}
                      enabledTools={enabledTools}
                      onToggleTool={onToggleTool}
                      onOpenFullVoice={onOpenFullVoice}
                      morphLayoutId={isDesktop ? VOICE_MORPH_ID : undefined}
                      placeholder="Type / for quick access"
                    />
                  </div>

                {/* Row 3: Starter Suggestions */}
                <div className="relative pt-4 sm:pt-5">
                    <ul className="w-full space-y-1">
                      {WORK_SUGGESTIONS.map((item) => (
                        <li key={item.id}>
                          <button
                            type="button"
                            onClick={() => onSendMessage(item.prompt)}
                            className="apple-press-soft group flex min-h-11 sm:min-h-9 w-full items-center justify-start gap-1 rounded-md ps-2 pe-3 sm:ps-3 sm:pe-5 text-start text-sm font-normal text-[var(--text-subtle)] hover:bg-[var(--state-ghost-hover)] hover:text-[var(--text-default)] focus-visible:bg-[var(--state-ghost-hover)] focus-visible:text-[var(--text-default)] focus-visible:outline-none cursor-pointer"
                          >
                            <span className="flex size-8 shrink-0 items-center justify-center">
                              {renderSuggestionIcon(item.icon)}
                            </span>
                            <span className="min-w-0 sm:truncate">{item.text}</span>
                          </button>
                        </li>
                      ))}

                      <AnimatePresence initial={false}>
                        {showMoreSuggestions && (
                          <motion.li
                            key="extra-suggestions-wrap"
                            {...EXPAND_MOTION}
                            className="overflow-hidden"
                          >
                            <ul className="space-y-1">
                              {EXTRA_WORK_SUGGESTIONS.map((item) => (
                                <li key={item.id}>
                                  <button
                                    type="button"
                                    onClick={() => onSendMessage(item.prompt)}
                                    className="apple-press-soft group flex min-h-11 sm:min-h-9 w-full items-center justify-start gap-1 rounded-md ps-2 pe-3 sm:ps-3 sm:pe-5 text-start text-sm font-normal text-[var(--text-subtle)] hover:bg-[var(--state-ghost-hover)] hover:text-[var(--text-default)] focus-visible:bg-[var(--state-ghost-hover)] focus-visible:text-[var(--text-default)] focus-visible:outline-none cursor-pointer"
                                  >
                                    <span className="flex size-8 shrink-0 items-center justify-center">
                                      {renderSuggestionIcon(item.icon)}
                                    </span>
                                    <span className="min-w-0 sm:truncate">{item.text}</span>
                                  </button>
                                </li>
                              ))}
                            </ul>
                          </motion.li>
                        )}
                      </AnimatePresence>

                      <li>
                        <button
                          type="button"
                          onClick={() => setShowMoreSuggestions((v) => !v)}
                          aria-expanded={showMoreSuggestions}
                          className="apple-press-soft group flex min-h-11 sm:min-h-9 w-full items-center justify-start gap-1 rounded-md ps-2 pe-3 sm:ps-3 sm:pe-5 text-start text-sm font-normal text-[var(--text-subtle)] hover:bg-[var(--state-ghost-hover)] hover:text-[var(--text-default)] focus-visible:bg-[var(--state-ghost-hover)] focus-visible:text-[var(--text-default)] focus-visible:outline-none cursor-pointer"
                        >
                          <span className="flex size-8 shrink-0 items-center justify-center">
                            <MoreHorizontal className="size-[15px] text-[var(--text-muted)] stroke-[1.75]" />
                          </span>
                          <span className="min-w-0 sm:truncate">
                            {showMoreSuggestions ? 'Show fewer' : 'Discover more'}
                          </span>
                        </button>
                      </li>
                    </ul>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </>
      ) : (
        /* ACTIVE CONVERSATION VIEW: Exact match to Dark & Light Chat UI screenshots */
        <div className="relative flex flex-1 min-h-0 flex-col">
          {/* Scrollable Message List */}
          <div
            ref={chatScrollRef}
            onScroll={updateScrollButton}
            data-chat-scroller="true"
            className="flex-1 min-h-0 w-full overflow-y-auto overscroll-contain soodoh-scrollbar"
          >
            <div className="mx-auto w-full max-w-[50.625rem] px-4 sm:px-8 pt-5 md:pt-[86px] pb-8">
              <div className="flex flex-col gap-6">
                {activeThread.messages.map((msg, msgIndex) => {
                  const isUser = msg.role === 'user';
                  const isLastMessage = msgIndex === activeThread.messages.length - 1;
                  const isMsgStreaming = Boolean(
                    msg.isStreaming || (streamState && streamState.msgId === msg.id)
                  );
                  const activeStream =
                    streamState && streamState.msgId === msg.id ? streamState : null;
                  const traceIsStreaming = Boolean(
                    activeStream ? activeStream.phase === 'trace' : msg.isStreaming
                  );
                  const shownText = activeStream
                    ? msg.content.slice(0, activeStream.charCount)
                    : msg.isStreaming
                      ? ''
                      : msg.content;

                  return (
                    <article
                      key={msg.id}
                      data-message-role={msg.role}
                      className={`group/msg flex flex-col ${
                        isUser ? 'items-end' : 'items-start'
                      }`}
                    >
                      {isUser ? (
                        <div className="flex flex-col items-end max-w-[90%] sm:max-w-[85%]">
                          <div className="rounded-3xl bg-[var(--bg-user-bubble)] px-4 sm:px-5 py-2.5 text-[15px] leading-[1.45] text-[var(--text-default)] break-words">
                            {msg.content}
                          </div>
                          {/* Hover User Actions + Timestamp */}
                          <div className="mt-1.5 flex items-center gap-1 opacity-0 transition-opacity duration-150 group-hover/msg:opacity-100 focus-within:opacity-100">
                            <button
                              type="button"
                              aria-label="Edit question"
                              title="Edit question"
                              onClick={() => onComposerChange(msg.content)}
                              className="apple-press flex size-7 items-center justify-center rounded-md text-[var(--text-muted)] hover:bg-[var(--state-ghost-hover)] hover:text-[var(--text-default)] cursor-pointer"
                            >
                              <Pencil className="size-3.5" />
                            </button>
                            <button
                              type="button"
                              aria-label="Delete question"
                              title="Delete question"
                              onClick={() => onDeleteMessage(activeThread.id, msg.id)}
                              className="apple-press flex size-7 items-center justify-center rounded-md text-[var(--text-muted)] hover:bg-[var(--state-ghost-hover)] hover:text-[#ef4444] cursor-pointer"
                            >
                              <Trash2 className="size-3.5" />
                            </button>
                            <button
                              type="button"
                              aria-label="Copy to clipboard"
                              title="Copy to clipboard"
                              onClick={() => handleCopy(msg.id, msg.content)}
                              className="apple-press flex size-7 items-center justify-center rounded-md text-[var(--text-muted)] hover:bg-[var(--state-ghost-hover)] hover:text-[var(--text-default)] cursor-pointer"
                            >
                              <AnimatePresence initial={false} mode="popLayout">
                                {copiedId === msg.id ? (
                                  <motion.span key="user-copy-ok" {...CHECK_POP_MOTION} className="inline-flex">
                                    <Check className="size-3.5 text-[#22c55e]" />
                                  </motion.span>
                                ) : (
                                  <motion.span key="user-copy-idle" {...CHECK_POP_MOTION} className="inline-flex">
                                    <Copy className="size-3.5" />
                                  </motion.span>
                                )}
                              </AnimatePresence>
                            </button>
                            <span className="ms-1 text-xs text-[var(--text-hint)]">
                              {msg.timestamp}
                            </span>
                          </div>
                        </div>
                      ) : (
                        <div className="w-full max-w-full">
                          {msg.trace && msg.trace.steps.length > 0 && (
                            <AssistantTrace
                              trace={msg.trace}
                              isStreaming={traceIsStreaming}
                              visibleSteps={activeStream ? activeStream.visibleSteps : undefined}
                              defaultOpen={false}
                            />
                          )}

                          {shownText.length > 0 && (
                            <div className="w-full">
                              {renderFormattedContent(shownText)}
                            </div>
                          )}

                          {/* Assistant Action Bar + Timestamp (hidden while still streaming) */}
                          {!isMsgStreaming && (
                          <div
                            className={`mt-4 flex items-center justify-between gap-2 transition-opacity duration-150 ${
                              isLastMessage
                                ? 'opacity-100'
                                : 'opacity-0 group-hover/msg:opacity-100 focus-within:opacity-100'
                            }`}
                          >
                            <div className="flex items-center gap-0.5 text-[var(--text-muted)]">
                              <button
                                type="button"
                                aria-label="Rewrite"
                                title="Rewrite"
                                onClick={() => {
                                  const prevUser = [...activeThread.messages]
                                    .slice(0, msgIndex)
                                    .reverse()
                                    .find((m) => m.role === 'user');
                                  if (prevUser) onSendMessage(prevUser.content);
                                }}
                                className="apple-press flex size-8 items-center justify-center rounded-md hover:bg-[var(--state-ghost-hover)] hover:text-[var(--text-default)] cursor-pointer"
                              >
                                <RotateCcw className="size-[15px] stroke-[1.65]" />
                              </button>
                              <button
                                type="button"
                                aria-label="Copy to clipboard"
                                title={copiedId === msg.id ? 'Copied' : 'Copy to clipboard'}
                                onClick={() => handleCopy(msg.id, msg.content)}
                                className="apple-press flex size-8 items-center justify-center rounded-md hover:bg-[var(--state-ghost-hover)] hover:text-[var(--text-default)] cursor-pointer"
                              >
                                <AnimatePresence initial={false} mode="popLayout">
                                  {copiedId === msg.id ? (
                                    <motion.span key="asst-copy-ok" {...CHECK_POP_MOTION} className="inline-flex">
                                      <Check className="size-[15px] text-[#22c55e] stroke-[1.8]" />
                                    </motion.span>
                                  ) : (
                                    <motion.span key="asst-copy-idle" {...CHECK_POP_MOTION} className="inline-flex">
                                      <Copy className="size-[15px] stroke-[1.65]" />
                                    </motion.span>
                                  )}
                                </AnimatePresence>
                              </button>
                              <button
                                type="button"
                                aria-label="Read aloud"
                                aria-pressed={speakingMsgId === msg.id}
                                title={speakingMsgId === msg.id ? 'Stop reading' : 'Read aloud'}
                                onClick={() => handleReadAloud(msg.id, msg.content)}
                                className={`apple-press flex size-8 items-center justify-center rounded-md cursor-pointer ${
                                  speakingMsgId === msg.id
                                    ? 'bg-[#fa500f]/12 text-[#fa500f]'
                                    : 'hover:bg-[var(--state-ghost-hover)] hover:text-[var(--text-default)]'
                                }`}
                              >
                                <Volume2 className="size-[15px] stroke-[1.65]" />
                              </button>
                            </div>

                            <span className="text-xs text-[var(--text-hint)]">{msg.timestamp}</span>
                          </div>
                          )}
                        </div>
                      )}
                    </article>
                  );
                })}
              </div>
            </div>
          </div>

          {/* Bottom Docked Composer + Floating Scroll-to-Bottom Pill + Disclaimer */}
          <div className="relative z-20 shrink-0 bg-[var(--bg-subtle)] px-3.5 sm:px-4 pt-1">
            {/* Soft top fade into message stream */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-x-0 bottom-full h-8 bg-gradient-to-t from-[var(--bg-subtle)] via-[var(--bg-subtle)]/75 to-transparent"
            />

            {/* Centered Floating Scroll-to-Bottom Button */}
            <AnimatePresence>
            {showScrollDown && (
              <motion.div
                key="scroll-down-pill"
                initial={{ opacity: 0, y: 8, scale: 0.88 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, y: 6, scale: 0.88 }}
                transition={{ duration: 0.11, ease: APPLE_SHEET_EASE }}
                className="pointer-events-none absolute inset-x-0 bottom-[calc(100%+10px)] flex justify-center"
              >
                <button
                  type="button"
                  aria-label="Scroll to the bottom of the chat"
                  onClick={() => {
                    chatScrollRef.current?.scrollTo({
                      top: chatScrollRef.current.scrollHeight,
                      behavior: 'smooth',
                    });
                  }}
                  className="apple-press pointer-events-auto flex size-8 items-center justify-center rounded-full border border-[var(--border-darker)] bg-[var(--bg-card)] text-[var(--text-subtle)] shadow-md hover:bg-[var(--state-soft)] hover:text-[var(--text-default)] cursor-pointer"
                >
                  <ArrowDown className="size-4 stroke-[1.75]" />
                </button>
              </motion.div>
            )}
            </AnimatePresence>

            <div className="mx-auto w-full max-w-[50.625rem]">
              <ChatComposer
                value={composerValue}
                onChange={onComposerChange}
                onSubmit={onSendMessage}
                model={model}
                onModelChange={onModelChange}
                enabledTools={enabledTools}
                onToggleTool={onToggleTool}
                onOpenFullVoice={onOpenFullVoice}
                morphLayoutId={VOICE_MORPH_ID}
                placeholder="Type / for quick access"
              />

              <div className="hidden md:block relative py-2.5 text-center text-[11.5px] text-[var(--text-muted)]">
                <span>soodoh can make mistakes. Check answers. </span>
                <button
                  type="button"
                  onClick={() => setLearnMoreOpen((v) => !v)}
                  className="hover:underline underline-offset-2 hover:text-[var(--text-default)] cursor-pointer"
                >
                  Learn more
                </button>
                <AnimatePresence>
                  {learnMoreOpen && (
                    <motion.div
                      key="learn-more-popover"
                      {...POPOVER_TRANSITION}
                      style={{ transformOrigin: 'bottom center' }}
                      role="note"
                      className="absolute bottom-full left-1/2 mb-2 w-[min(20rem,calc(100vw-2rem))] -translate-x-1/2 rounded-xl border border-[var(--border-default)] bg-[var(--bg-card)] p-3 text-left text-xs text-[var(--text-subtle)] shadow-xl"
                    >
                      soodoh responses are generated by AI models and may occasionally contain inaccuracies. Always double-check important facts, numbers, and code before acting on them.
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
              <div className="h-[max(14px,env(safe-area-inset-bottom))] md:hidden" />
            </div>
          </div>
        </div>
      )}
        </motion.div>
        </AnimatePresence>
        </motion.div>

        {/* Full Voice Mode glides smoothly in over the receding composer with zero dead wait gap */}
        <AnimatePresence initial={false}>
        {isFullVoiceActive && (
          <motion.div
            key="voice-stage"
            initial={{ opacity: 0, y: 18, scale: 0.985 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 14, scale: 0.988 }}
            transition={{
              opacity: { duration: 0.2, ease: APPLE_SHEET_EASE },
              y: APPLE_SPRING,
              scale: APPLE_SPRING,
            }}
            className="absolute inset-0 z-10 flex flex-col bg-[var(--bg-subtle)]"
          >
            <Suspense fallback={null}>
            <FullVoiceMode
              onExit={onCloseFullVoice}
              onCommitExchange={onCommitVoiceExchange}
            />
            </Suspense>
          </motion.div>
        )}
        </AnimatePresence>
      </div>

      </div>
    </main>
  );
}
