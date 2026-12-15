import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFile, access } from 'node:fs/promises';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const repoRoot = join(dirname(fileURLToPath(import.meta.url)), '..', '..');
const readme = await readFile(join(repoRoot, 'README.md'), 'utf8');

const SECTIONS = ['overview', 'projects', 'experience', 'stack', 'services', 'github', 'contact'];

const LIVE_SITES = [
  'https://www.byahero.org/',
  'https://www.artingredientconcepts.com/',
  'https://graphicmate.southdream.net/login',
  'https://capitalhomemortgage.com/',
  'https://redrivermodularhomes.com/',
  'https://vicoyphotography.vercel.app/',
  'https://fonuscebu.vercel.app/',
  'https://capstone-grading-system.vercel.app/account/login',
  'https://decodetheculture.vercel.app/',
  'https://crm-system-seven-delta.vercel.app/login',
];

/** Every image path in the README that is a file in this repo (not a web address). */
function localImages(markdown) {
  const found = new Set();
  for (const [, value] of markdown.matchAll(/\s(?:src|srcset)="([^"]+)"/g)) found.add(value);
  for (const [, value] of markdown.matchAll(/!\[[^\]]*\]\(([^)\s]+)/g)) found.add(value);
  return [...found].filter((value) => !/^(https?:|data:)/.test(value));
}

test('every local image the README points at exists', async () => {
  const images = localImages(readme);
  assert.ok(images.length > 10, `expected the README to use local images, found ${images.length}`);
  for (const image of images) {
    await assert.doesNotReject(access(join(repoRoot, image)), `missing file: ${image}`);
  }
});

test('keeps the Kisuke GIF and the quote', () => {
  assert.match(readme, /<img src="\.\/kisuke\.gif"/);
  assert.ok(readme.includes('"Every expert was once a beginner."'));
});

test('does not use the two widget services that return errors', () => {
  assert.doesNotMatch(readme, /github-profile-trophy|github-readme-activity-graph/);
});

test('does not publish the phone number', () => {
  assert.doesNotMatch(readme, /985[\s-]?906[\s-]?5880/);
});

test('links all ten portfolio projects to their live sites', () => {
  for (const site of LIVE_SITES) {
    assert.ok(readme.includes(`href="${site}"`), `no link to ${site}`);
  }
});

test('every section label comes in a dark and a light version', () => {
  SECTIONS.forEach((name, i) => {
    const n = String(i + 1).padStart(2, '0');
    assert.ok(
      readme.includes(`srcset="assets/sections/${n}-${name}-dark.svg"`),
      `${name}: no dark label for GitHub's dark theme`,
    );
    assert.ok(readme.includes(`src="assets/sections/${n}-${name}-light.svg"`), `${name}: no light label`);
  });
});

test('every in-page link has a matching anchor', () => {
  const targets = [...readme.matchAll(/href="#([^"]+)"/g)].map(([, id]) => id);
  assert.ok(targets.length >= SECTIONS.length, 'expected a link to each section');
  for (const id of targets) {
    assert.match(readme, new RegExp(`<a name="${id}"></a>`), `nothing is named "${id}"`);
  }
});

test('uses the contact links from the portfolio', () => {
  for (const link of [
    'https://rgonzales679.southdream.net',
    'https://rgonzales679.southdream.net/cv.pdf',
    'mailto:gonzalesrondether86@gmail.com',
    'https://www.linkedin.com/in/ron-dether-gonzales-6551942b8/',
    'https://www.instagram.com/Esmering.doy',
    'https://github.com/Doy679',
  ]) {
    assert.ok(readme.includes(`href="${link}"`), `no link to ${link}`);
  }
});
