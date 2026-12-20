import { VoiceStagePhase } from './voiceEngine';

/**
 * Pixel palette codes for the 3D-extruded boxy voice companion.
 *  '.' = transparent
 *  'B' = medium sky-blue bevel / top-left-bottom rim
 *  'F' = light ice-blue front face
 *  'H' = subtle pale sheen highlight on upper-left face
 *  'S' = soft mid-sky inner right bevel
 *  'D' = deep cobalt/azure 3D right extrusion
 */
export const BOXY_BODY_GRID: readonly string[] = [
  '...BBBBBB...',
  '..BHHHHFSD..',
  '.BHFFFFFSSD.',
  'BHFFFFFFFSSD',
  'BFFFFFFFFFSD',
  'BFFFFFFFFFSD',
  'BFFFFFFFFFSD',
  '.BFFFFFFFSD.',
  '..BFFFFFSD..',
  '...BBBBDD...',
];

export const BOXY_GRID_W = BOXY_BODY_GRID[0].length; // 12
export const BOXY_GRID_H = BOXY_BODY_GRID.length; // 10

export interface BoxyPalette {
  bevel: string;
  face: string;
  highlight: string;
  innerSide: string;
  side: string;
  eye: string;
  mouth: string;
  mouthInner: string;
  spark: string;
  groundShadow: string;
  outline?: string;
}

export function getBoxyPalette(
  isDark: boolean,
  micMuted: boolean
): BoxyPalette {
  if (micMuted) {
    return isDark
      ? {
          bevel: '#8f8b84',
          face: '#cac7c0',
          highlight: '#dedbd4',
          innerSide: '#a09c94',
          side: '#636059',
          eye: '#35332f',
          mouth: '#85817a',
          mouthInner: '#59564f',
          spark: '#8f8b84',
          groundShadow: 'rgba(0, 0, 0, 0.36)',
        }
      : {
          bevel: '#918d84',
          face: '#d6d3cb',
          highlight: '#eae8e2',
          innerSide: '#a39f96',
          side: '#68645d',
          eye: '#3b3934',
          mouth: '#8a867e',
          mouthInner: '#5e5b54',
          spark: '#8a867e',
          groundShadow: 'rgba(24, 24, 23, 0.14)',
        };
  }

  // Warm apricot/coral/vermilion matching soodoh's #fa500f brand accent
  return isDark
    ? {
        bevel: '#ff8a55',
        face: '#ffd6be',
        highlight: '#fff1e8',
        innerSide: '#ff7034',
        side: '#fa500f',
        eye: '#461400',
        mouth: '#f37d4a',
        mouthInner: '#c73704',
        spark: '#fa500f',
        groundShadow: 'rgba(0, 0, 0, 0.36)',
      }
    : {
        bevel: '#ff8147',
        face: '#ffd5bc',
        highlight: '#fff0e6',
        innerSide: '#ff6c2e',
        side: '#fa500f',
        eye: '#461400',
        mouth: '#ef7642',
        mouthInner: '#c43503',
        spark: '#fa500f',
        groundShadow: 'rgba(250, 80, 15, 0.16)',
      };
}

export interface PixelRect {
  /** Column coordinate in grid units (supports fractional smooth sub-pixel offset if snapped or exact) */
  x: number;
  y: number;
  w: number;
  h: number;
  kind: 'eye' | 'mouth' | 'mouthInner';
}

export interface BoxyFramePose {
  /** Eye horizontal gaze offset in grid pixels (-1..1) */
  gazeX: number;
  /** Eye vertical gaze offset in grid pixels (-1..1) */
  gazeY: number;
  /** True when blinking or sleepy closed eyes */
  blink: boolean;
  /** Happy inverted-U / squinted eyes for energetic speaking peaks */
  happyEyes: boolean;
  /** Discrete mouth animation state: 0=rest, 1=soft-o, 2=open, 3=wide, 4=think-dash, 5=sleep */
  mouthShape: 0 | 1 | 2 | 3 | 4 | 5;
  /** Vertical hop offset in grid units (negative = up) */
  bobY: number;
  /** Subtle horizontal sway in grid units */
  swayX: number;
  /** Count of thinking dots shown (0..3) */
  thinkingDots: number;
  /** Active thinking dot index (0..2 or -1) */
  activeThinkDot: number;
  /** True when listening audio bars/sparks should pulse */
  showListenPulse: boolean;
  /** Scale pulse for speaking pixel aura (0..1) */
  auraStrength: number;
}

/**
 * Pure deterministic gaze & expression solver for the boxy voice companion.
 * Zero randomness per frame — smooth natural eye movements, blinking, thinking
 * eye-scan, listening attentiveness, and lip-synced pixel mouth shapes.
 */
export function computeBoxyPose(
  phase: VoiceStagePhase,
  timeSec: number,
  energy: number,
  opts: {
    micMuted?: boolean;
    voiceActive?: boolean;
    pointerX?: number; // -1..1 relative to canvas center
    pointerY?: number; // -1..1 relative to canvas center
    pointerActive?: boolean;
    pulseSpeed?: number;
  } = {}
): BoxyFramePose {
  const safeEnergy = Math.min(1, Math.max(0, Number.isFinite(energy) ? energy : 0));
  const speed = Math.min(2, Math.max(0.5, opts.pulseSpeed ?? 1));
  const t = Math.max(0, Number.isFinite(timeSec) ? timeSec : 0) * speed;
  const muted = Boolean(opts.micMuted);
  const talking = Boolean(opts.voiceActive);

  // Natural blinking cycle (~3.4s period with occasional double-blink)
  const blinkCycle = t % 6.8;
  const isBlink =
    (blinkCycle > 2.9 && blinkCycle < 3.04) ||
    (blinkCycle > 5.85 && blinkCycle < 5.97) ||
    (blinkCycle > 6.1 && blinkCycle < 6.21);

  if (muted) {
    return {
      gazeX: 0,
      gazeY: 0.4,
      blink: true,
      happyEyes: false,
      mouthShape: 5,
      bobY: Math.sin(t * 1.1) * 0.14,
      swayX: 0,
      thinkingDots: 0,
      activeThinkDot: -1,
      showListenPulse: false,
      auraStrength: 0,
    };
  }

  if (phase === 'thinking') {
    // Eyes look up and smoothly scan left-right as if thinking through an answer
    const scanPhase = Math.sin(t * 2.6);
    const gazeX = scanPhase > 0.35 ? 1 : scanPhase < -0.35 ? -1 : 0;
    const activeThinkDot = Math.floor(t * 3.8) % 3;
    return {
      gazeX,
      gazeY: -0.95,
      blink: isBlink && safeEnergy < 0.4,
      happyEyes: false,
      mouthShape: 4,
      bobY: Math.sin(t * 3.2) * 0.32 - 0.15,
      swayX: Math.sin(t * 1.6) * 0.25,
      thinkingDots: 3,
      activeThinkDot,
      showListenPulse: false,
      auraStrength: 0.18 + 0.14 * (0.5 + 0.5 * Math.sin(t * 4.5)),
    };
  }

  if (phase === 'speaking') {
    // Lip-sync mouth driven by audio energy + syllable cadence
    const syllable = 0.5 + 0.5 * Math.sin(t * 15.5) * Math.cos(t * 7.3 + 0.4);
    const mouthDrive = safeEnergy * 0.65 + syllable * 0.45;
    let mouthShape: BoxyFramePose['mouthShape'] = 0;
    if (mouthDrive > 0.72) mouthShape = 3;
    else if (mouthDrive > 0.46) mouthShape = 2;
    else if (mouthDrive > 0.22) mouthShape = 1;

    // Gentle lively glance while speaking
    const speakGazeCycle = Math.floor(t / 2.2) % 4;
    const gazeX = speakGazeCycle === 1 ? -1 : speakGazeCycle === 3 ? 1 : 0;
    const happyEyes = safeEnergy > 0.74 && Math.sin(t * 4.2) > 0.55;

    return {
      gazeX,
      gazeY: happyEyes ? -0.2 : 0,
      blink: !happyEyes && isBlink,
      happyEyes,
      mouthShape,
      bobY: -Math.abs(Math.sin(t * 7.4)) * (0.28 + safeEnergy * 0.42),
      swayX: Math.sin(t * 3.7) * 0.18,
      thinkingDots: 0,
      activeThinkDot: -1,
      showListenPulse: false,
      auraStrength: Math.min(1, 0.3 + safeEnergy * 0.7),
    };
  }

  // Idle or Listening: expressive autonomous eye darting OR smooth pointer eye-tracking
  let gazeX = 0;
  let gazeY = 0;

  if (opts.pointerActive) {
    const px = Math.max(-1, Math.min(1, opts.pointerX ?? 0));
    const py = Math.max(-1, Math.min(1, opts.pointerY ?? 0));
    gazeX = px > 0.28 ? 1 : px < -0.28 ? -1 : 0;
    gazeY = py > 0.36 ? 0.85 : py < -0.32 ? -0.85 : 0;
  } else {
    // Organic periodic gaze pattern: center -> left -> center -> right -> up-right -> center
    const step = Math.floor(t / 1.85) % 6;
    if (step === 1) {
      gazeX = -1;
      gazeY = 0;
    } else if (step === 3) {
      gazeX = 1;
      gazeY = 0;
    } else if (step === 4) {
      gazeX = 0.85;
      gazeY = -0.65;
    } else if (step === 5) {
      gazeX = -0.65;
      gazeY = -0.5;
    }
  }

  const attentive = phase === 'listening' && (talking || safeEnergy > 0.18);
  let mouthShape: BoxyFramePose['mouthShape'] = 0;
  if (attentive) {
    mouthShape = safeEnergy > 0.45 ? 1 : 0;
  }

  return {
    gazeX,
    gazeY,
    blink: isBlink,
    happyEyes: false,
    mouthShape,
    bobY: Math.sin(t * 2.1) * (attentive ? 0.36 : 0.22) - (attentive ? 0.12 : 0),
    swayX: 0,
    thinkingDots: 0,
    activeThinkDot: -1,
    showListenPulse: phase === 'listening' && (talking || safeEnergy > 0.16),
    auraStrength: attentive ? Math.min(0.85, safeEnergy * 1.15) : 0.08 + safeEnergy * 0.25,
  };
}

/**
 * Generates crisp grid-aligned pixel rectangles for the eyes and mouth given the pose.
 * Face interior spans roughly x: [1..8], y: [1..8].
 */
export function buildBoxyFacePixels(pose: BoxyFramePose): PixelRect[] {
  const pixels: PixelRect[] = [];

  // Symmetric face centered at col 5 inside the 9px front face (cols 1..9)
  // Guarantees >= 2px of clean ice-blue cheek margin on both sides even when glancing left/right
  const gx = Math.round(pose.gazeX);
  const gy = Math.round(pose.gazeY);

  const eyeY = Math.max(2, Math.min(4, 3 + gy));
  const leftEyeX = Math.max(3, Math.min(5, 4 + gx));
  const rightEyeX = Math.max(5, Math.min(7, 6 + gx));

  if (pose.blink) {
    // Sleek crisp horizontal blink dash per eye
    pixels.push({ x: leftEyeX, y: eyeY + 0.4, w: 1, h: 0.42, kind: 'eye' });
    pixels.push({ x: rightEyeX, y: eyeY + 0.4, w: 1, h: 0.42, kind: 'eye' });
  } else if (pose.happyEyes) {
    // Joyful pixel ^ ^ eyes on energetic speaking peaks
    pixels.push({ x: leftEyeX + 0.15, y: eyeY, w: 0.7, h: 0.45, kind: 'eye' });
    pixels.push({ x: leftEyeX - 0.1, y: eyeY + 0.42, w: 0.4, h: 0.4, kind: 'eye' });
    pixels.push({ x: leftEyeX + 0.7, y: eyeY + 0.42, w: 0.4, h: 0.4, kind: 'eye' });

    pixels.push({ x: rightEyeX + 0.15, y: eyeY, w: 0.7, h: 0.45, kind: 'eye' });
    pixels.push({ x: rightEyeX - 0.1, y: eyeY + 0.42, w: 0.4, h: 0.4, kind: 'eye' });
    pixels.push({ x: rightEyeX + 0.7, y: eyeY + 0.42, w: 0.4, h: 0.4, kind: 'eye' });
  } else {
    // Crisp 1x1 dark sapphire eyes
    pixels.push({ x: leftEyeX, y: eyeY, w: 1, h: 1, kind: 'eye' });
    pixels.push({ x: rightEyeX, y: eyeY, w: 1, h: 1, kind: 'eye' });
  }

  // Mouth sits neatly centered below eyes with clean breathing space (zero touching!)
  const mouthCenterX = (leftEyeX + rightEyeX) / 2;
  const mouthY = Math.min(7, eyeY + 1.35);

  switch (pose.mouthShape) {
    case 0:
      // Reference resting cute 1x1 soft-blue pixel directly between & below eyes
      pixels.push({ x: mouthCenterX, y: eyeY + 1.15, w: 1, h: 0.9, kind: 'mouth' });
      break;
    case 1:
      // Gentle attentive "o" pixel
      pixels.push({ x: mouthCenterX, y: mouthY, w: 1, h: 0.85, kind: 'mouthInner' });
      break;
    case 2:
      // Active talking open mouth
      pixels.push({ x: mouthCenterX - 0.35, y: mouthY, w: 1.7, h: 0.85, kind: 'mouthInner' });
      break;
    case 3:
      // Emphatic tall speaking mouth
      pixels.push({ x: mouthCenterX - 0.4, y: mouthY, w: 1.8, h: 1.1, kind: 'mouthInner' });
      pixels.push({ x: mouthCenterX, y: mouthY + 0.85, w: 1, h: 0.45, kind: 'mouth' });
      break;
    case 4:
      // Thinking little horizontal dash
      pixels.push({ x: mouthCenterX + 0.1, y: mouthY + 0.1, w: 1.1, h: 0.45, kind: 'mouth' });
      break;
    case 5:
      // Sleepy muted mouth dash
      pixels.push({ x: mouthCenterX, y: mouthY + 0.1, w: 1, h: 0.42, kind: 'mouth' });
      break;
  }

  return pixels;
}
