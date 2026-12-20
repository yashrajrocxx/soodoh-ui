export type VoiceStagePhase = 'idle' | 'listening' | 'thinking' | 'speaking';

export interface VoiceTunerConfig {
  /** Multiplier for mic & voice amplitude reactivity (0.4 to 2.2) */
  sensitivity: number;
  /** Multiplier for organic wave & pulse speed (0.5 to 2.0) */
  pulseSpeed: number;
  /** Multiplier for outer radiating rings & glow (0.2 to 1.8) */
  radiation: number;
  /** Browser speechSynthesis rate (0.75 to 1.4) */
  speechRate: number;
  /** When true, uses synthetic live mic waveform modulation for demos */
  simulatedMic: boolean;
}

export const DEFAULT_VOICE_TUNER: VoiceTunerConfig = {
  sensitivity: 1.15,
  pulseSpeed: 1.0,
  radiation: 1.1,
  speechRate: 1.02,
  simulatedMic: false,
};

export interface WordToken {
  word: string;
  start: number;
  end: number;
}

export interface VoiceTranscriptTurn {
  id: string;
  role: 'user' | 'assistant';
  text: string;
  tokens: WordToken[];
  /** Index of the currently spoken word for assistant turns (-1 when none, >= tokens.length when finished) */
  activeWordIndex: number;
  isFinal: boolean;
  timestamp: string;
}

export interface DemoVoiceExchange {
  prompt: string;
  reply: string;
}

export const DEMO_EXCHANGES: DemoVoiceExchange[] = [
  {
    prompt: 'Give me a quick morning brief for my product sync in ten minutes.',
    reply:
      'You have three priorities for the sync. First, confirm the mobile composer release timeline with design. Second, flag the onboarding metric lift from last week. Third, lock owners for Friday QA so nothing slips into Monday.',
  },
  {
    prompt: 'How should I frame the tradeoff between shipping faster and polishing edge cases?',
    reply:
      'Frame it around user trust rather than raw speed. Ship the core flow early to learn from real sessions, while drawing a strict quality bar on navigation, forms, and error states so the product always feels deliberate.',
  },
  {
    prompt: 'Draft a short, warm follow-up note after a great customer discovery call.',
    reply:
      'Thanks again for walking us through your daily workflow today. Your feedback on quick search and mobile handoffs was crystal clear. We are turning those notes into concrete prototypes and will share an early preview next Tuesday.',
  },
  {
    prompt: 'Help me plan a focused ninety-minute deep work sprint this afternoon.',
    reply:
      'Split it into two clean blocks. Spend the first forty minutes finishing your highest-leverage draft with notifications muted. Take a five-minute reset away from your screen, then spend forty-five minutes reviewing details and sending crisp next steps.',
  },
  {
    prompt: 'Summarize what makes a great voice assistant feel natural instead of robotic.',
    reply:
      'Great voice interfaces keep answers concise, conversational, and immediately reactive. Visual motion should breathe with your cadence, words should highlight smoothly as they are spoken, and interrupting mid-sentence should feel effortless.',
  },
];

export const DICTATION_SNIPPETS: string[] = [
  'Summarize the key takeaways from our Q2 product review and list owners for next week.',
  'Draft a concise launch announcement highlighting our new compact mobile design and voice mode.',
  'Compare the top three priorities for tomorrow morning and suggest a realistic schedule.',
  'Turn these rough meeting notes into three clear decisions and two open follow-up questions.',
];

export function tokenizeWords(text: string): WordToken[] {
  const tokens: WordToken[] = [];
  const regex = /\S+/g;
  let match: RegExpExecArray | null;
  while ((match = regex.exec(text)) !== null) {
    tokens.push({
      word: match[0],
      start: match.index,
      end: match.index + match[0].length,
    });
  }
  return tokens;
}

export function mapCharIndexToWordIndex(tokens: WordToken[], charIndex: number): number {
  if (tokens.length === 0) return -1;
  if (charIndex <= 0) return 0;

  for (let i = 0; i < tokens.length; i++) {
    const tok = tokens[i];
    if (charIndex >= tok.start && charIndex <= tok.end) {
      return i;
    }
    if (charIndex < tok.start) {
      return Math.max(0, i - 1);
    }
  }
  return tokens.length - 1;
}

export function pickRandomDemoExchange(
  lastPrompt?: string,
  rng: () => number = Math.random
): DemoVoiceExchange {
  const candidates = DEMO_EXCHANGES.filter((item) => item.prompt !== lastPrompt);
  const list = candidates.length > 0 ? candidates : DEMO_EXCHANGES;
  const idx = Math.floor(rng() * list.length) % list.length;
  return list[idx];
}

export function pickRandomDictationSnippet(
  lastSnippet?: string,
  rng: () => number = Math.random
): string {
  const candidates = DICTATION_SNIPPETS.filter((s) => s !== lastSnippet);
  const list = candidates.length > 0 ? candidates : DICTATION_SNIPPETS;
  const idx = Math.floor(rng() * list.length) % list.length;
  return list[idx];
}

export function buildVoiceReply(prompt: string): string {
  const trimmed = prompt.trim();
  const lower = trimmed.toLowerCase();

  const exact = DEMO_EXCHANGES.find((d) => d.prompt.toLowerCase() === lower);
  if (exact) return exact.reply;

  if (lower.includes('hello') || lower.includes('hi ') || lower === 'hi' || lower.includes('hey')) {
    return 'Hey there, soodoh voice is ready. Tell me what is on your mind, and we can brainstorm, plan your day, or draft something together.';
  }

  if (lower.includes('meeting') || lower.includes('brief') || lower.includes('calendar')) {
    return 'Here is your quick brief. Focus on aligning the launch timeline first, call out any open design blockers early, and wrap up with two clear owners and dates so everyone leaves in sync.';
  }

  if (lower.includes('bug') || lower.includes('error') || lower.includes('fix')) {
    return `Got it. For "${trimmed.slice(0, 68)}", start by isolating the state transition in a pure helper function, add a fast unit test to reproduce the edge case, and verify the rendered layout at both desktop and mobile widths.`;
  }

  return `Here is a crisp take on "${trimmed.slice(0, 68)}". Focus on the single highest-impact outcome first, cut any extra friction from the user path, and iterate quickly once you see real feedback.`;
}

export interface BlobFrameMetrics {
  /** Base radius scale multiplier (around 0.92 - 1.32) */
  scale: number;
  /** Organic petal wobble amplitude (0.02 - 0.24) */
  wobble: number;
  /** Outer radiating ring opacity (0.08 - 0.72) */
  radiateAlpha: number;
  /** Effective smoothed energy in [0, 1] */
  energy: number;
}

export function clampTunerConfig(config: VoiceTunerConfig): VoiceTunerConfig {
  const clamp = (v: number, min: number, max: number) => Math.min(max, Math.max(min, v));
  return {
    sensitivity: clamp(config.sensitivity, 0.4, 2.2),
    pulseSpeed: clamp(config.pulseSpeed, 0.5, 2.0),
    radiation: clamp(config.radiation, 0.2, 1.8),
    speechRate: clamp(config.speechRate, 0.75, 1.4),
    simulatedMic: Boolean(config.simulatedMic),
  };
}

export function computeBlobFrameMetrics(
  phase: VoiceStagePhase,
  rawLevel: number,
  timeSec: number,
  config: VoiceTunerConfig
): BlobFrameMetrics {
  const safeConfig = clampTunerConfig(config);
  const clampedInput = Math.min(1, Math.max(0, rawLevel));
  const t = timeSec * safeConfig.pulseSpeed;

  let baseEnergy = 0.08;
  if (phase === 'idle') {
    baseEnergy = 0.06 + 0.04 * (0.5 + 0.5 * Math.sin(t * 1.4));
  } else if (phase === 'listening') {
    const idleBreath = 0.1 + 0.05 * (0.5 + 0.5 * Math.sin(t * 2.1));
    const reactive = clampedInput * 0.85 * safeConfig.sensitivity;
    baseEnergy = Math.min(1, Math.max(idleBreath, reactive));
  } else if (phase === 'thinking') {
    const wave = 0.5 + 0.5 * Math.sin(t * 4.2) * Math.cos(t * 1.9);
    baseEnergy = 0.28 + wave * 0.26;
  } else if (phase === 'speaking') {
    const cadence =
      0.5 +
      0.28 * Math.sin(t * 7.5) +
      0.22 * Math.sin(t * 12.3 + 1.1) * Math.cos(t * 3.4);
    const driven = Math.max(cadence * 0.65, clampedInput * 0.9);
    baseEnergy = Math.min(1, Math.max(0.22, driven * safeConfig.sensitivity));
  }

  const scale = 0.96 + baseEnergy * 0.26;
  const wobble = 0.03 + baseEnergy * 0.16;
  const radiateAlpha = Math.min(0.78, (0.12 + baseEnergy * 0.42) * safeConfig.radiation);

  return {
    scale,
    wobble,
    radiateAlpha,
    energy: baseEnergy,
  };
}

export interface SpringState {
  value: number;
  velocity: number;
}

/**
 * Semi-implicit Euler damped spring integrator (Hooke's law: F = k*(target - x) - c*v).
 * Clamps dt to <= 40ms so background tab resumes remain unconditionally stable.
 */
export function stepSpring(
  state: SpringState,
  target: number,
  stiffness: number,
  damping: number,
  dtSec: number
): SpringState {
  const dt = Math.min(0.04, Math.max(0.001, Number.isFinite(dtSec) ? dtSec : 0.016));
  const displacement = target - state.value;
  const accel = stiffness * displacement - damping * state.velocity;
  const nextVelocity = state.velocity + accel * dt;
  const nextValue = state.value + nextVelocity * dt;
  return {
    value: nextValue,
    velocity: nextVelocity,
  };
}

export interface VoiceActivityResult {
  voiceDetected: boolean;
  shouldBargeIn: boolean;
  nextNoiseFloor: number;
}

/**
 * Adaptive acoustic Voice Activity Detector (VAD) supporting both quiet listening
 * activation and real-time barge-in interruption while the assistant is speaking.
 */
export function detectVoiceActivity(
  rmsEnergy: number,
  noiseFloor: number,
  phase: VoiceStagePhase,
  sensitivity: number = 1
): VoiceActivityResult {
  const safeRms = Math.min(1, Math.max(0, Number.isFinite(rmsEnergy) ? rmsEnergy : 0));
  const safeFloor = Math.min(0.35, Math.max(0.008, Number.isFinite(noiseFloor) ? noiseFloor : 0.02));
  const gain = Math.min(2.2, Math.max(0.4, sensitivity));
  const boosted = safeRms * gain;

  const listenThreshold = Math.max(0.048, safeFloor * 2.15);
  // Higher barge-in threshold avoids accidental self-interruption from light speaker bleed
  const bargeInThreshold = Math.max(0.115, safeFloor * 2.85);

  const voiceDetected = boosted > listenThreshold;
  const shouldBargeIn = phase === 'speaking' && boosted > bargeInThreshold;

  // Adapt ambient noise floor slowly downward when quiet, gently upward if room is noisy
  const alpha = voiceDetected ? 0.015 : 0.08;
  const nextNoiseFloor = Math.min(
    0.25,
    Math.max(0.008, safeFloor * (1 - alpha) + safeRms * alpha)
  );

  return {
    voiceDetected,
    shouldBargeIn,
    nextNoiseFloor,
  };
}

