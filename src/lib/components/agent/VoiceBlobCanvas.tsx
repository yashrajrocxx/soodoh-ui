import React, { useEffect, useRef } from 'react';
import {
  BOXY_BODY_GRID,
  BOXY_GRID_H,
  BOXY_GRID_W,
  buildBoxyFacePixels,
  computeBoxyPose,
  getBoxyPalette,
} from '../../data/boxyVoiceSprite';
import {
  SpringState,
  VoiceStagePhase,
  VoiceTunerConfig,
  clampTunerConfig,
  stepSpring,
} from '../../data/voiceEngine';

export const NATIVE_MORPH_SPRING = {
  type: 'spring' as const,
  stiffness: 460,
  damping: 35,
  mass: 0.72,
};

interface VoiceBlobCanvasProps {
  phase: VoiceStagePhase;
  levelRef: React.MutableRefObject<number>;
  tuner: VoiceTunerConfig;
  micMuted?: boolean;
  voiceActive?: boolean;
  onTapBlob?: () => void;
  layoutId?: string;
  className?: string;
}

const LOGICAL_W = 176;
const LOGICAL_H = 148;
const PIXEL_UNIT = 9; // 12 * 9 = 108px wide, 10 * 9 = 90px tall crisp sprite

/**
 * Compact 3D-extruded boxy pixel-art voice companion styled in soodoh's #fa500f accent.
 * Renders cleanly into a seam-free offscreen pixel buffer with axis-aligned spring motion
 * (zero rotation blur, zero corner arrows/brackets) and pauses cleanly on hidden tabs.
 */
export function VoiceBlobCanvas({
  phase,
  levelRef,
  tuner,
  micMuted = false,
  voiceActive = false,
  onTapBlob,
  className = 'w-[78px] h-[66px] sm:w-[86px] sm:h-[72px]',
}: VoiceBlobCanvasProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const phaseRef = useRef(phase);
  const tunerRef = useRef(tuner);
  const mutedRef = useRef(micMuted);
  const voiceActiveRef = useRef(voiceActive);
  const tapImpulseRef = useRef(0);
  const pointerRef = useRef<{ x: number; y: number; active: boolean; lastMoveMs: number }>({
    x: 0,
    y: 0,
    active: false,
    lastMoveMs: 0,
  });

  phaseRef.current = phase;
  tunerRef.current = tuner;
  mutedRef.current = micMuted;
  voiceActiveRef.current = voiceActive;

  // Lightweight desktop cursor eye-tracking (zero React state updates)
  useEffect(() => {
    const onPointerMove = (ev: PointerEvent) => {
      if (ev.pointerType === 'touch') return;
      const canvas = canvasRef.current;
      if (!canvas) return;
      const rect = canvas.getBoundingClientRect();
      if (rect.width === 0 || rect.height === 0) return;
      const cx = rect.left + rect.width / 2;
      const cy = rect.top + rect.height / 2;
      const normX = (ev.clientX - cx) / Math.max(150, window.innerWidth * 0.28);
      const normY = (ev.clientY - cy) / Math.max(130, window.innerHeight * 0.28);
      pointerRef.current = {
        x: Math.max(-1, Math.min(1, normX)),
        y: Math.max(-1, Math.min(1, normY)),
        active: true,
        lastMoveMs: performance.now(),
      };
    };

    const onPointerLeave = () => {
      pointerRef.current.active = false;
    };

    window.addEventListener('pointermove', onPointerMove, { passive: true });
    window.addEventListener('pointerleave', onPointerLeave, { passive: true });
    return () => {
      window.removeEventListener('pointermove', onPointerMove);
      window.removeEventListener('pointerleave', onPointerLeave);
    };
  }, []);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d', { alpha: true });
    if (!ctx) return;

    canvas.width = LOGICAL_W;
    canvas.height = LOGICAL_H;

    const spriteW = BOXY_GRID_W * PIXEL_UNIT;
    const spriteH = BOXY_GRID_H * PIXEL_UNIT;
    const spriteCanvas = document.createElement('canvas');
    spriteCanvas.width = spriteW;
    spriteCanvas.height = spriteH;
    const sctx = spriteCanvas.getContext('2d', { alpha: true });
    if (!sctx) return;

    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;

    let rafId = 0;
    let lastMs = performance.now();
    let elapsedSec = 0;

    // Gentle lively entry pop-hop on mount
    let scaleXSpring: SpringState = { value: 1.12, velocity: 0 };
    let scaleYSpring: SpringState = { value: 0.88, velocity: 0 };
    let energySpring: SpringState = { value: 0.08, velocity: 0 };
    let bobSpring: SpringState = { value: 8, velocity: 0 };
    let swaySpring: SpringState = { value: 0, velocity: 0 };

    const centerX = LOGICAL_W / 2;
    const bodyBaseBottomY = 130;
    const shadowCenterY = 139;

    const renderFrame = (nowMs: number) => {
      if (document.hidden) {
        lastMs = nowMs;
        rafId = window.requestAnimationFrame(renderFrame);
        return;
      }

      const dt = Math.min(0.04, Math.max(0.004, (nowMs - lastMs) / 1000));
      lastMs = nowMs;
      elapsedSec += prefersReduced ? dt * 0.2 : dt;

      const curPhase = phaseRef.current;
      const isMuted = mutedRef.current;
      const isHumanTalking = voiceActiveRef.current;
      const cfg = clampTunerConfig(tunerRef.current);
      const rawLevel = Math.max(0, Math.min(1, levelRef.current));
      const isDark = document.documentElement.classList.contains('dark');

      const palette = getBoxyPalette(isDark, isMuted);

      const boostedEnergy = isMuted
        ? 0.02
        : Math.min(1, rawLevel * cfg.sensitivity * (curPhase === 'speaking' ? 1.08 : 1.25));

      const energyStiff = boostedEnergy > energySpring.value ? 290 : 140;
      const energyDamp = boostedEnergy > energySpring.value ? 22 : 19;
      energySpring = stepSpring(energySpring, boostedEnergy, energyStiff, energyDamp, dt);
      const e = Math.max(0, Math.min(1.15, energySpring.value));

      const ptr = pointerRef.current;
      const pointerFresh = ptr.active && nowMs - ptr.lastMoveMs < 2600;

      const pose = computeBoxyPose(curPhase, elapsedSec, e, {
        micMuted: isMuted,
        voiceActive: isHumanTalking,
        pointerX: ptr.x,
        pointerY: ptr.y,
        pointerActive: pointerFresh,
        pulseSpeed: cfg.pulseSpeed,
      });

      if (tapImpulseRef.current > 0) {
        tapImpulseRef.current = Math.max(0, tapImpulseRef.current - dt * 5.8);
        scaleXSpring.value = Math.max(scaleXSpring.value, 1.16);
        scaleYSpring.value = Math.min(scaleYSpring.value, 0.84);
      }

      // Crisp squash-and-stretch spring targets by conversational state
      let targetSX = 1;
      let targetSY = 1;

      if (isMuted) {
        targetSX = 1.02;
        targetSY = 0.96;
      } else if (curPhase === 'thinking') {
        targetSX = 0.98 + Math.sin(elapsedSec * 3.1) * 0.015;
        targetSY = 1.01 - Math.sin(elapsedSec * 3.1) * 0.015;
      } else if (curPhase === 'speaking') {
        const bounce = Math.sin(elapsedSec * 11.2 * cfg.pulseSpeed);
        const amp = 0.032 + e * 0.068;
        targetSY = 1 + bounce * amp;
        targetSX = 1 - bounce * amp * 0.62;
      } else {
        // Idle / Listening: clean attentive micro-lift when user speaks
        const perk = isHumanTalking ? 0.045 + e * 0.055 : e * 0.035;
        targetSY = 1 + perk;
        targetSX = 1 - perk * 0.45;
      }

      scaleXSpring = stepSpring(scaleXSpring, targetSX, 310, 22, dt);
      scaleYSpring = stepSpring(scaleYSpring, targetSY, 310, 22, dt);
      bobSpring = stepSpring(bobSpring, prefersReduced ? 0 : pose.bobY * 8, 250, 20, dt);
      swaySpring = stepSpring(swaySpring, prefersReduced ? 0 : pose.swayX * 8, 190, 19, dt);

      const sx = Math.max(0.82, Math.min(1.2, scaleXSpring.value));
      const sy = Math.max(0.82, Math.min(1.2, scaleYSpring.value));
      const bobPx = bobSpring.value;
      const swayPx = swaySpring.value;

      // 1. Render crisp seam-free sprite onto offscreen buffer
      sctx.clearRect(0, 0, spriteW, spriteH);
      sctx.imageSmoothingEnabled = false;

      for (let row = 0; row < BOXY_GRID_H; row += 1) {
        const line = BOXY_BODY_GRID[row];
        for (let col = 0; col < BOXY_GRID_W; col += 1) {
          const ch = line[col];
          if (ch === '.') continue;
          if (ch === 'B') sctx.fillStyle = palette.bevel;
          else if (ch === 'F') sctx.fillStyle = palette.face;
          else if (ch === 'H') sctx.fillStyle = palette.highlight;
          else if (ch === 'S') sctx.fillStyle = palette.innerSide;
          else sctx.fillStyle = palette.side;
          sctx.fillRect(col * PIXEL_UNIT, row * PIXEL_UNIT, PIXEL_UNIT, PIXEL_UNIT);
        }
      }

      const facePixels = buildBoxyFacePixels(pose);
      for (const px of facePixels) {
        if (px.kind === 'eye') sctx.fillStyle = palette.eye;
        else if (px.kind === 'mouthInner') sctx.fillStyle = palette.mouthInner;
        else sctx.fillStyle = palette.mouth;
        sctx.fillRect(
          Math.round(px.x * PIXEL_UNIT),
          Math.round(px.y * PIXEL_UNIT),
          Math.max(2, Math.round(px.w * PIXEL_UNIT)),
          Math.max(2, Math.round(px.h * PIXEL_UNIT))
        );
      }

      // 2. Render clean minimalist scene (NO corner arrows/brackets while speaking!)
      ctx.clearRect(0, 0, LOGICAL_W, LOGICAL_H);
      ctx.imageSmoothingEnabled = false;

      // Crisp pixel ground shadow that scales subtly with hop height
      const liftRatio = Math.max(0.76, Math.min(1.12, 1 + bobPx / 44));
      const shW = Math.round(80 * liftRatio);
      const shH = 7;
      const shX = Math.round(centerX + swayPx * 0.5 - shW / 2);
      ctx.fillStyle = palette.groundShadow;
      ctx.fillRect(shX, shadowCenterY, shW, shH);
      ctx.fillRect(shX + 8, shadowCenterY - 2, shW - 16, 2);
      ctx.fillRect(shX + 8, shadowCenterY + shH, shW - 16, 2);

      // Subtle side listening bars when human voice actively hits the mic
      if (!prefersReduced && !isMuted && curPhase === 'listening' && pose.showListenPulse) {
        ctx.save();
        ctx.fillStyle = palette.spark;
        const midY = Math.round(bodyBaseBottomY + bobPx - spriteH / 2);
        for (let i = 0; i < 2; i += 1) {
          const wave = 0.45 + 0.55 * Math.abs(Math.sin(elapsedSec * 9.5 + i * 1.5));
          const bh = Math.max(8, Math.round((10 + e * 30) * wave));
          ctx.globalAlpha = 0.55 - i * 0.18;
          const off = 10 + i * 9;
          ctx.fillRect(Math.round(centerX + swayPx - spriteW / 2 - off - 5), midY - Math.round(bh / 2), 4, bh);
          ctx.fillRect(Math.round(centerX + swayPx + spriteW / 2 + off + 1), midY - Math.round(bh / 2), 4, bh);
        }
        ctx.restore();
      }

      // Blit razor-sharp boxy character axis-aligned around bottom-center pivot
      ctx.save();
      ctx.translate(Math.round(centerX + swayPx), Math.round(bodyBaseBottomY + bobPx));
      ctx.scale(sx, sy);
      ctx.imageSmoothingEnabled = false;
      ctx.drawImage(spriteCanvas, -spriteW / 2, -spriteH, spriteW, spriteH);
      ctx.restore();

      // Clean floating pixel thinking dots tucked neatly above top-right corner
      if (pose.thinkingDots > 0) {
        const baseX = Math.round(centerX + swayPx + spriteW / 2 - 22);
        const baseY = Math.round(bodyBaseBottomY + bobPx - spriteH - 12);
        for (let i = 0; i < pose.thinkingDots; i += 1) {
          const isActive = i === pose.activeThinkDot;
          const hop = isActive && !prefersReduced ? -5 : 0;
          const size = 6 + i * 2;
          ctx.fillStyle = isActive ? palette.side : palette.bevel;
          ctx.globalAlpha = isActive ? 1 : 0.72;
          ctx.fillRect(baseX + i * 12, baseY - i * 3 + hop, size, size);
        }
        ctx.globalAlpha = 1;
      }

      rafId = window.requestAnimationFrame(renderFrame);
    };

    rafId = window.requestAnimationFrame(renderFrame);
    return () => window.cancelAnimationFrame(rafId);
  }, [levelRef]);

  const handleClick = () => {
    tapImpulseRef.current = 1;
    onTapBlob?.();
  };

  const ariaLabel =
    phase === 'speaking'
      ? 'Voice character speaking. Tap to interrupt.'
      : phase === 'thinking'
        ? 'Voice character thinking. Tap to cancel.'
        : micMuted
          ? 'Microphone muted. Tap character to play demo.'
          : 'Voice character listening. Speak naturally or tap for a demo.';

  return (
    <div
      data-voice-blob="true"
      data-voice-phase={phase}
      className={`relative flex shrink-0 items-center justify-center select-none overflow-visible ${className}`}
    >
      <button
        type="button"
        onClick={handleClick}
        aria-label={ariaLabel}
        title="Tap to interrupt or try a demo"
        className="relative flex size-full items-center justify-center rounded-2xl overflow-visible transition-transform duration-150 ease-out active:scale-[0.92] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#fa500f]/45 focus-visible:ring-offset-2 focus-visible:ring-offset-[var(--bg-subtle)] cursor-pointer"
      >
        <canvas
          ref={canvasRef}
          style={{ imageRendering: 'pixelated' }}
          className="pointer-events-none block size-full"
          aria-hidden="true"
        />
      </button>
    </div>
  );
}
