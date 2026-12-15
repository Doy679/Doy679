// Turns text into SVG path data, so the README images look the same on every
// device without needing Kanit or JetBrains Mono installed.
import opentype from 'opentype.js';
import { readFile, writeFile, mkdir } from 'node:fs/promises';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const CACHE = join(dirname(fileURLToPath(import.meta.url)), '..', '.cache', 'fonts');

// Both families are under the SIL Open Font License. They are downloaded once
// into scripts/.cache (git-ignored) rather than stored in the repo.
const SOURCES = {
  heading: 'https://raw.githubusercontent.com/google/fonts/main/ofl/kanit/Kanit-SemiBold.ttf',
  medium: 'https://raw.githubusercontent.com/google/fonts/main/ofl/kanit/Kanit-Medium.ttf',
  light: 'https://raw.githubusercontent.com/google/fonts/main/ofl/kanit/Kanit-Light.ttf',
  mono: 'https://raw.githubusercontent.com/JetBrains/JetBrainsMono/master/fonts/ttf/JetBrainsMono-Medium.ttf',
};

async function fontBytes(url) {
  const file = join(CACHE, url.split('/').pop());
  try {
    return await readFile(file);
  } catch {
    const response = await fetch(url);
    if (!response.ok) throw new Error(`Could not download ${url}: HTTP ${response.status}`);
    const bytes = Buffer.from(await response.arrayBuffer());
    await mkdir(CACHE, { recursive: true });
    await writeFile(file, bytes);
    return bytes;
  }
}

let loaded;

/** Loads the four font files once: { heading, medium, light, mono }. */
export function loadFonts() {
  loaded ??= Promise.all(
    Object.entries(SOURCES).map(async ([name, url]) => {
      const bytes = await fontBytes(url);
      const font = opentype.parse(bytes.buffer.slice(bytes.byteOffset, bytes.byteOffset + bytes.byteLength));
      return [name, font];
    }),
  ).then(Object.fromEntries);
  return loaded;
}

const round = (n) => Math.round(n * 100) / 100;

/**
 * Outlines `text` with its baseline starting at (0, 0).
 * `tracking` is extra space between letters, in em. Returns { d, width }.
 */
export function outline(font, text, { size, tracking = 0 }) {
  const scale = size / font.unitsPerEm;
  const glyphs = font.stringToGlyphs(text);
  const path = new opentype.Path();
  let x = 0;
  glyphs.forEach((glyph, i) => {
    if (i > 0) x += font.getKerningValue(glyphs[i - 1], glyph) * scale + tracking * size;
    path.extend(glyph.getPath(x, 0, size));
    x += glyph.advanceWidth * scale;
  });
  return { d: path.toPathData(2), width: round(x) };
}
