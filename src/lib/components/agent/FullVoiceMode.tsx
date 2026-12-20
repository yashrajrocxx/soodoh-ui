import React, { useCallback, useEffect, useRef, useState } from 'react';
import { motion } from 'motion/react';
import {
  Mic,
  MicOff,
  Volume2,
  VolumeX,
  X,
} from '../PixelIcons';
import {
  DEFAULT_VOICE_TUNER,
  VoiceStagePhase,
  VoiceTranscriptTurn,
  VoiceTunerConfig,
  buildVoiceReply,
  detectVoiceActivity,
  mapCharIndexToWordIndex,
  pickRandomDemoExchange,
  tokenizeWords,
} from '../../data/voiceEngine';
import { APPLE_SPRING } from '../../data/motionTokens';
import { VoiceBlobCanvas } from './VoiceBlobCanvas';
import { TactileButton } from '../ui/TactileButton';

interface SpeechRecognitionAlternativeLike {
  transcript: string;
}

interface SpeechRecognitionResultLike {
  isFinal: boolean;
  [index: number]: SpeechRecognitionAlternativeLike;
}

interface SpeechRecognitionEventLike {
  resultIndex: number;
  results: ArrayLike<SpeechRecognitionResultLike>;
}

interface SpeechRecognitionLike {
  continuous: boolean;
  interimResults: boolean;
  lang: string;
  onresult: ((ev: SpeechRecognitionEventLike) => void) | null;
  onerror: ((ev: { error?: string }) => void) | null;
  onend: (() => void) | null;
  start: () => void;
  stop: () => void;
  abort: () => void;
}

type SpeechRecognitionCtor = new () => SpeechRecognitionLike;

function getSpeechRecognitionCtor(): SpeechRecognitionCtor | null {
  if (typeof window === 'undefined') return null;
  const w = window as unknown as {
    SpeechRecognition?: SpeechRecognitionCtor;
    webkitSpeechRecognition?: SpeechRecognitionCtor;
  };
  return w.SpeechRecognition ?? w.webkitSpeechRecognition ?? null;
}

function nowStamp(): string {
  return new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
}

interface FullVoiceModeProps {
  onExit: () => void;
  onCommitExchange?: (prompt: string, reply: string) => void;
  morphLayoutId?: string;
}

export function FullVoiceMode({
  onExit,
  onCommitExchange,
  morphLayoutId,
}: FullVoiceModeProps) {
  const [phase, setPhase] = useState<VoiceStagePhase>('listening');
  const [micMuted, setMicMuted] = useState(false);
  const [speakerMuted, setSpeakerMuted] = useState(false);
  const [tuner] = useState<VoiceTunerConfig>(DEFAULT_VOICE_TUNER);
  const [turns, setTurns] = useState<VoiceTranscriptTurn[]>([]);
  const [voiceActive, setVoiceActive] = useState(false);

  // Live audio level ref (0..1) read by VoiceBlobCanvas spring physics without React re-renders
  const levelRef = useRef(0.08);
  const transcriptRef = useRef<HTMLDivElement>(null);
  const lastDemoPromptRef = useRef<string | undefined>(undefined);

  // Timers & audio engine refs
  const timersRef = useRef<number[]>([]);
  const wordTimerRef = useRef<number | null>(null);
  const speechSilenceTimerRef = useRef<number | null>(null);
  const recognitionRef = useRef<SpeechRecognitionLike | null>(null);
  const mediaStreamRef = useRef<MediaStream | null>(null);
  const audioCtxRef = useRef<AudioContext | null>(null);
  const analyserRef = useRef<AnalyserNode | null>(null);
  const timeDomainRef = useRef<Uint8Array<ArrayBuffer> | null>(null);
  const mountedRef = useRef(true);
  const phaseRef = useRef<VoiceStagePhase>(phase);
  const speakerMutedRef = useRef(speakerMuted);
  const micMutedRef = useRef(micMuted);
  const tunerConfigRef = useRef(tuner);
  const activeRunIdRef = useRef(0);
  const noiseFloorRef = useRef(0.022);
  const bargeInFramesRef = useRef(0);
  const activeUserTurnIdRef = useRef<string | null>(null);
  const latestUserDraftRef = useRef<string>('');
  const voiceActiveRef = useRef(false);

  phaseRef.current = phase;
  speakerMutedRef.current = speakerMuted;
  micMutedRef.current = micMuted;
  tunerConfigRef.current = tuner;

  const clearPlaybackWork = useCallback(() => {
    activeRunIdRef.current += 1;
    timersRef.current.forEach((id) => window.clearTimeout(id));
    timersRef.current = [];
    if (wordTimerRef.current !== null) {
      window.clearInterval(wordTimerRef.current);
      wordTimerRef.current = null;
    }
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      try {
        window.speechSynthesis.cancel();
      } catch {
        // Ignore TTS cancel errors
      }
    }
  }, []);

  const stopRecognition = useCallback(() => {
    if (speechSilenceTimerRef.current !== null) {
      window.clearTimeout(speechSilenceTimerRef.current);
      speechSilenceTimerRef.current = null;
    }
    if (recognitionRef.current) {
      try {
        recognitionRef.current.onresult = null;
        recognitionRef.current.onerror = null;
        recognitionRef.current.onend = null;
        recognitionRef.current.abort();
      } catch {
        // Ignore recognition abort errors
      }
      recognitionRef.current = null;
    }
  }, []);

  // Interrupt active AI playback immediately (native barge-in) while keeping already-spoken words
  const interruptAssistant = useCallback(() => {
    if (phaseRef.current !== 'speaking' && phaseRef.current !== 'thinking') return;
    clearPlaybackWork();
    setTurns((prev) =>
      prev.map((t) => {
        if (t.role !== 'assistant' || t.isFinal) return t;
        const spokenCount = Math.max(1, Math.min(t.tokens.length, t.activeWordIndex + 1));
        const keptTokens = t.tokens.slice(0, spokenCount);
        return {
          ...t,
          tokens: keptTokens,
          text: keptTokens.map((tok) => tok.word).join(' '),
          activeWordIndex: keptTokens.length - 1,
          isFinal: true,
        };
      })
    );
    setPhase('listening');
  }, [clearPlaybackWork]);

  // Smoothly auto-scroll transcript upward as conversation grows
  useEffect(() => {
    const el = transcriptRef.current;
    if (!el) return;
    el.scrollTo({ top: el.scrollHeight, behavior: 'smooth' });
  }, [turns]);

  // Instant zero-lag exit on Cut or Escape (shared-element layoutId morph handles the spring transition)
  const handleExitNow = useCallback(() => {
    clearPlaybackWork();
    stopRecognition();
    onExit();
  }, [clearPlaybackWork, stopRecognition, onExit]);

  useEffect(() => {
    function onKeyDown(e: KeyboardEvent) {
      if (e.key === 'Escape') {
        e.stopPropagation();
        handleExitNow();
      }
    }
    window.addEventListener('keydown', onKeyDown);
    return () => {
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [handleExitNow]);

  // Speak an assistant reply aloud via SpeechSynthesis with smooth word-by-word cadence
  const speakAssistantReply = useCallback(
    (promptText: string, replyText: string, runId: number) => {
      if (!mountedRef.current || activeRunIdRef.current !== runId) return;

      const tokens = tokenizeWords(replyText);
      const replyId = `voice-ai-${Date.now()}`;

      setPhase('speaking');
      setTurns((prev) => [
        ...prev,
        {
          id: replyId,
          role: 'assistant',
          text: replyText,
          tokens,
          activeWordIndex: 0,
          isFinal: false,
          timestamp: nowStamp(),
        },
      ]);

      let boundaryDriven = false;
      let currentWordIdx = 0;

      const finishSpeaking = () => {
        if (!mountedRef.current || activeRunIdRef.current !== runId) return;
        if (wordTimerRef.current !== null) {
          window.clearInterval(wordTimerRef.current);
          wordTimerRef.current = null;
        }
        setTurns((prev) =>
          prev.map((t) =>
            t.id === replyId
              ? { ...t, activeWordIndex: Math.max(0, t.tokens.length - 1), isFinal: true }
              : t
          )
        );
        onCommitExchange?.(promptText, replyText);
        const backToListen = window.setTimeout(() => {
          if (!mountedRef.current || activeRunIdRef.current !== runId) return;
          setPhase(micMutedRef.current ? 'idle' : 'listening');
        }, 320);
        timersRef.current.push(backToListen);
      };

      const rate = tunerConfigRef.current.speechRate;
      const msPerWord = Math.max(130, Math.round(245 / rate));

      wordTimerRef.current = window.setInterval(() => {
        if (!mountedRef.current || activeRunIdRef.current !== runId) return;
        if (boundaryDriven) return;

        currentWordIdx += 1;
        if (currentWordIdx >= tokens.length) {
          finishSpeaking();
          return;
        }
        setTurns((prev) =>
          prev.map((t) =>
            t.id === replyId ? { ...t, activeWordIndex: currentWordIdx } : t
          )
        );
      }, msPerWord);

      if (
        !speakerMutedRef.current &&
        typeof window !== 'undefined' &&
        'speechSynthesis' in window
      ) {
        try {
          window.speechSynthesis.cancel();
          const utter = new SpeechSynthesisUtterance(replyText);
          utter.rate = rate;
          utter.pitch = 1.0;

          const voices = window.speechSynthesis.getVoices();
          const preferred =
            voices.find((v) => /en[-_](US|GB)/i.test(v.lang) && /natural|google|samantha|aria/i.test(v.name)) ??
            voices.find((v) => /^en/i.test(v.lang));
          if (preferred) utter.voice = preferred;

          utter.onboundary = (ev) => {
            if (!mountedRef.current || activeRunIdRef.current !== runId) return;
            if (typeof ev.charIndex === 'number') {
              boundaryDriven = true;
              const mapped = mapCharIndexToWordIndex(tokens, ev.charIndex);
              if (mapped >= 0) {
                currentWordIdx = mapped;
                setTurns((prev) =>
                  prev.map((t) => (t.id === replyId ? { ...t, activeWordIndex: mapped } : t))
                );
              }
            }
          };

          utter.onend = () => {
            if (boundaryDriven) finishSpeaking();
          };
          utter.onerror = () => {
            boundaryDriven = false;
          };

          window.speechSynthesis.speak(utter);
        } catch {
          // Cadence fallback remains active seamlessly
        }
      }
    },
    [onCommitExchange]
  );

  // Trigger assistant response after user finishes speaking
  const submitSpokenUserPrompt = useCallback(
    (finalPrompt: string, userTurnId: string) => {
      const cleaned = finalPrompt.trim();
      if (!cleaned) return;
      clearPlaybackWork();
      const runId = activeRunIdRef.current;

      setTurns((prev) =>
        prev.map((t) =>
          t.id === userTurnId
            ? { ...t, text: cleaned, tokens: tokenizeWords(cleaned), isFinal: true }
            : t
        )
      );
      activeUserTurnIdRef.current = null;
      latestUserDraftRef.current = '';

      setPhase('thinking');
      const reply = buildVoiceReply(cleaned);
      const thinkDelay = window.setTimeout(() => {
        speakAssistantReply(cleaned, reply, runId);
      }, 380);
      timersRef.current.push(thinkDelay);
    },
    [clearPlaybackWork, speakAssistantReply]
  );

  // Demo exchange (instantly previews natural user speech -> thinking swirl -> spoken response)
  const runDemoExchange = useCallback(() => {
    clearPlaybackWork();
    const runId = activeRunIdRef.current;
    const exchange = pickRandomDemoExchange(lastDemoPromptRef.current);
    lastDemoPromptRef.current = exchange.prompt;

    const userWords = exchange.prompt.split(/\s+/);
    const userTurnId = `voice-u-${Date.now()}`;

    setPhase('listening');
    setVoiceActive(true);
    voiceActiveRef.current = true;
    setTurns((prev) => [
      ...prev,
      {
        id: userTurnId,
        role: 'user',
        text: userWords[0] ?? '',
        tokens: tokenizeWords(userWords[0] ?? ''),
        activeWordIndex: 0,
        isFinal: false,
        timestamp: nowStamp(),
      },
    ]);

    userWords.forEach((_, idx) => {
      if (idx === 0) return;
      const tid = window.setTimeout(() => {
        if (!mountedRef.current || activeRunIdRef.current !== runId) return;
        const partial = userWords.slice(0, idx + 1).join(' ');
        setTurns((prev) =>
          prev.map((t) =>
            t.id === userTurnId
              ? { ...t, text: partial, tokens: tokenizeWords(partial) }
              : t
          )
        );
      }, idx * 72);
      timersRef.current.push(tid);
    });

    const thinkTid = window.setTimeout(() => {
      if (!mountedRef.current || activeRunIdRef.current !== runId) return;
      setVoiceActive(false);
      voiceActiveRef.current = false;
      setTurns((prev) =>
        prev.map((t) => (t.id === userTurnId ? { ...t, isFinal: true } : t))
      );
      setPhase('thinking');

      const speakTid = window.setTimeout(() => {
        speakAssistantReply(exchange.prompt, exchange.reply, runId);
      }, 420);
      timersRef.current.push(speakTid);
    }, userWords.length * 72 + 180);
    timersRef.current.push(thinkTid);
  }, [clearPlaybackWork, speakAssistantReply]);

  // Continuous live Web Audio microphone capture (always-on whenever !micMuted, even during speaking for barge-in!)
  useEffect(() => {
    let cancelled = false;

    async function setupMic() {
      if (typeof navigator === 'undefined' || !navigator.mediaDevices?.getUserMedia) {
        return;
      }
      try {
        const stream = await navigator.mediaDevices.getUserMedia({
          audio: {
            echoCancellation: true,
            noiseSuppression: true,
            autoGainControl: true,
          },
        });
        if (cancelled) {
          stream.getTracks().forEach((t) => t.stop());
          return;
        }
        mediaStreamRef.current = stream;
        const AudioCtx =
          window.AudioContext ||
          (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
        if (AudioCtx) {
          const ctx = new AudioCtx();
          const analyser = ctx.createAnalyser();
          analyser.fftSize = 256;
          analyser.smoothingTimeConstant = 0.72;
          const source = ctx.createMediaStreamSource(stream);
          source.connect(analyser);
          audioCtxRef.current = ctx;
          analyserRef.current = analyser;
          timeDomainRef.current = new Uint8Array(new ArrayBuffer(analyser.fftSize));
        }
      } catch {
        // Mic permission denied or unavailable; orb still works cleanly with Demo & simulated signal
      }
    }

    setupMic();

    return () => {
      cancelled = true;
      mediaStreamRef.current?.getTracks().forEach((t) => t.stop());
      mediaStreamRef.current = null;
      audioCtxRef.current?.close().catch(() => {});
      audioCtxRef.current = null;
      analyserRef.current = null;
      timeDomainRef.current = null;
    };
  }, []);

  // Continuous acoustic VAD + barge-in detector (25Hz lightweight poll; zero idle React re-renders)
  useEffect(() => {
    const intervalId = window.setInterval(() => {
      const now = performance.now();
      const curPhase = phaseRef.current;
      const cfg = tunerConfigRef.current;
      const muted = micMutedRef.current;
      let nextLevel = 0.04;

      if (!muted && !cfg.simulatedMic && analyserRef.current && timeDomainRef.current) {
        analyserRef.current.getByteTimeDomainData(timeDomainRef.current);
        let sumSq = 0;
        const buf = timeDomainRef.current;
        for (let i = 0; i < buf.length; i += 1) {
          const norm = (buf[i] - 128) / 128;
          sumSq += norm * norm;
        }
        const rms = Math.sqrt(sumSq / buf.length);
        const vad = detectVoiceActivity(rms, noiseFloorRef.current, curPhase, cfg.sensitivity);
        noiseFloorRef.current = vad.nextNoiseFloor;

        // Real-time barge-in: if user speaks over assistant for ~160ms, interrupt immediately!
        if (vad.shouldBargeIn) {
          bargeInFramesRef.current += 1;
          if (bargeInFramesRef.current >= 4) {
            bargeInFramesRef.current = 0;
            interruptAssistant();
          }
        } else {
          bargeInFramesRef.current = 0;
        }

        if (vad.voiceDetected !== voiceActiveRef.current && curPhase !== 'speaking') {
          voiceActiveRef.current = vad.voiceDetected;
          setVoiceActive(vad.voiceDetected);
        }

        if (curPhase === 'speaking') {
          const t = now / 1000;
          const speechCadence =
            0.3 +
            0.24 * Math.abs(Math.sin(t * 6.2 * cfg.pulseSpeed)) +
            0.16 * Math.abs(Math.sin(t * 10.8 + 0.6));
          nextLevel = Math.max(speechCadence, Math.min(1, rms * 4.5));
        } else {
          nextLevel = Math.min(1, rms * 5.2);
        }
      } else if (curPhase === 'speaking') {
        const t = now / 1000;
        nextLevel =
          0.32 +
          0.25 * Math.abs(Math.sin(t * 6.4 * cfg.pulseSpeed)) +
          0.16 * Math.abs(Math.sin(t * 11.1 + 0.7));
      } else if (curPhase === 'thinking') {
        const t = now / 1000;
        nextLevel = 0.2 + 0.1 * (0.5 + 0.5 * Math.sin(t * 4.4));
      } else if (!muted && cfg.simulatedMic) {
        const t = now / 1000;
        nextLevel = 0.18 + 0.34 * Math.abs(Math.sin(t * 4.5 * cfg.pulseSpeed));
      } else if (!muted && voiceActiveRef.current) {
        const t = now / 1000;
        nextLevel = 0.24 + 0.28 * Math.abs(Math.sin(t * 7.2));
      } else {
        nextLevel = 0.04;
      }

      levelRef.current = nextLevel;
    }, 40);

    return () => window.clearInterval(intervalId);
  }, [interruptAssistant]);

  // Always-on continuous SpeechRecognition (supports hands-free start AND interrupting assistant mid-speech)
  useEffect(() => {
    mountedRef.current = true;
    const Ctor = getSpeechRecognitionCtor();

    if (!Ctor || micMuted || tuner.simulatedMic) {
      stopRecognition();
      return () => {
        mountedRef.current = false;
      };
    }

    let stoppedByEffect = false;
    let restartTimer: number | null = null;

    const launchRecognition = () => {
      if (stoppedByEffect || !mountedRef.current || micMutedRef.current) return;
      stopRecognition();

      try {
        const rec = new Ctor();
        rec.continuous = true;
        rec.interimResults = true;
        rec.lang = 'en-US';
        recognitionRef.current = rec;

        rec.onresult = (event) => {
          if (stoppedByEffect || !mountedRef.current || micMutedRef.current) return;

          let combined = '';
          let hasFinal = false;
          for (let i = event.resultIndex; i < event.results.length; i += 1) {
            const res = event.results[i];
            if (res?.[0]?.transcript) {
              combined += res[0].transcript;
            }
            if (res?.isFinal) hasFinal = true;
          }

          const cleaned = combined.trim();
          if (!cleaned) return;

          // Speech detected while AI was speaking or thinking -> instant barge-in!
          if (phaseRef.current === 'speaking' || phaseRef.current === 'thinking') {
            interruptAssistant();
          }

          if (!voiceActiveRef.current) {
            voiceActiveRef.current = true;
            setVoiceActive(true);
          }

          if (!activeUserTurnIdRef.current) {
            activeUserTurnIdRef.current = `voice-live-${Date.now()}`;
          }
          const turnId = activeUserTurnIdRef.current;
          latestUserDraftRef.current = cleaned;

          setTurns((prev) => {
            const exists = prev.some((t) => t.id === turnId);
            if (!exists) {
              return [
                ...prev,
                {
                  id: turnId,
                  role: 'user',
                  text: cleaned,
                  tokens: tokenizeWords(cleaned),
                  activeWordIndex: 0,
                  isFinal: false,
                  timestamp: nowStamp(),
                },
              ];
            }
            return prev.map((t) =>
              t.id === turnId
                ? { ...t, text: cleaned, tokens: tokenizeWords(cleaned) }
                : t
            );
          });

          if (speechSilenceTimerRef.current !== null) {
            window.clearTimeout(speechSilenceTimerRef.current);
          }

          if (hasFinal) {
            voiceActiveRef.current = false;
            setVoiceActive(false);
            submitSpokenUserPrompt(cleaned, turnId);
          } else {
            speechSilenceTimerRef.current = window.setTimeout(() => {
              if (!mountedRef.current || !activeUserTurnIdRef.current) return;
              const draft = latestUserDraftRef.current.trim();
              if (draft) {
                voiceActiveRef.current = false;
                setVoiceActive(false);
                submitSpokenUserPrompt(draft, activeUserTurnIdRef.current);
              }
            }, 1250);
          }
        };

        rec.onerror = (ev) => {
          if (ev.error === 'not-allowed' || ev.error === 'service-not-allowed') {
            stoppedByEffect = true;
          }
        };

        rec.onend = () => {
          if (stoppedByEffect || !mountedRef.current || micMutedRef.current) return;
          restartTimer = window.setTimeout(() => {
            launchRecognition();
          }, 260);
        };

        rec.start();
      } catch {
        // Browser does not allow continuous recognition in this context
      }
    };

    launchRecognition();

    return () => {
      stoppedByEffect = true;
      if (restartTimer !== null) window.clearTimeout(restartTimer);
      stopRecognition();
    };
  }, [micMuted, tuner.simulatedMic, stopRecognition, interruptAssistant, submitSpokenUserPrompt]);

  useEffect(() => {
    return () => {
      mountedRef.current = false;
      clearPlaybackWork();
      stopRecognition();
    };
  }, [clearPlaybackWork, stopRecognition]);

  const handleToggleMic = () => {
    if (phase === 'speaking' || phase === 'thinking') {
      interruptAssistant();
      setMicMuted(false);
      return;
    }
    setMicMuted((prev) => {
      const next = !prev;
      if (next) {
        stopRecognition();
        voiceActiveRef.current = false;
        setVoiceActive(false);
        setPhase('idle');
      } else {
        setPhase('listening');
      }
      return next;
    });
  };

  const handleToggleSpeaker = () => {
    setSpeakerMuted((prev) => {
      const next = !prev;
      if (next && typeof window !== 'undefined' && 'speechSynthesis' in window) {
        try {
          window.speechSynthesis.cancel();
        } catch {
          // Ignore
        }
      }
      return next;
    });
  };

  const handleBlobTap = () => {
    if (phase === 'speaking' || phase === 'thinking') {
      interruptAssistant();
      setMicMuted(false);
      return;
    }
    runDemoExchange();
  };

  return (
    <section
      data-full-voice-mode="true"
      data-voice-phase={phase}
      aria-label="soodoh Full Voice Mode"
      className="relative flex flex-1 min-h-0 w-full flex-col justify-between overflow-hidden bg-[var(--bg-subtle)] px-4 sm:px-6 pt-2 md:pt-[52px] pb-3.5 sm:pb-5"
    >
      {/* LIVE CONVERSATION STREAM: Maximized reading height under the persistent normal top bar */}
      <div
        ref={transcriptRef}
        data-voice-transcript="true"
        style={{
          WebkitMaskImage:
            'linear-gradient(to bottom, transparent 0%, black 6%, black 92%, transparent 100%)',
          maskImage:
            'linear-gradient(to bottom, transparent 0%, black 6%, black 92%, transparent 100%)',
        }}
        className="mx-auto w-full max-w-[740px] flex-1 min-h-0 overflow-y-auto overflow-x-hidden px-1 sm:px-3 py-4 sm:py-6 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
      >
        {turns.length > 0 && (
          <div className="flex flex-col gap-4 sm:gap-5 pb-4">
            {turns.map((turn) => {
              if (turn.role === 'user') {
                return (
                  <div
                    key={turn.id}
                    data-voice-turn="user"
                    className="animate-soodoh-fade flex justify-end"
                  >
                    <p className="max-w-[82%] sm:max-w-[72%] rounded-3xl border border-[var(--border-default)]/80 bg-[var(--bg-user-bubble)] dark:border-[#493b2a]/70 dark:bg-[#2a231b] px-4 py-2.5 text-[15px] leading-[1.48] font-normal text-[var(--text-default)] dark:text-[#f5efe6] break-words">
                      {turn.text}
                    </p>
                  </div>
                );
              }

              const visibleCount = turn.isFinal
                ? turn.tokens.length
                : Math.min(turn.tokens.length, turn.activeWordIndex + 2);
              const visibleTokens = turn.tokens.slice(0, visibleCount);

              return (
                <div
                  key={turn.id}
                  data-voice-turn="assistant"
                  className="flex justify-start text-left"
                >
                  <p className="max-w-[92%] sm:max-w-[84%] text-[16px] sm:text-[17.5px] leading-[1.6] tracking-[-0.012em] text-[var(--text-default)] break-words">
                    {visibleTokens.map((tok, wIdx) => {
                      const isCurrent = !turn.isFinal && wIdx === turn.activeWordIndex;
                      const isTrailing = !turn.isFinal && wIdx > turn.activeWordIndex;

                      return (
                        <React.Fragment key={`${turn.id}-w-${wIdx}`}>
                          <span
                            data-word-state={
                              isCurrent ? 'current' : isTrailing ? 'upcoming' : 'spoken'
                            }
                            className={`animate-voice-word transition-opacity duration-200 font-normal text-[var(--text-default)] ${
                              isTrailing ? 'opacity-40' : 'opacity-100'
                            }`}
                          >
                            {tok.word}
                          </span>
                          {wIdx < visibleTokens.length - 1 ? ' ' : ''}
                        </React.Fragment>
                      );
                    })}
                  </p>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* COMPACT BOTTOM-ALIGNED STAGE: Bigger Accent Boxy Buddy (left edge) + Minimal Compact Pill Dock (right edge), locked to same baseline */}
      <motion.div
        initial={{ opacity: 0, y: 14, scale: 0.96 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        transition={APPLE_SPRING}
        className="mx-auto flex w-full max-w-[740px] shrink-0 items-end justify-between gap-3 px-0 sm:px-3 pt-1 pb-1"
      >
        <VoiceBlobCanvas
          phase={phase}
          levelRef={levelRef}
          tuner={tuner}
          micMuted={micMuted}
          voiceActive={voiceActive}
          onTapBlob={handleBlobTap}
          layoutId={morphLayoutId}
          className="-ml-4 sm:-ml-5 w-[126px] h-[106px] sm:w-[144px] sm:h-[121px]"
        />

        <div className="mb-[2px] flex shrink-0 items-center justify-center gap-1.5 rounded-[14px] border border-[var(--border-default)]/80 bg-[var(--bg-card)]/95 p-1.5 shadow-[0_6px_18px_-6px_rgba(15,23,42,0.14)] dark:shadow-[0_8px_22px_-6px_rgba(0,0,0,0.5)] backdrop-blur-md">
          <TactileButton
            variant={speakerMuted ? 'soft' : 'light'}
            size="icon"
            aria-label={speakerMuted ? 'Unmute voice output' : 'Mute voice output'}
            aria-pressed={speakerMuted}
            onClick={handleToggleSpeaker}
            className={speakerMuted ? 'text-[var(--text-muted)]' : ''}
          >
            {speakerMuted ? (
              <VolumeX className="size-[18px]" />
            ) : (
              <Volume2 className="size-[18px]" />
            )}
          </TactileButton>

          <TactileButton
            variant={micMuted ? 'dangerSoft' : 'light'}
            size="icon"
            aria-label={
              phase === 'speaking'
                ? 'Interrupt and speak'
                : micMuted
                  ? 'Unmute microphone'
                  : 'Mute microphone'
            }
            aria-pressed={!micMuted}
            onClick={handleToggleMic}
          >
            {micMuted ? (
              <MicOff className="size-[18px]" />
            ) : (
              <Mic className="size-[18px]" />
            )}
          </TactileButton>

          <TactileButton
            variant="danger"
            size="icon"
            aria-label="Exit Full Voice Mode"
            title="End voice mode"
            onClick={handleExitNow}
          >
            <X className="size-[18px]" />
          </TactileButton>
        </div>
      </motion.div>
    </section>
  );
}
