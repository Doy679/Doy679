import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { mkdtemp, readFile, rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { XMLValidator } from 'fast-xml-parser';

const repoRoot = join(dirname(fileURLToPath(import.meta.url)), '..', '..');
const SECTIONS = ['overview', 'projects', 'experience', 'stack', 'services', 'github', 'contact'];
const BUTTONS = ['portfolio', 'resume', 'email', 'linkedin', 'facebook', 'instagram', 'follow'];

let outDir;
let files; // paths relative to outDir, with forward slashes
const svg = new Map(); // relative path -> file text

before(async () => {
  const { build } = await import('../build-assets.mjs');
  outDir = await mkdtemp(join(tmpdir(), 'readme-assets-'));
  files = await build({ outDir });
  for (const file of files) svg.set(file, await readFile(join(outDir, file), 'utf8'));
});

after(async () => {
  if (outDir) await rm(outDir, { recursive: true, force: true });
});

test('build() writes the banner, the hairline, each section label in two themes, and the buttons', () => {
  const expected = [
    'banner.svg',
    'hairline.svg',
    ...SECTIONS.flatMap((name, i) => {
      const n = String(i + 1).padStart(2, '0');
      return [`sections/${n}-${name}-dark.svg`, `sections/${n}-${name}-light.svg`];
    }),
    ...BUTTONS.map((name) => `buttons/${name}.svg`),
  ];
  assert.deepEqual([...files].sort(), expected.sort());
});

test('every SVG is well-formed XML', () => {
  for (const [file, text] of svg) {
    const result = XMLValidator.validate(text);
    assert.equal(result, true, `${file}: ${JSON.stringify(result.err)}`);
  }
});

test('no SVG needs an installed font or an outside file', () => {
  for (const [file, text] of svg) {
    assert.doesNotMatch(text, /<text[\s>]/, `${file} has live text, which depends on the viewer's fonts`);
    assert.doesNotMatch(text, /font-family/, `${file} names a font`);
    assert.doesNotMatch(text, /<(script|image|foreignObject)[\s>]/, `${file} uses an element GitHub blocks`);
    const outside = text.replaceAll('http://www.w3.org/2000/svg', '').match(/https?:\/\/|url\(\s*['"]?(?!#)/);
    assert.equal(outside, null, `${file} points outside itself`);
  }
});

test('every SVG tells screen readers what it shows', () => {
  for (const [file, text] of svg) {
    assert.match(text, /<svg[^>]*\srole="img"/, `${file} is missing role="img"`);
    assert.match(text, /<title>[^<]+<\/title>/, `${file} is missing a <title>`);
  }
});

test('every animated SVG stands still when reduced motion is requested', () => {
  const animated = [...svg].filter(([, text]) => text.includes('@keyframes'));
  assert.ok(animated.some(([file]) => file === 'banner.svg'), 'the banner should be animated');
  for (const [file, text] of animated) {
    assert.match(text, /@media\s*\(prefers-reduced-motion:\s*reduce\)/, `${file} ignores reduced motion`);
  }
});

test('the banner and section labels are fluid, so their text keeps its size on phones', () => {
  const fluid = [...svg].filter(([file]) => file === 'banner.svg' || file.startsWith('sections/'));
  assert.equal(fluid.length, 1 + SECTIONS.length * 2);
  for (const [file, text] of fluid) {
    const root = text.match(/<svg[^>]*>/)[0];
    assert.match(root, /\swidth="100%"/, `${file} should fill the column`);
    assert.match(root, /\sheight="\d+"/, `${file} should have a fixed pixel height`);
    assert.doesNotMatch(root, /viewBox/, `${file} has a viewBox, which would shrink its text on phones`);
  }
});

test('the banner switches to a narrow layout with a media query', () => {
  assert.match(svg.get('banner.svg'), /@media\s*\(max-width:\s*\d+px\)/);
});

test('the dark and light label of a section differ only in colour', () => {
  const strip = (text) => text.replace(/#[0-9a-f]{3,8}\b/gi, '#');
  for (const [file, text] of svg) {
    if (!file.endsWith('-dark.svg')) continue;
    const light = svg.get(file.replace('-dark.svg', '-light.svg'));
    assert.notEqual(text, light, `${file} is identical to its light version`);
    assert.equal(strip(text), strip(light), `${file} differs from its light version in more than colour`);
  }
});

test('the files in assets/ match what the generator produces', async () => {
  for (const [file, text] of svg) {
    const committed = await readFile(join(repoRoot, 'assets', file), 'utf8').catch(() => null);
    assert.equal(committed, text, `assets/${file} is missing or stale; run "npm run build" in scripts/`);
  }
});
