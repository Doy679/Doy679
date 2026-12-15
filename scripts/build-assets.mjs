// Draws the README's banner, section labels and buttons into ../assets.
//
//   cd scripts
//   npm install
//   npm run build     (then "npm test" to check the result)
//
// To change a label or add a button, edit the lists below and run it again.
import { mkdir, writeFile } from 'node:fs/promises';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { loadFonts } from './lib/type.mjs';
import { banner, button, hairline, sectionLabel } from './lib/svg.mjs';

const here = dirname(fileURLToPath(import.meta.url));

// name: the file name, title: what the label says, note: the small text on the right.
const SECTIONS = [
  { name: 'overview', title: 'Overview', note: 'Mandaue City, Cebu' },
  { name: 'projects', title: 'Projects', note: '10 projects' },
  { name: 'experience', title: 'Experience', note: '2020 — Present' },
  { name: 'stack', title: 'Stack', note: '27 tools' },
  { name: 'services', title: 'Services', note: 'What I can take on' },
  { name: 'github', title: 'GitHub', note: '@Doy679' },
  { name: 'contact', title: 'Contact', note: 'Available for work' },
];

const BUTTONS = [
  { name: 'portfolio', label: 'View portfolio', kind: 'primary' },
  { name: 'resume', label: 'Resume', icon: 'down' },
  { name: 'email', label: 'Email me', icon: 'mail' },
  { name: 'linkedin', label: 'LinkedIn' },
  { name: 'facebook', label: 'Facebook' },
  { name: 'instagram', label: 'Instagram' },
  { name: 'follow', label: 'Follow me on GitHub', kind: 'primary' },
];

/** Writes every asset into `outDir` and returns their paths relative to it. */
export async function build({ outDir = join(here, '..', 'assets') } = {}) {
  const fonts = await loadFonts();
  const files = { 'banner.svg': banner(fonts), 'hairline.svg': hairline() };

  SECTIONS.forEach(({ name, title, note }, i) => {
    const number = String(i + 1).padStart(2, '0');
    for (const theme of ['dark', 'light']) {
      files[`sections/${number}-${name}-${theme}.svg`] = sectionLabel(fonts, { number, title, note, theme });
    }
  });

  for (const { name, ...options } of BUTTONS) files[`buttons/${name}.svg`] = button(fonts, options);

  for (const [file, content] of Object.entries(files)) {
    const target = join(outDir, file);
    await mkdir(dirname(target), { recursive: true });
    await writeFile(target, content);
  }
  return Object.keys(files);
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const files = await build();
  console.log(`Wrote ${files.length} files to assets/`);
}
