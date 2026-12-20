import React, { useCallback, useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import {
  AudioLines,
  Brain,
  Check,
  ChevronDown,
  FileText,
  Globe,
  Mic,
  Paperclip,
  Plus,
  Terminal,
  Calendar,
  X,
  Zap,
} from '../PixelIcons';
import {
  COMPOSER_TOOLS,
  MODEL_OPTIONS,
  ModelId,
  getMatchingSlashCommands,
} from '../../data/workspaceData';
import { pickRandomDictationSnippet } from '../../data/voiceEngine';
import {
  APPLE_SHEET_EASE,
  APPLE_SNAPPY_SPRING,
  CHECK_POP_MOTION,
} from '../../data/motionTokens';
import { SendArrowIcon } from '../SoodohIcons';
import { getTactileButtonClassName } from '../ui/TactileButton';
import {
  DropdownMenu,
  DropdownMenuItem,
  DropdownMenuLabel,
} from '../ui/DropdownMenu';

interface DictationRecognitionAlternative {
  transcript: string;
}

interface DictationRecognitionResult {
  isFinal: boolean;
  [index: number]: DictationRecognitionAlternative;
}

interface DictationRecognitionEvent {
  resultIndex: number;
  results: ArrayLike<DictationRecognitionResult>;
}

interface DictationRecognitionLike {
  continuous: boolean;
  interimResults: boolean;
  lang: string;
  onresult: ((ev: DictationRecognitionEvent) => void) | null;
  onerror: ((ev: { error?: string }) => void) | null;
  onend: (() => void) | null;
  start: () => void;
  stop: () => void;
  abort: () => void;
}

type DictationRecognitionCtor = new () => DictationRecognitionLike;

function getDictationRecognitionCtor(): DictationRecognitionCtor | null {
  if (typeof window === 'undefined') return null;
  const w = window as unknown as {
    SpeechRecognition?: DictationRecognitionCtor;
    webkitSpeechRecognition?: DictationRecognitionCtor;
  };
  return w.SpeechRecognition ?? w.webkitSpeechRecognition ?? null;
}

interface ChatComposerProps {
  value: string;
  onChange: (next: string) => void;
  onSubmit: (prompt: string) => void;
  model: ModelId;
  onModelChange: (model: ModelId) => void;
  enabledTools: string[];
  onToggleTool: (toolId: string) => void;
  onOpenFullVoice?: () => void;
  morphLayoutId?: string;
  placeholder?: string;
  autoFocus?: boolean;
}

interface AttachedFileItem {
  id: string;
  name: string;
  sizeLabel: string;
}

const MAX_ATTACHED_FILES = 5;
const MAX_FILE_BYTES = 25 * 1024 * 1024;

function formatFileSize(bytes: number): string {
  if (!Number.isFinite(bytes) || bytes <= 0) return '0 B';
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${Math.round(bytes / 1024)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

export function ChatComposer({
  value,
  onChange,
  onSubmit,
  model,
  onModelChange,
  enabledTools,
  onToggleTool,
  onOpenFullVoice,
  placeholder = 'Type / for quick access',
  autoFocus = false,
}: ChatComposerProps) {
  const [focused, setFocused] = useState(false);
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [modelMenuOpen, setModelMenuOpen] = useState(false);
  const [dictating, setDictating] = useState(false);
  const [micBars, setMicBars] = useState<[number, number, number, number]>([0.28, 0.45, 0.34, 0.24]);
  const [slashIndex, setSlashIndex] = useState(0);
  const [attachedFiles, setAttachedFiles] = useState<AttachedFileItem[]>([]);
  const [attachError, setAttachError] = useState<string | null>(null);
  const [textareaHeight, setTextareaHeight] = useState<number>(22);

  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const mirrorRef = useRef<HTMLDivElement>(null);
  const settingsRef = useRef<HTMLDivElement>(null);
  const modelRef = useRef<HTMLDivElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Inline dictation engine refs
  const dictatingRef = useRef(false);
  const onChangeRef = useRef(onChange);
  onChangeRef.current = onChange;
  const baseValueRef = useRef('');
  const recognitionRef = useRef<DictationRecognitionLike | null>(null);
  const demoTimerRef = useRef<number | null>(null);
  const barIntervalRef = useRef<number | null>(null);
  const audioCtxRef = useRef<AudioContext | null>(null);
  const analyserRef = useRef<AnalyserNode | null>(null);
  const freqDataRef = useRef<Uint8Array<ArrayBuffer> | null>(null);
  const micStreamRef = useRef<MediaStream | null>(null);
  const lastSnippetRef = useRef<string | undefined>(undefined);
  const hasReceivedRealResultRef = useRef(false);

  const slashMatches = getMatchingSlashCommands(value);
  const showSlashMenu = slashMatches.length > 0;
  const activeModel = MODEL_OPTIONS.find((m) => m.id === model) ?? MODEL_OPTIONS[0];
  const canSend = value.trim().length > 0 || attachedFiles.length > 0;

  const stopDictation = useCallback(() => {
    dictatingRef.current = false;
    setDictating(false);

    if (demoTimerRef.current !== null) {
      window.clearTimeout(demoTimerRef.current);
      demoTimerRef.current = null;
    }
    if (barIntervalRef.current !== null) {
      window.clearInterval(barIntervalRef.current);
      barIntervalRef.current = null;
    }
    if (recognitionRef.current) {
      try {
        recognitionRef.current.onresult = null;
        recognitionRef.current.onerror = null;
        recognitionRef.current.onend = null;
        recognitionRef.current.abort();
      } catch {
        // Ignore speech recognition abort errors
      }
      recognitionRef.current = null;
    }
    if (micStreamRef.current) {
      micStreamRef.current.getTracks().forEach((t) => t.stop());
      micStreamRef.current = null;
    }
    if (audioCtxRef.current) {
      audioCtxRef.current.close().catch(() => {});
      audioCtxRef.current = null;
    }
    analyserRef.current = null;
    freqDataRef.current = null;
    setMicBars([0.28, 0.45, 0.34, 0.24]);
  }, []);

  useEffect(() => {
    return () => {
      stopDictation();
    };
  }, [stopDictation]);

  const startDemoDictationStream = useCallback(() => {
    if (!dictatingRef.current) return;
    if (demoTimerRef.current !== null) {
      window.clearTimeout(demoTimerRef.current);
      demoTimerRef.current = null;
    }
    const text = pickRandomDictationSnippet(lastSnippetRef.current);
    lastSnippetRef.current = text;
    const words = text.split(/\s+/);
    const prefix = baseValueRef.current ? `${baseValueRef.current} ` : '';
    let wordIdx = 0;

    const step = () => {
      if (!dictatingRef.current) return;
      wordIdx += 1;
      onChangeRef.current(prefix + words.slice(0, wordIdx).join(' '));
      textareaRef.current?.focus();
      if (wordIdx < words.length) {
        demoTimerRef.current = window.setTimeout(step, 125 + Math.floor(Math.random() * 65));
      } else {
        demoTimerRef.current = window.setTimeout(() => {
          stopDictation();
        }, 420);
      }
    };

    demoTimerRef.current = window.setTimeout(step, 220);
  }, [stopDictation]);

  const toggleDictation = useCallback(() => {
    if (dictatingRef.current) {
      stopDictation();
      return;
    }

    setSettingsOpen(false);
    setModelMenuOpen(false);
    baseValueRef.current = value.trimEnd();
    hasReceivedRealResultRef.current = false;
    dictatingRef.current = true;
    setDictating(true);
    textareaRef.current?.focus();

    // Animate 4-bar equalizer using real mic analyser when available, or smooth harmonic cadence
    const startTime = performance.now();
    barIntervalRef.current = window.setInterval(() => {
      if (!dictatingRef.current) return;
      const elapsed = (performance.now() - startTime) / 1000;
      const analyser = analyserRef.current;
      const freqData = freqDataRef.current;

      if (analyser && freqData) {
        analyser.getByteFrequencyData(freqData);
        const binSize = Math.max(1, Math.floor(freqData.length / 8));
        const sampleBar = (idx: number) => {
          let sum = 0;
          const start = idx * binSize;
          for (let i = start; i < start + binSize && i < freqData.length; i += 1) {
            sum += freqData[i];
          }
          const avg = sum / binSize / 255;
          const floor = 0.22 + 0.14 * Math.abs(Math.sin(elapsed * 5.2 + idx * 1.1));
          return Math.min(1, Math.max(floor, avg * 1.75));
        };
        setMicBars([sampleBar(0), sampleBar(1), sampleBar(2), sampleBar(3)]);
      } else {
        setMicBars([
          0.32 + 0.56 * Math.abs(Math.sin(elapsed * 6.4 + 0.2)),
          0.38 + 0.58 * Math.abs(Math.sin(elapsed * 7.8 + 1.4)),
          0.35 + 0.55 * Math.abs(Math.sin(elapsed * 6.9 + 2.5)),
          0.28 + 0.52 * Math.abs(Math.sin(elapsed * 8.2 + 3.7)),
        ]);
      }
    }, 65);

    // Optional live mic energy capture (when unavailable/denied, promptly fall back to demo dictation)
    let micCapturePromise: Promise<boolean> = Promise.resolve(false);
    if (typeof navigator !== 'undefined' && navigator.mediaDevices?.getUserMedia) {
      micCapturePromise = navigator.mediaDevices
        .getUserMedia({ audio: true })
        .then((stream) => {
          if (!dictatingRef.current) {
            stream.getTracks().forEach((t) => t.stop());
            return false;
          }
          micStreamRef.current = stream;
          const AudioCtx =
            window.AudioContext ||
            (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
          if (AudioCtx) {
            const ctx = new AudioCtx();
            const analyser = ctx.createAnalyser();
            analyser.fftSize = 64;
            analyser.smoothingTimeConstant = 0.72;
            const source = ctx.createMediaStreamSource(stream);
            source.connect(analyser);
            audioCtxRef.current = ctx;
            analyserRef.current = analyser;
            freqDataRef.current = new Uint8Array(new ArrayBuffer(analyser.frequencyBinCount));
          }
          return true;
        })
        .catch(() => false);
    }

    const Ctor = getDictationRecognitionCtor();
    if (!Ctor) {
      startDemoDictationStream();
      return;
    }

    const micCheck = Promise.race<boolean>([
      micCapturePromise,
      new Promise<boolean>((resolve) => {
        window.setTimeout(() => resolve(false), 450);
      }),
    ]);

    micCheck.then((hasLiveMic) => {
      if (!dictatingRef.current) return;
      if (!hasLiveMic) {
        startDemoDictationStream();
        return;
      }

      try {
        const rec = new Ctor();
        rec.continuous = false;
        rec.interimResults = true;
        rec.lang = 'en-US';
        recognitionRef.current = rec;

        // If no real speech arrives within 3s, stream demo dictation smoothly
        demoTimerRef.current = window.setTimeout(() => {
          if (dictatingRef.current && !hasReceivedRealResultRef.current) {
            try {
              rec.onend = null;
              rec.onerror = null;
              rec.abort();
            } catch {
              // Ignore
            }
            recognitionRef.current = null;
            startDemoDictationStream();
          }
        }, 3000);

        rec.onresult = (event) => {
          if (!dictatingRef.current) return;
          hasReceivedRealResultRef.current = true;
          if (demoTimerRef.current !== null) {
            window.clearTimeout(demoTimerRef.current);
            demoTimerRef.current = null;
          }
          let transcript = '';
          let isFinal = false;
          for (let i = 0; i < event.results.length; i += 1) {
            const res = event.results[i];
            if (res?.[0]?.transcript) {
              transcript += res[0].transcript;
            }
            if (res?.isFinal) isFinal = true;
          }
          const cleaned = transcript.trim();
          if (cleaned) {
            const prefix = baseValueRef.current ? `${baseValueRef.current} ` : '';
            onChangeRef.current(prefix + cleaned);
          }
          if (isFinal) {
            demoTimerRef.current = window.setTimeout(() => stopDictation(), 250);
          }
        };

        rec.onerror = () => {
          if (!dictatingRef.current) return;
          if (!hasReceivedRealResultRef.current) {
            recognitionRef.current = null;
            startDemoDictationStream();
          } else {
            stopDictation();
          }
        };

        rec.onend = () => {
          if (!dictatingRef.current) return;
          if (!hasReceivedRealResultRef.current) {
            recognitionRef.current = null;
            startDemoDictationStream();
          } else {
            stopDictation();
          }
        };

        rec.start();
      } catch {
        startDemoDictationStream();
      }
    });
  }, [value, stopDictation, startDemoDictationStream]);

  useEffect(() => {
    setSlashIndex(0);
  }, [value]);

  useEffect(() => {
    if (autoFocus && textareaRef.current) {
      textareaRef.current.focus();
    }
  }, [autoFocus]);

  // Smoothly measure textarea height via hidden shadow mirror so CSS height transition never snaps or fights input
  useEffect(() => {
    const mirror = mirrorRef.current;
    if (!mirror) return;

    const MIN_H = 22;
    const MAX_H = 154;

    const measure = () => {
      if (!value) {
        setTextareaHeight((prev) => (prev === MIN_H ? prev : MIN_H));
        return;
      }
      const next = Math.min(MAX_H, Math.max(MIN_H, Math.ceil(mirror.scrollHeight)));
      setTextareaHeight((prev) => (prev === next ? prev : next));
    };

    measure();

    if (typeof ResizeObserver === 'undefined') return;
    let lastWidth = mirror.clientWidth;
    const ro = new ResizeObserver(() => {
      if (mirror.clientWidth !== lastWidth && mirror.clientWidth > 0) {
        lastWidth = mirror.clientWidth;
        measure();
      }
    });
    ro.observe(mirror);
    return () => ro.disconnect();
  }, [value]);

  // Close menus on outside click or Escape (only attach listeners while active)
  useEffect(() => {
    if (!settingsOpen && !modelMenuOpen && !dictating) return undefined;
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
        if (dictatingRef.current) {
          stopDictation();
        }
      }
    }
    document.addEventListener('mousedown', onDocClick);
    document.addEventListener('keydown', onKey);
    return () => {
      document.removeEventListener('mousedown', onDocClick);
      document.removeEventListener('keydown', onKey);
    };
  }, [settingsOpen, modelMenuOpen, dictating, stopDictation]);

  const buildFinalPrompt = () => {
    const trimmed = value.trim();
    if (attachedFiles.length === 0) return trimmed;
    const prefix = attachedFiles.map((f) => `[Attached: ${f.name}]`).join(' ');
    return trimmed ? `${prefix}\n${trimmed}` : `${prefix}\nReview the attached files.`;
  };

  const submitPrompt = () => {
    if (!canSend) return;
    stopDictation();
    onSubmit(buildFinalPrompt());
    setAttachedFiles([]);
    setAttachError(null);
  };

  const handleFormSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    submitPrompt();
  };

  const handleFilesSelected = (e: React.ChangeEvent<HTMLInputElement>) => {
    const selected = Array.from(e.target.files ?? []);
    e.target.value = '';
    if (selected.length === 0) return;

    const oversized = selected.find((f) => f.size > MAX_FILE_BYTES);
    if (oversized) {
      setAttachError(`"${oversized.name}" exceeds the 25 MB limit.`);
      return;
    }

    const existingNames = new Set(attachedFiles.map((f) => f.name));
    const uniqueNew = selected.filter((f) => !existingNames.has(f.name));

    if (attachedFiles.length + uniqueNew.length > MAX_ATTACHED_FILES) {
      setAttachError(`You can attach up to ${MAX_ATTACHED_FILES} files per message.`);
      const allowed = uniqueNew.slice(0, Math.max(0, MAX_ATTACHED_FILES - attachedFiles.length));
      if (allowed.length > 0) {
        setAttachedFiles((prev) => [
          ...prev,
          ...allowed.map((f, idx) => ({
            id: `${Date.now()}-${idx}-${f.name}`,
            name: f.name,
            sizeLabel: formatFileSize(f.size),
          })),
        ]);
      }
      setSettingsOpen(false);
      return;
    }

    setAttachError(null);
    setAttachedFiles((prev) => [
      ...prev,
      ...uniqueNew.map((f, idx) => ({
        id: `${Date.now()}-${idx}-${f.name}`,
        name: f.name,
        sizeLabel: formatFileSize(f.size),
      })),
    ]);
    setSettingsOpen(false);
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
      submitPrompt();
    }
  };

  const getToolIcon = (id: string) => {
    switch (id) {
      case 'web':
        return <Globe className="size-4 shrink-0 text-current" />;
      case 'canvas':
        return <FileText className="size-4 shrink-0 text-current" />;
      case 'code_exec':
        return <Terminal className="size-4 shrink-0 text-current" />;
      case 'calendar':
        return <Calendar className="size-4 shrink-0 text-current" />;
      default:
        return <Terminal className="size-4 shrink-0 text-current" />;
    }
  };

  const getModelIcon = (id: ModelId) => {
    switch (id) {
      case 'fast':
        return <Zap className="size-4 shrink-0 text-current" />;
      case 'balanced':
        return <Terminal className="size-4 shrink-0 text-current" />;
      case 'reasoning':
        return <Brain className="size-4 shrink-0 text-current" />;
      case 'research':
        return <Globe className="size-4 shrink-0 text-current" />;
    }
  };

  const settingsButton = (
    <div className="relative shrink-0" ref={settingsRef} onClick={(e) => e.stopPropagation()}>
      <button
        type="button"
        aria-label="Attach files and tools"
        aria-haspopup="menu"
        aria-expanded={settingsOpen}
        data-popup-trigger=""
        data-state={settingsOpen ? 'open' : 'closed'}
        onClick={() => {
          setModelMenuOpen(false);
          setSettingsOpen((v) => !v);
        }}
        className={getTactileButtonClassName({
          variant: 'ghost',
          size: 'icon',
          className: 'size-9 md:size-8 rounded-[8px]',
        })}
      >
        <Plus
          className={`size-[18px] transition-transform duration-150 ease-[cubic-bezier(0.32,0.72,0,1)] ${
            settingsOpen ? 'rotate-45' : 'rotate-0'
          }`}
        />
      </button>

      <input
        ref={fileInputRef}
        type="file"
        multiple
        className="hidden"
        onChange={handleFilesSelected}
      />

      <AnimatePresence>
        {settingsOpen && (
          <DropdownMenu
            key="composer-settings-menu"
            aria-label="Attach files and tools"
            transformOrigin="bottom left"
            className="absolute left-0 bottom-[calc(100%+10px)] z-50 w-[min(248px,calc(100vw-2rem))] max-h-[min(56dvh,320px)] overflow-y-auto soodoh-scrollbar"
          >
            <DropdownMenuItem
              icon={<Paperclip className="size-4" />}
              label="Attach files"
              onClick={() => fileInputRef.current?.click()}
              trailing={
                attachedFiles.length > 0 ? (
                  <span className="text-[11px] font-normal text-[var(--text-muted)]">
                    {`${attachedFiles.length}/${MAX_ATTACHED_FILES}`}
                  </span>
                ) : null
              }
            />

            <div className="soodoh-menu-separator flex shrink-0 flex-col gap-0.5">
              <DropdownMenuLabel>Tools</DropdownMenuLabel>
              {COMPOSER_TOOLS.map((tool) => {
                const active = enabledTools.includes(tool.id);
                return (
                  <DropdownMenuItem
                    key={tool.id}
                    role="menuitemcheckbox"
                    aria-checked={active}
                    title={tool.description}
                    onClick={() => onToggleTool(tool.id)}
                    icon={getToolIcon(tool.id)}
                    label={tool.label}
                    trailing={
                      <span className="flex size-4 items-center justify-center">
                        {active && (
                          <motion.span {...CHECK_POP_MOTION} className="inline-flex shrink-0">
                            <Check className="size-3.5 text-[#fa500f]" />
                          </motion.span>
                        )}
                      </span>
                    }
                  />
                );
              })}
            </div>
          </DropdownMenu>
        )}
      </AnimatePresence>
    </div>
  );

  const modelSelectorControl = (
    <div className="relative min-w-0" ref={modelRef} onClick={(e) => e.stopPropagation()}>
      <button
        type="button"
        aria-label="Choose model"
        aria-haspopup="menu"
        aria-expanded={modelMenuOpen}
        data-popup-trigger=""
        data-state={modelMenuOpen ? 'open' : 'closed'}
        onClick={() => {
          setSettingsOpen(false);
          setModelMenuOpen((v) => !v);
        }}
        className={getTactileButtonClassName({
          variant: 'ghost',
          size: 'sm',
          className: 'h-9 md:h-8 max-w-full rounded-[8px] ps-1.5 pe-1 text-sm text-[var(--text-subtle)]',
        })}
      >
        <span className="inline-flex shrink-0">{getModelIcon(model)}</span>
        <span className="truncate">{activeModel.label}</span>
        <ChevronDown
          className={`size-3.5 shrink-0 text-[var(--text-muted)] transition-transform duration-150 ease-[cubic-bezier(0.32,0.72,0,1)] ${
            modelMenuOpen ? 'rotate-180' : ''
          }`}
        />
      </button>

      <AnimatePresence>
        {modelMenuOpen && (
          <DropdownMenu
            key="composer-model-menu"
            aria-label="Choose model"
            transformOrigin="bottom left"
            className="absolute left-0 bottom-[calc(100%+10px)] z-50 w-[min(244px,calc(100vw-88px))] sm:w-[256px] max-h-[min(48dvh,260px)] overflow-y-auto soodoh-scrollbar"
          >
            {MODEL_OPTIONS.map((opt) => {
              const selected = opt.id === model;
              return (
                <DropdownMenuItem
                  key={opt.id}
                  role="menuitemradio"
                  aria-checked={selected}
                  active={selected}
                  title={opt.description}
                  onClick={() => {
                    onModelChange(opt.id);
                    setModelMenuOpen(false);
                  }}
                  icon={getModelIcon(opt.id)}
                  label={opt.label}
                  trailing={
                    <span className="flex shrink-0 items-center gap-1.5">
                      <span className="text-[11px] font-normal text-[var(--text-muted)]">
                        {opt.speedLabel}
                      </span>
                      <span className="flex size-3.5 items-center justify-center">
                        {selected && (
                          <motion.span {...CHECK_POP_MOTION} className="inline-flex">
                            <Check className="size-3.5 text-[#fa500f]" />
                          </motion.span>
                        )}
                      </span>
                    </span>
                  }
                />
              );
            })}
          </DropdownMenu>
        )}
      </AnimatePresence>
    </div>
  );

  const rightActionControls = (
    <div
      className="flex shrink-0 items-center gap-1.5"
      onClick={(e) => e.stopPropagation()}
    >
      {/* Inline Mic Dictation Button — calm Apple-grade GPU scaleY waveform, zero ping ring */}
      <button
        type="button"
        aria-label={dictating ? 'Stop voice dictation' : 'Dictate message'}
        aria-pressed={dictating}
        onClick={toggleDictation}
        title={dictating ? 'Stop dictation' : 'Dictate message'}
        className={getTactileButtonClassName({
          variant: dictating ? 'accent' : 'ghost',
          size: 'icon',
          className: 'relative size-9 md:size-8 rounded-[8px]',
        })}
      >
        <AnimatePresence initial={false} mode="popLayout">
          {dictating ? (
            <motion.span
              key="mic-active-bars"
              initial={{ opacity: 0, scale: 0.72 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.72 }}
              transition={APPLE_SNAPPY_SPRING}
              aria-hidden="true"
              className="flex h-4 items-center justify-center gap-[2.5px]"
            >
              {micBars.map((level, idx) => (
                <span
                  key={idx}
                  className="h-[14px] w-[2px] origin-center rounded-full bg-white will-change-transform transition-transform duration-100 ease-out"
                  style={{ transform: `scaleY(${(0.28 + level * 0.72).toFixed(3)})` }}
                />
              ))}
            </motion.span>
          ) : (
            <motion.span
              key="mic-idle-icon"
              initial={{ opacity: 0, scale: 0.78 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.78 }}
              transition={APPLE_SNAPPY_SPRING}
              className="flex items-center justify-center"
            >
              <Mic className="size-[18px] md:size-[17px]" />
            </motion.span>
          )}
        </AnimatePresence>
      </button>

      {/* Primary Right Action Slot: fluid Apple spring crossfade between Full Voice & Send */}
      <div className="relative size-9 md:size-8 shrink-0">
        <AnimatePresence initial={false} mode="popLayout">
          {canSend ? (
            <motion.div
              key="composer-send-btn"
              initial={{ opacity: 0, scale: 0.72 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.72 }}
              transition={APPLE_SNAPPY_SPRING}
              className="absolute inset-0 flex items-center justify-center"
            >
              <button
                type="submit"
                aria-label="Send message"
                title="Send message"
                className={getTactileButtonClassName({
                  variant: 'accent',
                  size: 'icon',
                  className: 'size-9 md:size-8 rounded-[8px]',
                })}
              >
                <SendArrowIcon className="size-[18px]" />
              </button>
            </motion.div>
          ) : (
            <motion.div
              key="composer-voice-btn"
              initial={{ opacity: 0, scale: 0.72 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.72 }}
              transition={APPLE_SNAPPY_SPRING}
              className="absolute inset-0 flex items-center justify-center"
            >
              <button
                type="button"
                aria-label="Open Full Voice Mode"
                title="Full Voice Mode"
                onClick={() => {
                  stopDictation();
                  onOpenFullVoice?.();
                }}
                className={getTactileButtonClassName({
                  variant: 'accent',
                  size: 'icon',
                  className: 'size-9 md:size-8 rounded-[8px]',
                })}
              >
                <AudioLines className="size-[19px] md:size-[18px]" />
              </button>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );

  return (
    <form onSubmit={handleFormSubmit} className="relative w-full max-w-full min-w-0">
      {/* Slash Command Palette Popover */}
      <AnimatePresence>
      {showSlashMenu && (
        <DropdownMenu
          key="composer-slash-menu"
          role="listbox"
          aria-label="Quick access commands"
          transformOrigin="bottom center"
          className="absolute bottom-full left-0 right-0 z-40 mb-2 max-h-[min(44dvh,260px)] overflow-y-auto soodoh-scrollbar"
        >
          <DropdownMenuLabel>Quick access</DropdownMenuLabel>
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
              className={`flex w-full shrink-0 items-center justify-between gap-3 rounded-[8px] px-3 py-2 text-left transition-colors duration-75 cursor-pointer ${
                idx === slashIndex
                  ? 'bg-[var(--menu-item-hover)] text-[var(--text-default)]'
                  : 'hover:bg-[var(--menu-item-hover)]'
              }`}
            >
              <div className="min-w-0">
                <div className="flex items-center gap-2">
                  <span className="font-mono text-xs font-medium text-[#fa500f]">
                    {cmd.command}
                  </span>
                  <span className="truncate text-sm font-medium text-[var(--text-default)]">
                    {cmd.label}
                  </span>
                </div>
                <p className="truncate text-xs text-[var(--text-muted)]">
                  {cmd.description}
                </p>
              </div>
              <span className="text-[11px] text-[var(--text-hint)] shrink-0">Enter</span>
            </button>
          ))}
        </DropdownMenu>
      )}
      </AnimatePresence>

      {/* Main Unified Two-Row Composer Card — silky height transition, subtle listening tint, zero jarring banners */}
      <div
        data-chat-input-bar="true"
        data-dictating={dictating ? 'true' : undefined}
        onClick={() => textareaRef.current?.focus()}
        className={`relative flex flex-col bg-[var(--bg-card)] rounded-[24px] md:rounded-2xl border transition-[border-color] duration-150 ease-[cubic-bezier(0.22,1,0.36,1)] cursor-text ${
          dictating
            ? 'border-[#fa500f]/45 soodoh-composer-shadow-listening'
            : focused
              ? 'border-[var(--border-darker)] soodoh-composer-shadow-focus'
              : 'border-[var(--border-default)] soodoh-composer-shadow'
        }`}
      >
        {/* Subtle accessible live status without popping any visible banner */}
        <span role="status" aria-live="polite" className="sr-only">
          {dictating ? 'Listening for voice dictation' : ''}
        </span>

        {/* Attachment error feedback */}
        <AnimatePresence initial={false}>
        {attachError && (
          <motion.div
            key="attach-error"
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            transition={{ duration: 0.12, ease: APPLE_SHEET_EASE }}
            className="overflow-hidden"
          >
            <div
              role="alert"
              onClick={(e) => e.stopPropagation()}
              className="mx-3 mt-2.5 flex items-center justify-between gap-2 rounded-lg bg-[#dc2626]/10 px-2.5 py-1.5 text-xs text-[#dc2626] dark:text-[#f87171]"
            >
              <span className="truncate">{attachError}</span>
              <button
                type="button"
                aria-label="Dismiss attachment error"
                onClick={() => setAttachError(null)}
                className="shrink-0 opacity-75 hover:opacity-100 cursor-pointer"
              >
                <X className="size-3.5" />
              </button>
            </div>
          </motion.div>
        )}
        </AnimatePresence>

        {/* Active attachment & enabled tool chips row (no dictation pill jump!) */}
        <AnimatePresence initial={false}>
        {(attachedFiles.length > 0 || enabledTools.length > 0) && (
          <motion.div
            key="composer-context-chips"
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            transition={{ duration: 0.12, ease: APPLE_SHEET_EASE }}
            className="overflow-hidden"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex flex-wrap items-center gap-1.5 px-4 pt-3 pb-0 text-xs text-[var(--text-subtle)]">
              {attachedFiles.map((file) => (
                <span
                  key={file.id}
                  className="animate-soodoh-fade inline-flex max-w-full items-center gap-1.5 rounded-full md:rounded-md bg-[var(--state-soft)] px-2.5 py-0.5 text-[var(--text-default)]"
                >
                  <Paperclip className="size-3 shrink-0 text-[var(--text-muted)]" />
                  <span className="max-w-[140px] sm:max-w-[180px] truncate">{file.name}</span>
                  <span className="shrink-0 text-[10.5px] text-[var(--text-muted)]">
                    {file.sizeLabel}
                  </span>
                  <button
                    type="button"
                    onClick={() => {
                      setAttachedFiles((prev) => prev.filter((item) => item.id !== file.id));
                      setAttachError(null);
                    }}
                    aria-label={`Remove ${file.name}`}
                    className="shrink-0 text-[var(--text-muted)] hover:text-[var(--text-default)] cursor-pointer"
                  >
                    <X className="size-3" />
                  </button>
                </span>
              ))}
              {enabledTools.map((toolId) => {
                const t = COMPOSER_TOOLS.find((x) => x.id === toolId);
                if (!t) return null;
                return (
                  <button
                    key={toolId}
                    type="button"
                    onClick={() => onToggleTool(toolId)}
                    aria-label={`Disable ${t.label}`}
                    className="animate-soodoh-fade inline-flex items-center gap-1.5 rounded-full md:rounded-md bg-[var(--state-soft)] px-2.5 py-0.5 text-[var(--text-default)] hover:bg-[var(--state-soft-hover)] cursor-pointer"
                  >
                    {getToolIcon(toolId)}
                    <span>{t.label}</span>
                    <X className="size-3 text-[var(--text-muted)]" />
                  </button>
                );
              })}
            </div>
          </motion.div>
        )}
        </AnimatePresence>

        {/* Row 1: Full-width upper textarea — mirror-measured height transitions silky-smooth up and down */}
        <div className="relative w-full min-w-0 px-4 pt-3.5 pb-2 md:px-4 md:pt-3.5 md:pb-2">
          {/* Hidden exact-metrics mirror for zero-jank smooth height transitions */}
          <div
            ref={mirrorRef}
            aria-hidden="true"
            className="pointer-events-none invisible absolute inset-x-4 top-3.5 whitespace-pre-wrap break-words pr-1.5 text-[15px] leading-[22px] max-h-[154px] overflow-hidden"
          >
            {value ? `${value}\u200b` : ' '}
          </div>
          <div
            data-composer-textarea-wrap="true"
            style={{ height: `${textareaHeight}px` }}
            className="w-full min-w-0 overflow-hidden transition-[height] duration-[150ms] ease-[cubic-bezier(0.22,1,0.36,1)] motion-reduce:transition-none"
          >
            <textarea
              ref={textareaRef}
              rows={1}
              value={value}
              onChange={(e) => {
                if (dictatingRef.current) {
                  stopDictation();
                }
                onChange(e.target.value);
              }}
              onFocus={() => setFocused(true)}
              onBlur={() => setFocused(false)}
              onKeyDown={handleKeyDown}
              placeholder={dictating && !value ? 'Listening…' : placeholder}
              aria-label="Message soodoh"
              className={`block h-full w-full resize-none bg-transparent py-0 pr-1.5 text-[15px] leading-[22px] text-[var(--text-default)] caret-[#fa500f] focus:outline-none max-h-[154px] overflow-y-auto break-words soodoh-scrollbar transition-[color] duration-150 ${
                dictating && !value
                  ? 'placeholder:text-[#fa500f]/75'
                  : 'placeholder:text-[var(--text-muted)]'
              }`}
            />
          </div>
        </div>

        {/* Row 2: Fixed bottom toolbar — left (+ & model selector) + right (voice & send) */}
        <div className="flex items-center justify-between gap-2 px-3 pb-2.5 pt-1 md:px-3 md:pb-2.5 md:pt-1">
          <div className="flex min-w-0 flex-1 items-center gap-1.5">
            {settingsButton}
            {modelSelectorControl}
          </div>
          {rightActionControls}
        </div>
      </div>
    </form>
  );
}
