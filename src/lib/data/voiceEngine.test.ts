import test from 'node:test';
import assert from 'node:assert/strict';
import {
  DEFAULT_VOICE_TUNER,
  buildVoiceReply,
  clampTunerConfig,
  computeBlobFrameMetrics,
  detectVoiceActivity,
  mapCharIndexToWordIndex,
  pickRandomDemoExchange,
  pickRandomDictationSnippet,
  stepSpring,
  tokenizeWords,
} from './voiceEngine';

test('tokenizeWords splits sentences with exact character offsets', () => {
  const text = 'Hello soodoh voice mode.';
  const tokens = tokenizeWords(text);
  assert.equal(tokens.length, 4);
  assert.deepEqual(tokens[0], { word: 'Hello', start: 0, end: 5 });
  assert.deepEqual(tokens[1], { word: 'soodoh', start: 6, end: 12 });
  assert.deepEqual(tokens[3], { word: 'mode.', start: 19, end: 24 });
});

test('mapCharIndexToWordIndex resolves boundaries accurately', () => {
  const tokens = tokenizeWords('Alpha beta gamma delta');
  assert.equal(mapCharIndexToWordIndex(tokens, 0), 0);
  assert.equal(mapCharIndexToWordIndex(tokens, 6), 1);
  assert.equal(mapCharIndexToWordIndex(tokens, 11), 2);
  assert.equal(mapCharIndexToWordIndex(tokens, 99), 3);
  assert.equal(mapCharIndexToWordIndex([], 5), -1);
});

test('pickRandomDemoExchange returns a valid exchange and avoids immediate repeats', () => {
  const first = pickRandomDemoExchange(undefined, () => 0);
  assert.ok(first.prompt.length > 5);
  assert.ok(first.reply.length > 20);
  const second = pickRandomDemoExchange(first.prompt, () => 0);
  assert.notEqual(second.prompt, first.prompt);
});

test('pickRandomDictationSnippet returns non-empty snippet and avoids immediate repeats', () => {
  const first = pickRandomDictationSnippet(undefined, () => 0);
  const second = pickRandomDictationSnippet(first, () => 0);
  assert.ok(first.length > 10);
  assert.ok(second.length > 10);
  assert.notEqual(first, second);
});

test('buildVoiceReply returns natural spoken response without markdown headings', () => {
  const reply = buildVoiceReply('Help me organize notes from my product sync');
  assert.ok(reply.length > 20);
  assert.ok(!reply.includes('###'));
});

test('computeBlobFrameMetrics responds to mic level and tuner config safely', () => {
  const quiet = computeBlobFrameMetrics('listening', 0, 1.0, DEFAULT_VOICE_TUNER);
  const loud = computeBlobFrameMetrics('listening', 0.9, 1.0, DEFAULT_VOICE_TUNER);
  assert.ok(loud.scale > quiet.scale);
  assert.ok(loud.wobble > quiet.wobble);
  assert.ok(loud.radiateAlpha > quiet.radiateAlpha);

  const clamped = clampTunerConfig({
    sensitivity: 99,
    pulseSpeed: -2,
    radiation: 10,
    speechRate: 5,
    simulatedMic: true,
  });
  assert.equal(clamped.sensitivity, 2.2);
  assert.equal(clamped.pulseSpeed, 0.5);
  assert.equal(clamped.radiation, 1.8);
  assert.equal(clamped.speechRate, 1.4);
});

test('stepSpring converges smoothly toward target without exploding on large dt', () => {
  let s = { value: 0, velocity: 0 };
  for (let i = 0; i < 120; i += 1) {
    s = stepSpring(s, 1, 220, 24, 0.016);
  }
  assert.ok(Math.abs(s.value - 1) < 0.01);
  // Clamped dt protects against huge tab-background jumps
  const jump = stepSpring({ value: 0, velocity: 0 }, 1, 220, 24, 5.0);
  assert.ok(Number.isFinite(jump.value) && jump.value > 0 && jump.value < 1.5);
});

test('detectVoiceActivity distinguishes ambient noise, speech onset, and speaking barge-in', () => {
  const quiet = detectVoiceActivity(0.01, 0.02, 'listening', 1);
  assert.equal(quiet.voiceDetected, false);
  assert.equal(quiet.shouldBargeIn, false);

  const talking = detectVoiceActivity(0.08, 0.02, 'listening', 1);
  assert.equal(talking.voiceDetected, true);
  assert.equal(talking.shouldBargeIn, false);

  const mildBleed = detectVoiceActivity(0.07, 0.02, 'speaking', 1);
  assert.equal(mildBleed.shouldBargeIn, false);

  const userInterrupt = detectVoiceActivity(0.22, 0.02, 'speaking', 1);
  assert.equal(userInterrupt.voiceDetected, true);
  assert.equal(userInterrupt.shouldBargeIn, true);
});

