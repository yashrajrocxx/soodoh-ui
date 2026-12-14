import React, { useCallback, useEffect, useRef, useState } from 'react';
import {
  ArrowDown,
  Bug,
  Check,
  ChevronDown,
  Compass,
  Copy,
  FlaskConical,
  GitPullRequest,
  MoreHorizontal,
  PanelLeft,
  Pencil,
  Pin,
  RotateCcw,
  Share2,
  Sparkles,
  Terminal,
  ThumbsDown,
  ThumbsUp,
  Trash2,
  Volume2,
} from 'lucide-react';
import {
  ChatThread,
  CodeModelId,
  ConnectedApp,
  EXTRA_WORK_SUGGESTIONS,
  ModelId,
  NavView,
  ProjectFile,
  ProjectItem,
  PromptSuggestion,
  ScheduledTask,
  SurfaceMode,
  WORK_SUGGESTIONS,
} from '../../data/workspaceData';
import { ChatComposer } from './ChatComposer';
import { ProjectView } from './ProjectView';
import { SecondaryViews } from './SecondaryViews';
import {
  GoogleCalendarIcon,
  SoodohMark,
  TemporaryChatIcon,
} from '../SoodohIcons';

interface MainCanvasProps {
  sidebarCollapsed: boolean;
  onExpandSidebar: () => void;
  onOpenMobileSidebar: () => void;
  surface: SurfaceMode;
  activeView: NavView;
  activeThread: ChatThread | null;
  activeProject: ProjectItem | null;
  projectThreads: ChatThread[];
  onSelectThread: (threadId: string) => void;
  temporaryMode: boolean;
  onToggleTemporaryMode: () => void;
  composerValue: string;
  onComposerChange: (val: string) => void;
  onSendMessage: (prompt: string) => void;
  model: ModelId;
  onModelChange: (model: ModelId) => void;
  codeModel: CodeModelId;
  onCodeModelChange: (model: CodeModelId) => void;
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
  surface,
  activeView,
  activeThread,
  activeProject,
  projectThreads,
  onSelectThread,
  temporaryMode,
  onToggleTemporaryMode,
  composerValue,
  onComposerChange,
  onSendMessage,
  model,
  onModelChange,
  codeModel,
  onCodeModelChange,
  enabledTools,
  onToggleTool,
  apps,
  onToggleApp,
  tasks,
  onToggleTask,
  onAddTask,
  instructions,
  onSaveInstructions,
  userFirstName = 'Yashraj',
  onTogglePinThread,
  onRenameThread,
  onDeleteThread,
  onDeleteMessage,
  onRenameProject,
  onUpdateProjectDescription,
  onDeleteProject,
  onAddProjectFile,
  onRemoveProjectFile,
}: MainCanvasProps) {
  const [showMoreSuggestions, setShowMoreSuggestions] = useState(false);
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [shareCopied, setShareCopied] = useState(false);
  const [threadMenuOpen, setThreadMenuOpen] = useState(false);
  const [renamingHeader, setRenamingHeader] = useState(false);
  const [headerRenameDraft, setHeaderRenameDraft] = useState('');
  const [feedbackByMsg, setFeedbackByMsg] = useState<Record<string, 'up' | 'down' | null>>({});
  const [speakingMsgId, setSpeakingMsgId] = useState<string | null>(null);
  const [showScrollDown, setShowScrollDown] = useState(false);
  const [learnMoreOpen, setLearnMoreOpen] = useState(false);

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
      case 'terminal':
        return <Terminal className="size-[15px] text-[var(--text-muted)] stroke-[1.65]" />;
      case 'git':
        return <GitPullRequest className="size-[15px] text-[var(--text-muted)] stroke-[1.65]" />;
      case 'bug':
        return <Bug className="size-[15px] text-[var(--text-muted)] stroke-[1.65]" />;
      case 'sparkles':
        return <Sparkles className="size-[15px] text-[var(--text-muted)] stroke-[1.65]" />;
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
  const isWorkLanding = activeView === 'chat' && activeThread === null && surface === 'work';
  const isCodeLanding = activeView === 'chat' && activeThread === null && surface === 'code';

  return (
    <main className="relative flex min-w-0 flex-1 flex-col overflow-hidden bg-[var(--bg-subtle)] text-[var(--text-default)] h-dvh max-h-dvh min-h-dvh">
      {/* Top Navigation Bar (52px control axis matching sidebar header + 12px soft fade below) */}
      <header
        data-chat-navigation-bar="true"
        className="absolute inset-x-0 top-0 z-30 flex h-16 w-full flex-col justify-start min-w-0 pointer-events-none"
      >
        <div aria-hidden="true" className="pointer-events-none absolute inset-0">
          <div className="bg-[var(--bg-subtle)] absolute inset-x-0 top-0 bottom-5" />
          <div className="bg-gradient-to-b from-[var(--bg-subtle)] to-transparent absolute inset-x-0 bottom-0 h-5" />
        </div>

        <div className="relative flex h-[52px] w-full items-center justify-between px-2.5 md:px-4">
          {/* Left Controls */}
          <div className="flex min-w-0 flex-1 items-center gap-1.5 md:gap-2 pointer-events-auto">
            <button
              type="button"
              aria-label="Open sidebar"
              onClick={onOpenMobileSidebar}
              className="flex md:hidden size-9 items-center justify-center rounded-md text-[var(--text-default)] transition-colors hover:bg-[var(--state-ghost-hover)] cursor-pointer"
            >
              <PanelLeft className="size-[18px] stroke-[1.75]" />
            </button>

            {sidebarCollapsed && (
              <button
                type="button"
                aria-label="Expand sidebar"
                title="Expand sidebar"
                onClick={onExpandSidebar}
                className="animate-soodoh-fade hidden md:flex size-8 items-center justify-center rounded-md text-[var(--text-muted)] transition-colors hover:bg-[var(--state-ghost-hover)] hover:text-[var(--text-default)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--border-darker)] cursor-pointer"
              >
                <PanelLeft className="size-[15px] stroke-[1.75]" />
              </button>
            )}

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
                    className="flex h-8 items-center gap-1.5 rounded-md px-2 text-[14px] font-medium text-[var(--text-default)] transition-colors hover:bg-[var(--state-ghost-hover)] cursor-pointer max-w-[52vw] sm:max-w-md"
                  >
                    <span className="truncate">{activeThread.title}</span>
                    <ChevronDown className="size-3.5 shrink-0 text-[var(--text-muted)]" />
                  </button>
                )}

                {temporaryMode && (
                  <span className="ms-1 text-xs text-[#fa500f] font-medium whitespace-nowrap">
                    · Temporary
                  </span>
                )}

                {threadMenuOpen && (
                  <div
                    role="menu"
                    aria-label="Conversation actions"
                    className="animate-soodoh-fade absolute left-0 top-10 z-50 w-44 rounded-xl border border-[var(--border-default)] bg-[var(--bg-card)] p-1 shadow-xl"
                  >
                    <button
                      type="button"
                      role="menuitem"
                      onClick={() => {
                        setHeaderRenameDraft(activeThread.title);
                        setRenamingHeader(true);
                        setThreadMenuOpen(false);
                      }}
                      className="flex w-full items-center gap-2 rounded-lg px-2.5 py-2 text-left text-xs text-[var(--text-default)] hover:bg-[var(--state-ghost-hover)] cursor-pointer"
                    >
                      <Pencil className="size-3.5 text-[var(--text-muted)]" />
                      <span>Rename</span>
                    </button>
                    <button
                      type="button"
                      role="menuitem"
                      onClick={() => {
                        onTogglePinThread(activeThread.id);
                        setThreadMenuOpen(false);
                      }}
                      className="flex w-full items-center gap-2 rounded-lg px-2.5 py-2 text-left text-xs text-[var(--text-default)] hover:bg-[var(--state-ghost-hover)] cursor-pointer"
                    >
                      <Pin className="size-3.5 text-[var(--text-muted)]" />
                      <span>{activeThread.pinned ? 'Unpin chat' : 'Pin chat'}</span>
                    </button>
                    <div className="my-1 h-px bg-[var(--border-default)]" />
                    <button
                      type="button"
                      role="menuitem"
                      onClick={() => {
                        onDeleteThread(activeThread.id);
                        setThreadMenuOpen(false);
                      }}
                      className="flex w-full items-center gap-2 rounded-lg px-2.5 py-2 text-left text-xs text-[#ef4444] hover:bg-[#ef4444]/10 cursor-pointer"
                    >
                      <Trash2 className="size-3.5" />
                      <span>Delete</span>
                    </button>
                  </div>
                )}
              </div>
            )}
          </div>

          {/* Right Header Controls */}
          {isActiveConversation && activeThread && !temporaryMode && (
            <div className="flex flex-none items-center gap-0.5 pointer-events-auto">
              <button
                type="button"
                aria-label={activeThread.pinned ? 'Unpin chat' : 'Pin chat'}
                aria-pressed={activeThread.pinned}
                title={activeThread.pinned ? 'Unpin chat' : 'Pin chat'}
                onClick={() => onTogglePinThread(activeThread.id)}
                className={`flex size-8 items-center justify-center rounded-md transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--border-darker)] cursor-pointer ${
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
                className="flex size-8 items-center justify-center rounded-md text-[var(--text-subtle)] transition-colors hover:bg-[var(--state-ghost-hover)] hover:text-[var(--text-default)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--border-darker)] cursor-pointer"
              >
                {shareCopied ? (
                  <Check className="size-[16px] text-[#22c55e] stroke-[1.8]" />
                ) : (
                  <Share2 className="size-[16px] stroke-[1.65]" />
                )}
              </button>
            </div>
          )}

          {(isWorkLanding || temporaryMode) && (
            <div className="flex flex-none items-center pointer-events-auto">
              <button
                type="button"
                aria-label={temporaryMode ? 'Exit temporary chat' : 'Temporary chat'}
                aria-pressed={temporaryMode}
                title={temporaryMode ? 'Temporary chat active' : 'Temporary chat'}
                onClick={onToggleTemporaryMode}
                className={`flex size-8 items-center justify-center rounded-md transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--border-darker)] cursor-pointer ${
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

      {/* Main Body */}
      {activeView === 'project' && activeProject ? (
        <ProjectView
          project={activeProject}
          threads={projectThreads}
          onSelectThread={onSelectThread}
          composerValue={composerValue}
          onComposerChange={onComposerChange}
          onSendMessage={onSendMessage}
          model={model}
          onModelChange={onModelChange}
          codeModel={codeModel}
          onCodeModelChange={onCodeModelChange}
          enabledTools={enabledTools}
          onToggleTool={onToggleTool}
          onRenameProject={onRenameProject}
          onUpdateDescription={onUpdateProjectDescription}
          onDeleteProject={onDeleteProject}
          onAddFile={onAddProjectFile}
          onRemoveFile={onRemoveProjectFile}
        />
      ) : activeView !== 'chat' && activeView !== 'project' ? (
        <div
          data-landing-scroller="true"
          className="flex-1 min-h-0 w-full overflow-y-auto overscroll-contain soodoh-scrollbar"
        >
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
        </div>
      ) : activeThread === null ? (
        /* LANDING SCREEN: Work OR Code */
        <div
          data-landing-scroller="true"
          className="flex-1 min-h-0 w-full overflow-y-auto overscroll-contain soodoh-scrollbar"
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
                    <SoodohMark className="w-[38px] h-[47px] sm:w-[42px] sm:h-[52px] text-[#fa500f]" />
                    {temporaryMode && surface === 'work' && (
                      <span className="text-xs font-medium text-[var(--text-muted)]">
                        Temporary chat — not saved to history
                      </span>
                    )}
                  </div>
                  <div className="flex flex-col gap-2">
                    <h1 className="text-[var(--text-default)] text-[26px] leading-[32px] sm:text-[30px] sm:leading-[36px] tracking-[-0.02em] font-normal text-balance">
                      {isCodeLanding
                        ? `Late night, ${userFirstName}, ready to review code`
                        : `Late night, ${userFirstName}? Ready when you are.`}
                    </h1>
                  </div>
                </div>

                {/* Row 2: Composer Card (Work single-row vs Code 2-row) */}
                <div className="w-full">
                  <ChatComposer
                    value={composerValue}
                    onChange={onComposerChange}
                    onSubmit={onSendMessage}
                    model={model}
                    onModelChange={onModelChange}
                    codeModel={codeModel}
                    onCodeModelChange={onCodeModelChange}
                    enabledTools={enabledTools}
                    onToggleTool={onToggleTool}
                    variant={isCodeLanding ? 'code' : 'work'}
                    placeholder={
                      isCodeLanding ? 'What do you want to build?' : 'Type / for quick access'
                    }
                  />
                </div>

                {/* Row 3: Starter Suggestions (Work only — Code landing stays clean & open) */}
                <div className="relative pt-4 sm:pt-5">
                  {surface === 'work' && (
                    <ul className="w-full space-y-1">
                      {WORK_SUGGESTIONS.map((item) => (
                        <li key={item.id}>
                          <button
                            type="button"
                            onClick={() => onSendMessage(item.prompt)}
                            className="group flex min-h-11 sm:min-h-9 w-full items-center justify-start gap-1 rounded-md ps-2 pe-3 sm:ps-3 sm:pe-5 text-start text-sm font-normal text-[var(--text-subtle)] transition-colors hover:bg-[var(--state-ghost-hover)] hover:text-[var(--text-default)] focus-visible:bg-[var(--state-ghost-hover)] focus-visible:text-[var(--text-default)] focus-visible:outline-none cursor-pointer"
                          >
                            <span className="flex size-8 shrink-0 items-center justify-center">
                              {renderSuggestionIcon(item.icon)}
                            </span>
                            <span className="min-w-0 sm:truncate">{item.text}</span>
                          </button>
                        </li>
                      ))}

                      {showMoreSuggestions &&
                        EXTRA_WORK_SUGGESTIONS.map((item) => (
                          <li key={item.id} className="animate-soodoh-fade">
                            <button
                              type="button"
                              onClick={() => onSendMessage(item.prompt)}
                              className="group flex min-h-11 sm:min-h-9 w-full items-center justify-start gap-1 rounded-md ps-2 pe-3 sm:ps-3 sm:pe-5 text-start text-sm font-normal text-[var(--text-subtle)] transition-colors hover:bg-[var(--state-ghost-hover)] hover:text-[var(--text-default)] focus-visible:bg-[var(--state-ghost-hover)] focus-visible:text-[var(--text-default)] focus-visible:outline-none cursor-pointer"
                            >
                              <span className="flex size-8 shrink-0 items-center justify-center">
                                {renderSuggestionIcon(item.icon)}
                              </span>
                              <span className="min-w-0 sm:truncate">{item.text}</span>
                            </button>
                          </li>
                        ))}

                      <li>
                        <button
                          type="button"
                          onClick={() => setShowMoreSuggestions((v) => !v)}
                          aria-expanded={showMoreSuggestions}
                          className="group flex min-h-11 sm:min-h-9 w-full items-center justify-start gap-1 rounded-md ps-2 pe-3 sm:ps-3 sm:pe-5 text-start text-sm font-normal text-[var(--text-subtle)] transition-colors hover:bg-[var(--state-ghost-hover)] hover:text-[var(--text-default)] focus-visible:bg-[var(--state-ghost-hover)] focus-visible:text-[var(--text-default)] focus-visible:outline-none cursor-pointer"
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
                  )}
                </div>
              </div>
            </div>
          </div>
        </div>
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
            <div className="mx-auto w-full max-w-[50.625rem] px-4 sm:px-8 pt-[72px] sm:pt-[86px] pb-32">
              <div className="flex flex-col gap-6">
                {activeThread.messages.map((msg, msgIndex) => {
                  const isUser = msg.role === 'user';
                  const isLastMessage = msgIndex === activeThread.messages.length - 1;
                  const feedback = feedbackByMsg[msg.id] ?? null;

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
                              className="flex size-7 items-center justify-center rounded-md text-[var(--text-muted)] hover:bg-[var(--state-ghost-hover)] hover:text-[var(--text-default)] cursor-pointer"
                            >
                              <Pencil className="size-3.5" />
                            </button>
                            <button
                              type="button"
                              aria-label="Delete question"
                              title="Delete question"
                              onClick={() => onDeleteMessage(activeThread.id, msg.id)}
                              className="flex size-7 items-center justify-center rounded-md text-[var(--text-muted)] hover:bg-[var(--state-ghost-hover)] hover:text-[#ef4444] cursor-pointer"
                            >
                              <Trash2 className="size-3.5" />
                            </button>
                            <button
                              type="button"
                              aria-label="Copy to clipboard"
                              title="Copy to clipboard"
                              onClick={() => handleCopy(msg.id, msg.content)}
                              className="flex size-7 items-center justify-center rounded-md text-[var(--text-muted)] hover:bg-[var(--state-ghost-hover)] hover:text-[var(--text-default)] cursor-pointer"
                            >
                              {copiedId === msg.id ? (
                                <Check className="size-3.5 text-[#22c55e]" />
                              ) : (
                                <Copy className="size-3.5" />
                              )}
                            </button>
                            <span className="ms-1 text-xs text-[var(--text-hint)]">
                              {msg.timestamp}
                            </span>
                          </div>
                        </div>
                      ) : (
                        <div className="w-full max-w-full">
                          <div className="w-full">{renderFormattedContent(msg.content)}</div>

                          {/* Assistant Action Bar + Timestamp */}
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
                                aria-label="Like"
                                aria-pressed={feedback === 'up'}
                                title="Like"
                                onClick={() =>
                                  setFeedbackByMsg((prev) => ({
                                    ...prev,
                                    [msg.id]: prev[msg.id] === 'up' ? null : 'up',
                                  }))
                                }
                                className={`flex size-8 items-center justify-center rounded-md transition-colors cursor-pointer ${
                                  feedback === 'up'
                                    ? 'bg-[var(--state-soft)] text-[var(--text-default)]'
                                    : 'hover:bg-[var(--state-ghost-hover)] hover:text-[var(--text-default)]'
                                }`}
                              >
                                <ThumbsUp className="size-[15px] stroke-[1.65]" />
                              </button>
                              <button
                                type="button"
                                aria-label="Dislike"
                                aria-pressed={feedback === 'down'}
                                title="Dislike"
                                onClick={() =>
                                  setFeedbackByMsg((prev) => ({
                                    ...prev,
                                    [msg.id]: prev[msg.id] === 'down' ? null : 'down',
                                  }))
                                }
                                className={`flex size-8 items-center justify-center rounded-md transition-colors cursor-pointer ${
                                  feedback === 'down'
                                    ? 'bg-[var(--state-soft)] text-[var(--text-default)]'
                                    : 'hover:bg-[var(--state-ghost-hover)] hover:text-[var(--text-default)]'
                                }`}
                              >
                                <ThumbsDown className="size-[15px] stroke-[1.65]" />
                              </button>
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
                                className="flex size-8 items-center justify-center rounded-md transition-colors hover:bg-[var(--state-ghost-hover)] hover:text-[var(--text-default)] cursor-pointer"
                              >
                                <RotateCcw className="size-[15px] stroke-[1.65]" />
                              </button>
                              <button
                                type="button"
                                aria-label="Copy to clipboard"
                                title={copiedId === msg.id ? 'Copied' : 'Copy to clipboard'}
                                onClick={() => handleCopy(msg.id, msg.content)}
                                className="flex size-8 items-center justify-center rounded-md transition-colors hover:bg-[var(--state-ghost-hover)] hover:text-[var(--text-default)] cursor-pointer"
                              >
                                {copiedId === msg.id ? (
                                  <Check className="size-[15px] text-[#22c55e] stroke-[1.8]" />
                                ) : (
                                  <Copy className="size-[15px] stroke-[1.65]" />
                                )}
                              </button>
                              <button
                                type="button"
                                aria-label="Read aloud"
                                aria-pressed={speakingMsgId === msg.id}
                                title={speakingMsgId === msg.id ? 'Stop reading' : 'Read aloud'}
                                onClick={() => handleReadAloud(msg.id, msg.content)}
                                className={`flex size-8 items-center justify-center rounded-md transition-colors cursor-pointer ${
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
                        </div>
                      )}
                    </article>
                  );
                })}
              </div>
            </div>
          </div>

          {/* Bottom Docked Composer + Floating Scroll-to-Bottom Pill + Disclaimer */}
          <div className="pointer-events-none absolute inset-x-0 bottom-0 z-20">
            <div className="pointer-events-none h-10 w-full bg-gradient-to-t from-[var(--bg-subtle)] via-[var(--bg-subtle)]/80 to-transparent" />
            <div className="pointer-events-auto relative bg-[var(--bg-subtle)] px-4">
              {/* Centered Floating Scroll-to-Bottom Button */}
              {showScrollDown && (
                <div className="pointer-events-none absolute -top-10 inset-x-0 flex justify-center">
                  <button
                    type="button"
                    aria-label="Scroll to the bottom of the chat"
                    onClick={() => {
                      chatScrollRef.current?.scrollTo({
                        top: chatScrollRef.current.scrollHeight,
                        behavior: 'smooth',
                      });
                    }}
                    className="pointer-events-auto flex size-8 items-center justify-center rounded-full border border-[var(--border-darker)] bg-[var(--bg-card)] text-[var(--text-subtle)] shadow-md transition-all hover:bg-[var(--state-soft)] hover:text-[var(--text-default)] active:scale-95 cursor-pointer"
                  >
                    <ArrowDown className="size-4 stroke-[1.75]" />
                  </button>
                </div>
              )}

              <div className="mx-auto w-full max-w-[50.625rem]">
                <ChatComposer
                  value={composerValue}
                  onChange={onComposerChange}
                  onSubmit={onSendMessage}
                  model={model}
                  onModelChange={onModelChange}
                  codeModel={codeModel}
                  onCodeModelChange={onCodeModelChange}
                  enabledTools={enabledTools}
                  onToggleTool={onToggleTool}
                  variant={activeThread.surface}
                  placeholder={
                    activeThread.surface === 'code'
                      ? 'What do you want to build?'
                      : 'Type / for quick access'
                  }
                />

                <div className="relative py-2.5 text-center text-[11.5px] text-[var(--text-muted)]">
                  <span>Soodoh can make mistakes. Check answers. </span>
                  <button
                    type="button"
                    onClick={() => setLearnMoreOpen((v) => !v)}
                    className="hover:underline underline-offset-2 hover:text-[var(--text-default)] cursor-pointer"
                  >
                    Learn more
                  </button>
                  {learnMoreOpen && (
                    <div
                      role="note"
                      className="animate-soodoh-fade absolute bottom-full left-1/2 mb-2 w-[min(20rem,calc(100vw-2rem))] -translate-x-1/2 rounded-xl border border-[var(--border-default)] bg-[var(--bg-card)] p-3 text-left text-xs text-[var(--text-subtle)] shadow-xl"
                    >
                      Soodoh responses are generated by AI models and may occasionally contain inaccuracies. Always double-check important facts, numbers, and code before acting on them.
                    </div>
                  )}
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </main>
  );
}
