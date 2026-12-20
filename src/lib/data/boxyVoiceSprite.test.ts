import test from 'node:test';
import assert from 'node:assert/strict';
import {
  BOXY_BODY_GRID,
  BOXY_GRID_H,
  BOXY_GRID_W,
  buildBoxyFacePixels,
  computeBoxyPose,
  getBoxyPalette,
} from './boxyVoiceSprite';

test('BOXY_BODY_GRID has uniform row widths and matches expected dimensions', () => {
  assert.equal(BOXY_GRID_W, 12);
  assert.equal(BOXY_GRID_H, 10);
  for (const row of BOXY_BODY_GRID) {
    assert.equal(row.length, BOXY_GRID_W);
  }
});

test('computeBoxyPose produces distinct expressions across idle, listening, thinking, speaking, and muted', () => {
  const muted = computeBoxyPose('idle', 1.0, 0.5, { micMuted: true });
  assert.equal(muted.blink, true);
  assert.equal(muted.mouthShape, 5);
  assert.equal(muted.thinkingDots, 0);

  const thinking = computeBoxyPose('thinking', 0.4, 0.2);
  assert.ok(thinking.gazeY < -0.5);
  assert.equal(thinking.thinkingDots, 3);
  assert.equal(thinking.mouthShape, 4);

  const speakingLoud = computeBoxyPose('speaking', 0.12, 0.9);
  assert.ok(speakingLoud.mouthShape >= 1 && speakingLoud.mouthShape <= 3);
  assert.ok(speakingLoud.auraStrength > 0.5);

  const listeningTalk = computeBoxyPose('listening', 0.2, 0.65, { voiceActive: true });
  assert.equal(listeningTalk.showListenPulse, true);
});

test('computeBoxyPose tracks pointer gaze cleanly inside bounds', () => {
  const lookLeft = computeBoxyPose('idle', 0.5, 0.1, {
    pointerActive: true,
    pointerX: -0.8,
    pointerY: 0,
  });
  const lookRight = computeBoxyPose('idle', 0.5, 0.1, {
    pointerActive: true,
    pointerX: 0.8,
    pointerY: -0.7,
  });
  assert.equal(lookLeft.gazeX, -1);
  assert.equal(lookRight.gazeX, 1);
  assert.ok(lookRight.gazeY < 0);
});

test('buildBoxyFacePixels keeps all eye and mouth pixels inside the inner face bounds', () => {
  const states: Array<Parameters<typeof computeBoxyPose>[0]> = [
    'idle',
    'listening',
    'thinking',
    'speaking',
  ];
  for (const state of states) {
    for (const t of [0.1, 1.9, 3.0, 5.2]) {
      const pose = computeBoxyPose(state, t, 0.8, { voiceActive: true });
      const pixels = buildBoxyFacePixels(pose);
      assert.ok(pixels.length >= 3);
      for (const px of pixels) {
        assert.ok(px.x >= 1 && px.x + px.w <= BOXY_GRID_W - 2, `x out of bounds in ${state}`);
        assert.ok(px.y >= 1 && px.y + px.h <= BOXY_GRID_H - 1, `y out of bounds in ${state}`);
      }
    }
  }
});

test('getBoxyPalette distinguishes active and muted palettes across themes', () => {
  const activeDark = getBoxyPalette(true, false);
  const mutedDark = getBoxyPalette(true, true);
  const activeLight = getBoxyPalette(false, false);
  const mutedLight = getBoxyPalette(false, true);
  assert.notEqual(activeDark.face, mutedDark.face);
  assert.notEqual(activeDark.side, mutedDark.side);
  assert.notEqual(activeLight.face, mutedLight.face);
  assert.notEqual(activeLight.side, mutedLight.side);
});
