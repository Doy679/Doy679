import { test } from 'node:test';
import assert from 'node:assert/strict';

const near = (actual, expected, tolerance, label) =>
  assert.ok(
    Math.abs(actual - expected) <= tolerance,
    `${label}: expected about ${expected}, got ${actual}`,
  );

test('outline() turns a word into path data with a positive width', async () => {
  const { loadFonts, outline } = await import('../lib/type.mjs');
  const fonts = await loadFonts();

  const { d, width } = outline(fonts.heading, 'Gonzales', { size: 76 });

  assert.match(d, /^M-?[\d.]/, 'path data should start with a move command');
  assert.ok(width > 76, `an 8-letter word at 76px should be wider than one em, got ${width}`);
});

test('outline() width grows in step with the font size', async () => {
  const { loadFonts, outline } = await import('../lib/type.mjs');
  const fonts = await loadFonts();

  const small = outline(fonts.mono, 'PROJECTS', { size: 12 });
  const large = outline(fonts.mono, 'PROJECTS', { size: 24 });

  near(large.width, small.width * 2, 0.05, 'doubling the size');
});

test('outline() tracking adds space between letters but not after the last one', async () => {
  const { loadFonts, outline } = await import('../lib/type.mjs');
  const fonts = await loadFonts();

  const tight = outline(fonts.mono, 'STACK', { size: 10 });
  const loose = outline(fonts.mono, 'STACK', { size: 10, tracking: 0.2 });

  // 5 letters have 4 gaps; each gap gains 0.2em = 2px at 10px.
  near(loose.width - tight.width, 8, 0.05, 'extra width from tracking');
});

test('outline() of an empty string is an empty shape', async () => {
  const { loadFonts, outline } = await import('../lib/type.mjs');
  const fonts = await loadFonts();

  assert.deepEqual(outline(fonts.heading, '', { size: 40 }), { d: '', width: 0 });
});
