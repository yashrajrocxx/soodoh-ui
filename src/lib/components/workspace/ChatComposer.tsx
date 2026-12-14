import React, { useEffect, useRef, useState } from 'react';
import {
  Brain,
  Check,
  ChevronDown,
  Globe,
  Mic,
  MicOff,
  Paperclip,
  Plus,
  Sparkles,
  Terminal,
  Calendar,
  X,
  Zap,
} from 'lucide-react';
import {
  CODE_MODEL_OPTIONS,
  COMPOSER_TOOLS,
  CodeModelId,
  MODEL_OPTIONS,
  ModelId,
  getMatchingSlashCommands,
} from '../../data/workspaceData';
import { CodeModelCubeIcon, SendArrowIcon } from '../SoodohIcons';

interface ChatComposerProps {
  value: string;
  onChange: (next: string) => void;
  onSubmit: (prompt: string) => void;
  model: ModelId;
  onModelChange: (model: ModelId) => void;
  codeModel?: CodeModelId;
  onCodeModelChange?: (model: CodeModelId) => void;
  enabledTools: string[];
  onToggleTool: (toolId: string) => void;
  placeholder?: string;
  autoFocus?: boolean;
  variant?: 'work' | 'code';
}

export function ChatComposer({
  value,
  onChange,
  onSubmit,
  model,
  onModelChange,
  codeModel = 'soodoh-flash',
  onCodeModelChange,
  enabledTools,
  onToggleTool,
  placeholder = 'Type / for quick access',
  autoFocus = false,
  variant = 'work',
}: ChatComposerProps) {
  const [focused, setFocused] = useState(false);
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [modelMenuOpen, setModelMenuOpen] = useState(false);
  const [voiceActive, setVoiceActive] = useState(false);
  const [slashIndex, setSlashIndex] = useState(0);
  const [attachedFile, setAttachedFile] = useState<string | null>(null);

  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const settingsRef = useRef<HTMLDivElement>(null);
  const modelRef = useRef<HTMLDivElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const slashMatches = getMatchingSlashCommands(value);
  const showSlashMenu = slashMatches.length > 0;
  const activeModel = MODEL_OPTIONS.find((m) => m.id === model) ?? MODEL_OPTIONS[0];
  const activeCodeModel =
    CODE_MODEL_OPTIONS.find((m) => m.id === codeModel) ?? CODE_MODEL_OPTIONS[0];
  const canSend = value.trim().length > 0;

  useEffect(() => {
    setSlashIndex(0);
  }, [value]);

  useEffect(() => {
    if (autoFocus && textareaRef.current) {
      textareaRef.current.focus();
    }
  }, [autoFocus]);

  // Auto-resize textarea height smoothly up to 160px
  useEffect(() => {
    const el = textareaRef.current;
    if (!el) return;
    el.style.height = 'auto';
    el.style.height = `${Math.min(el.scrollHeight, 160)}px`;
  }, [value, variant]);

  // Close menus on outside click or Escape
  useEffect(() => {
    function onDocClick(e: MouseEvent) {
      if (settingsRef.current && !settingsRef.current.contains(e.target as Node)) {
        setSettingsOpen(false);
      }
      if (modelRef.current && !modelRef.current.contains(e.target as Node)) {
        setModelMenuOpen(false);
      }
    }
    function onKey(e: KeyboardEvent) {
      if (e.key === 'Escape') {
        setSettingsOpen(false);
        setModelMenuOpen(false);
      }
    }
    document.addEventListener('mousedown', onDocClick);
    document.addEventListener('keydown', onKey);
    return () => {
      document.removeEventListener('mousedown', onDocClick);
      document.removeEventListener('keydown', onKey);
    };
  }, []);

  const handleFormSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!canSend) return;
    const finalPrompt = attachedFile ? `[Attached: ${attachedFile}]\n${value.trim()}` : value.trim();
    onSubmit(finalPrompt);
    setAttachedFile(null);
    setVoiceActive(false);
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (showSlashMenu) {
      if (e.key === 'ArrowDown') {
        e.preventDefault();
        setSlashIndex((i) => (i + 1) % slashMatches.length);
        return;
      }
      if (e.key === 'ArrowUp') {
        e.preventDefault();
        setSlashIndex((i) => (i - 1 + slashMatches.length) % slashMatches.length);
        return;
      }
      if (e.key === 'Enter' || e.key === 'Tab') {
        e.preventDefault();
        const chosen = slashMatches[slashIndex];
        if (chosen) {
          onChange(chosen.template);
        }
        return;
      }
      if (e.key === 'Escape') {
        e.preventDefault();
        onChange('');
        return;
      }
    }

    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      if (canSend) {
        const finalPrompt = attachedFile
          ? `[Attached: ${attachedFile}]\n${value.trim()}`
          : value.trim();
        onSubmit(finalPrompt);
        setAttachedFile(null);
        setVoiceActive(false);
      }
    }
  };

  const getToolIcon = (id: string) => {
    switch (id) {
      case 'web':
        return <Globe className="size-3.5 text-[var(--text-subtle)]" />;
      case 'canvas':
        return <Sparkles className="size-3.5 text-[var(--text-subtle)]" />;
      case 'code_exec':
        return <Terminal className="size-3.5 text-[var(--text-subtle)]" />;
      case 'calendar':
        return <Calendar className="size-3.5 text-[var(--text-subtle)]" />;
      default:
        return <Sparkles className="size-3.5 text-[var(--text-subtle)]" />;
    }
  };

  const getModelIcon = (id: ModelId) => {
    switch (id) {
      case 'fast':
        return <Zap className="size-3.5 stroke-[1.75] text-[var(--text-subtle)]" />;
      case 'balanced':
        return <Sparkles className="size-3.5 stroke-[1.75] text-[var(--text-subtle)]" />;
      case 'reasoning':
        return <Brain className="size-3.5 stroke-[1.75] text-[var(--text-subtle)]" />;
      case 'research':
        return <Globe className="size-3.5 stroke-[1.75] text-[var(--text-subtle)]" />;
    }
  };

  const settingsButton = (
    <div className="shrink-0" ref={settingsRef} onClick={(e) => e.stopPropagation()}>
      <button
        type="button"
        aria-label="Open settings menu"
        aria-haspopup="menu"
        aria-expanded={settingsOpen}
        onClick={() => {
          setModelMenuOpen(false);
          setSettingsOpen((v) => !v);
        }}
        className={`flex size-8 items-center justify-center rounded-md text-[var(--text-default)] transition-colors active:scale-[97%] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--border-darker)] cursor-pointer ${
          settingsOpen
            ? 'bg-[var(--state-soft)]'
            : 'hover:bg-[var(--state-ghost-hover)]'
        }`}
      >
        <Plus className="size-[18px] stroke-[1.65]" />
      </button>

      <input
        ref={fileInputRef}
        type="file"
        className="hidden"
        onChange={(e) => {
          const file = e.target.files?.[0];
          if (file) {
            setAttachedFile(file.name);
            setSettingsOpen(false);
          }
        }}
      />

      {settingsOpen && (
        <div
          role="menu"
          aria-label="Composer settings and tools"
          className="animate-soodoh-fade absolute left-0 right-0 sm:right-auto bottom-[calc(100%+8px)] z-50 w-full sm:w-72 max-h-[min(56dvh,340px)] overflow-y-auto soodoh-scrollbar rounded-xl border border-[var(--border-default)] bg-[var(--bg-card)] p-1.5 shadow-[0_12px_32px_-8px_rgba(15,23,42,0.18),0_2px_8px_rgba(15,23,42,0.06)] dark:shadow-[0_16px_36px_-8px_rgba(0,0,0,0.6)]"
        >
          <button
            type="button"
            role="menuitem"
            onClick={() => fileInputRef.current?.click()}
            className="flex w-full items-center gap-2.5 rounded-lg px-2.5 py-2 text-left text-[13px] font-medium text-[var(--text-default)] hover:bg-[var(--state-ghost-hover)] cursor-pointer"
          >
            <Paperclip className="size-4 shrink-0 text-[var(--text-subtle)]" />
            <span>Attach files or images</span>
          </button>
          <div className="my-1 h-px bg-[var(--border-default)]" />
          <div className="px-2.5 py-1 text-[11px] font-medium text-[var(--text-muted)]">Tools</div>
          {COMPOSER_TOOLS.map((tool) => {
            const active = enabledTools.includes(tool.id);
            return (
              <button
                key={tool.id}
                type="button"
                role="menuitemcheckbox"
                aria-checked={active}
                onClick={() => onToggleTool(tool.id)}
                className={`flex w-full items-center justify-between gap-2 rounded-lg px-2.5 py-2 text-left transition-colors cursor-pointer ${
                  active ? 'bg-[var(--state-soft)]' : 'hover:bg-[var(--state-ghost-hover)]'
                }`}
              >
                <div className="flex items-center gap-2.5 min-w-0">
                  {getToolIcon(tool.id)}
                  <div className="min-w-0">
                    <div className="text-[13px] font-medium text-[var(--text-default)]">{tool.label}</div>
                    <div className="truncate text-[11.5px] text-[var(--text-muted)]">
                      {tool.description}
                    </div>
                  </div>
                </div>
                {active && <Check className="size-3.5 shrink-0 text-[#fa500f]" />}
              </button>
            );
          })}
        </div>
      )}
    </div>
  );

  const rightActionControls = (
    <div
      className="flex shrink-0 items-center gap-1 sm:gap-1.5"
      onClick={(e) => e.stopPropagation()}
    >
      {/* Model Dropdown (anchored to composer card on mobile so it aligns edge-to-edge without clipping, and right-aligned on tablet/desktop) */}
      <div ref={modelRef}>
        {variant === 'code' ? (
          <button
            type="button"
            aria-label="Choose code model"
            aria-haspopup="menu"
            aria-expanded={modelMenuOpen}
            onClick={() => {
              setSettingsOpen(false);
              setModelMenuOpen((v) => !v);
            }}
            className={`flex h-8 items-center gap-1.5 rounded-md px-2 text-[12.5px] font-normal transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--border-darker)] whitespace-nowrap cursor-pointer ${
              modelMenuOpen
                ? 'bg-[var(--state-soft)] text-[var(--text-default)]'
                : 'text-[var(--text-subtle)] hover:bg-[var(--state-ghost-hover)] hover:text-[var(--text-default)]'
            }`}
          >
            <CodeModelCubeIcon className="size-4 shrink-0" />
            <span className="truncate max-w-[130px] sm:max-w-[220px]">{activeCodeModel.label}</span>
            <ChevronDown
              className={`size-3.5 shrink-0 text-[var(--text-muted)] transition-transform duration-150 ${
                modelMenuOpen ? 'rotate-180' : ''
              }`}
            />
          </button>
        ) : (
          <button
            type="button"
            aria-label="Choose model"
            aria-haspopup="menu"
            aria-expanded={modelMenuOpen}
            onClick={() => {
              setSettingsOpen(false);
              setModelMenuOpen((v) => !v);
            }}
            className={`flex h-8 items-center gap-1 rounded-md px-2 text-[13.5px] font-normal transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--border-darker)] whitespace-nowrap cursor-pointer ${
              modelMenuOpen
                ? 'bg-[var(--state-soft)] text-[var(--text-default)]'
                : 'text-[var(--text-subtle)] hover:bg-[var(--state-ghost-hover)] hover:text-[var(--text-default)]'
            }`}
          >
            <span className="inline-flex min-[430px]:hidden">{getModelIcon(model)}</span>
            <span className="hidden min-[430px]:inline">{activeModel.label}</span>
            <ChevronDown
              className={`size-3.5 shrink-0 text-[var(--text-muted)] transition-transform duration-150 ${
                modelMenuOpen ? 'rotate-180' : ''
              }`}
            />
          </button>
        )}

        {modelMenuOpen && (
          <div
            role="menu"
            aria-label={variant === 'code' ? 'Choose code model' : 'Choose model'}
            className="animate-soodoh-fade absolute left-0 right-0 sm:left-auto sm:right-0 bottom-[calc(100%+8px)] z-50 w-full sm:w-[312px] max-h-[min(58dvh,360px)] overflow-y-auto soodoh-scrollbar rounded-xl border border-[var(--border-default)] bg-[var(--bg-card)] p-1.5 shadow-[0_12px_32px_-8px_rgba(15,23,42,0.18),0_2px_8px_rgba(15,23,42,0.06)] dark:shadow-[0_16px_36px_-8px_rgba(0,0,0,0.6)]"
          >
            <div className="px-2.5 pt-1 pb-1.5 text-[11px] font-medium text-[var(--text-muted)]">
              {variant === 'code' ? 'Select code model' : 'Select model'}
            </div>
            <div className="flex flex-col gap-0.5">
              {variant === 'code'
                ? CODE_MODEL_OPTIONS.map((opt) => {
                    const selected = opt.id === codeModel;
                    return (
                      <button
                        key={opt.id}
                        type="button"
                        role="menuitemradio"
                        aria-checked={selected}
                        onClick={() => {
                          onCodeModelChange?.(opt.id);
                          setModelMenuOpen(false);
                        }}
                        className={`flex w-full items-start justify-between gap-2.5 rounded-lg px-2.5 py-2 text-left transition-colors cursor-pointer ${
                          selected
                            ? 'bg-[var(--state-soft)]'
                            : 'hover:bg-[var(--state-ghost-hover)]'
                        }`}
                      >
                        <div className="min-w-0 flex-1">
                          <div className="flex items-center gap-2 min-w-0">
                            <span className="truncate text-[13px] font-medium text-[var(--text-default)]">
                              {opt.label}
                            </span>
                            <span className="shrink-0 rounded bg-[var(--bg-sidebar-subtle)] px-1.5 py-0.5 text-[10.5px] font-medium text-[var(--text-muted)]">
                              {opt.badge}
                            </span>
                          </div>
                          <p className="mt-0.5 text-[12px] leading-snug text-[var(--text-muted)]">
                            {opt.description}
                          </p>
                        </div>
                        {selected && (
                          <Check className="mt-0.5 size-3.5 shrink-0 text-[#fa500f]" />
                        )}
                      </button>
                    );
                  })
                : MODEL_OPTIONS.map((opt) => {
                    const selected = opt.id === model;
                    return (
                      <button
                        key={opt.id}
                        type="button"
                        role="menuitemradio"
                        aria-checked={selected}
                        onClick={() => {
                          onModelChange(opt.id);
                          setModelMenuOpen(false);
                        }}
                        className={`flex w-full items-start justify-between gap-2.5 rounded-lg px-2.5 py-2 text-left transition-colors cursor-pointer ${
                          selected
                            ? 'bg-[var(--state-soft)]'
                            : 'hover:bg-[var(--state-ghost-hover)]'
                        }`}
                      >
                        <div className="flex items-start gap-2.5 min-w-0 flex-1">
                          <span className="mt-0.5 flex size-6 shrink-0 items-center justify-center rounded-md bg-[var(--bg-sidebar-subtle)]">
                            {getModelIcon(opt.id)}
                          </span>
                          <div className="min-w-0 flex-1">
                            <div className="flex items-center gap-1.5 min-w-0">
                              <span className="truncate text-[13.5px] font-medium text-[var(--text-default)]">
                                {opt.label}
                              </span>
                              <span className="shrink-0 rounded bg-[var(--bg-sidebar-subtle)] px-1.5 py-0.5 text-[10.5px] font-medium text-[var(--text-muted)]">
                                {opt.speedLabel}
                              </span>
                            </div>
                            <p className="mt-0.5 text-[12px] leading-snug text-[var(--text-muted)]">
                              {opt.description}
                            </p>
                          </div>
                        </div>
                        {selected && (
                          <Check className="mt-1 size-3.5 shrink-0 text-[#fa500f]" />
                        )}
                      </button>
                    );
                  })}
            </div>
          </div>
        )}
      </div>

      {/* Voice Mode Button */}
      <button
        type="button"
        aria-label="Voice Mode"
        aria-pressed={voiceActive}
        onClick={() => setVoiceActive((v) => !v)}
        title="Voice Mode"
        className={`flex size-8 items-center justify-center rounded-md transition-colors active:scale-[97%] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--border-darker)] cursor-pointer ${
          voiceActive
            ? 'bg-[#fa500f]/12 text-[#fa500f]'
            : 'text-[var(--text-default)] hover:bg-[var(--state-ghost-hover)]'
        }`}
      >
        {voiceActive ? (
          <MicOff className="size-[16px] stroke-[1.75]" />
        ) : (
          <Mic className="size-[16px] stroke-[1.75]" />
        )}
      </button>

      {/* Submit Button */}
      <button
        type="submit"
        disabled={!canSend}
        aria-label={canSend ? 'Send message' : 'Cannot send empty message'}
        className={`flex size-8 items-center justify-center rounded-md transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#fa500f]/40 ${
          canSend
            ? 'bg-[var(--state-primary)] text-[var(--text-inverted)] hover:bg-[var(--state-primary-hover)] active:scale-[97%] cursor-pointer'
            : 'bg-[var(--state-disabled)] text-[var(--text-hint)] soodoh-send-disabled cursor-not-allowed'
        }`}
      >
        <SendArrowIcon className="size-4" />
      </button>
    </div>
  );

  return (
    <form onSubmit={handleFormSubmit} className="relative w-full max-w-full min-w-0">
      {/* Slash Command Palette Popover */}
      {showSlashMenu && (
        <div
          role="listbox"
          aria-label="Quick access commands"
          className="animate-soodoh-fade absolute bottom-full left-0 right-0 z-40 mb-2 overflow-hidden rounded-xl border border-[var(--border-default)] bg-[var(--bg-card)] p-1.5 shadow-xl"
        >
          <div className="px-2.5 py-1 text-[11px] font-medium text-[var(--text-muted)]">
            Quick access
          </div>
          {slashMatches.map((cmd, idx) => (
            <button
              key={cmd.command}
              type="button"
              role="option"
              aria-selected={idx === slashIndex}
              onMouseEnter={() => setSlashIndex(idx)}
              onClick={() => {
                onChange(cmd.template);
                textareaRef.current?.focus();
              }}
              className={`flex w-full items-center justify-between gap-3 rounded-lg px-2.5 py-2 text-left transition-colors cursor-pointer ${
                idx === slashIndex
                  ? 'bg-[var(--state-soft)]'
                  : 'hover:bg-[var(--state-ghost-hover)]'
              }`}
            >
              <div className="min-w-0">
                <div className="flex items-center gap-2">
                  <span className="font-mono text-xs font-medium text-[#fa500f]">
                    {cmd.command}
                  </span>
                  <span className="text-sm font-medium text-[var(--text-default)]">{cmd.label}</span>
                </div>
                <p className="truncate text-xs text-[var(--text-muted)] mt-0.5">{cmd.description}</p>
              </div>
              <span className="text-[11px] text-[var(--text-hint)] shrink-0">Enter</span>
            </button>
          ))}
        </div>
      )}

      {/* Main Composer Card */}
      <div
        data-chat-input-bar="true"
        onClick={() => textareaRef.current?.focus()}
        className={`relative flex flex-col bg-[var(--bg-card)] rounded-xl transition-shadow duration-150 cursor-text ${
          focused ? 'soodoh-composer-shadow-focus' : 'soodoh-composer-shadow'
        }`}
      >
        {/* Active attachment or enabled tool context row */}
        {(attachedFile || enabledTools.length > 0 || voiceActive) && (
          <div
            className="flex flex-wrap items-center gap-2 px-3.5 pt-2.5 pb-0 text-xs text-[var(--text-subtle)]"
            onClick={(e) => e.stopPropagation()}
          >
            {voiceActive && (
              <span className="inline-flex items-center gap-1.5 text-[#fa500f] font-medium">
                <span>Listening (Voice Mode active)</span>
                <button
                  type="button"
                  onClick={() => setVoiceActive(false)}
                  aria-label="Stop listening"
                  className="text-[var(--text-muted)] hover:text-[var(--text-default)] cursor-pointer"
                >
                  <X className="size-3" />
                </button>
              </span>
            )}
            {attachedFile && (
              <span className="inline-flex items-center gap-1.5 rounded-md bg-[var(--state-soft)] px-2 py-0.5 text-[var(--text-default)]">
                <Paperclip className="size-3 text-[var(--text-muted)]" />
                <span className="max-w-[180px] truncate">{attachedFile}</span>
                <button
                  type="button"
                  onClick={() => setAttachedFile(null)}
                  aria-label="Remove attachment"
                  className="text-[var(--text-muted)] hover:text-[var(--text-default)] cursor-pointer"
                >
                  <X className="size-3" />
                </button>
              </span>
            )}
            {enabledTools.map((toolId) => {
              const t = COMPOSER_TOOLS.find((x) => x.id === toolId);
              if (!t) return null;
              return (
                <button
                  key={toolId}
                  type="button"
                  onClick={() => onToggleTool(toolId)}
                  className="inline-flex items-center gap-1.5 rounded-md bg-[var(--state-soft)] px-2 py-0.5 text-[var(--text-default)] hover:bg-[var(--state-soft-hover)] cursor-pointer"
                >
                  {getToolIcon(toolId)}
                  <span>{t.label}</span>
                  <X className="size-3 text-[var(--text-muted)]" />
                </button>
              );
            })}
          </div>
        )}

        {variant === 'code' ? (
          /* Two-Row Soodoh Code Composer */
          <div className="flex flex-col px-3 pt-3.5 pb-3">
            <div className="min-w-0 px-1.5 pb-2">
              <textarea
                ref={textareaRef}
                rows={1}
                value={value}
                onChange={(e) => onChange(e.target.value)}
                onFocus={() => setFocused(true)}
                onBlur={() => setFocused(false)}
                onKeyDown={handleKeyDown}
                placeholder={placeholder}
                aria-label="Message Soodoh Code"
                className="w-full resize-none bg-transparent py-0.5 text-[14.5px] sm:text-[15px] leading-[22px] text-[var(--text-default)] placeholder:text-[var(--text-muted)] caret-[#fa500f] focus:outline-none max-h-40 soodoh-scrollbar"
              />
            </div>
            <div className="mt-1.5 flex items-center justify-between gap-2">
              {settingsButton}
              {rightActionControls}
            </div>
          </div>
        ) : (
          /* Single-Row Soodoh Work Composer */
          <div className="flex min-h-[56px] items-center gap-1 px-3 py-3">
            {settingsButton}

            <div className="min-w-0 flex-1 flex items-center px-1">
              <textarea
                ref={textareaRef}
                rows={1}
                value={value}
                onChange={(e) => onChange(e.target.value)}
                onFocus={() => setFocused(true)}
                onBlur={() => setFocused(false)}
                onKeyDown={handleKeyDown}
                placeholder={placeholder}
                aria-label="Message Soodoh"
                className="w-full resize-none bg-transparent py-1 text-[14px] sm:text-[15px] leading-[22px] text-[var(--text-default)] placeholder:text-[var(--text-muted)] placeholder:truncate caret-[#fa500f] focus:outline-none max-h-40 soodoh-scrollbar"
              />
            </div>

            {rightActionControls}
          </div>
        )}
      </div>
    </form>
  );
}
