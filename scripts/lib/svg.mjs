// The SVG pieces of the README, drawn in the portfolio's own palette
// (rgonzales679.southdream.net): near-black ink, cool white text, and one
// magenta-to-purple-to-orange hairline as the only colour.
import { outline } from './type.mjs';

export const DARK = {
  ink: '#0c0c0c',
  studio: '#141516',
  mist: '#d7e2ea',
  soft: '#aab4bb',
  dim: '#8a949b',
  ghost: '#5f666b',
  edge: '#3a3e41',
  line: '#202224',
  good: '#9be7b4',
};

export const LIGHT = {
  ink: '#f5f6f8',
  mist: '#14181c',
  soft: '#3e464d',
  dim: '#59616a',
  ghost: '#7c838a',
  edge: '#aeb4bb',
  line: '#d3d7dc',
  good: '#146c43',
};

const NS = 'http://www.w3.org/2000/svg';
const EASE = 'cubic-bezier(.2,.7,.2,1)';

const num = (n) => Math.round(n * 100) / 100;
const esc = (s) => s.replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('"', '&quot;');

/** An outlined piece of text placed with its baseline starting at (x, y). */
const put = (shape, x, y, fill) =>
  shape.d ? `<path transform="translate(${num(x)} ${num(y)})" d="${shape.d}" fill="${fill}"/>` : '';

/** Wraps content so that x = 0 is the right edge of the image, whatever its width. */
const fromRight = (content) => `<svg x="100%" overflow="visible">${content}</svg>`;

const hairlineGradient = (id) =>
  `<linearGradient id="${id}" x1="0" y1="0" x2="1" y2="0">` +
  '<stop offset="0" stop-color="#b600a8"/><stop offset=".55" stop-color="#7621b0"/><stop offset="1" stop-color="#be4c00"/>' +
  '</linearGradient>';

const mono = (fonts, text, size = 11.5, tracking = 0.2) =>
  outline(fonts.mono, text.toUpperCase(), { size, tracking });

// ---------------------------------------------------------------------------
// Banner
// ---------------------------------------------------------------------------

const BANNER_HEIGHT = 320;

/**
 * The header card. It has no viewBox: it fills the README column and keeps its
 * text at true size, switching layout with media queries on its own width.
 */
export function banner(fonts) {
  const c = DARK;
  const H = BANNER_HEIGHT;

  const name = (size) => {
    const opt = { size, tracking: -0.045 };
    return {
      ron: outline(fonts.heading, 'Ron', opt),
      dether: outline(fonts.heading, 'dether', opt),
      first: outline(fonts.heading, 'Rondether', opt),
      last: outline(fonts.heading, 'Gonzales', opt),
    };
  };
  // "Ron" is bright and "dether" is muted, as in the portfolio's hero.
  const drawName = (n, x, y1, y2) =>
    put(n.ron, x, y1, c.mist) + put(n.dether, x + n.first.width - n.dether.width, y1, c.ghost) + put(n.last, x, y2, c.mist);

  const status = mono(fonts, 'Available for work', 11, 0.18);
  const pillWidth = num(28 + status.width + 12);
  const pill = (x, y) =>
    `<g transform="translate(${num(x)} ${y})">` +
    `<rect x=".5" y=".5" width="${num(pillWidth - 1)}" height="25" fill="none" stroke="${c.good}" stroke-opacity=".3"/>` +
    `<circle class="ping" cx="15.5" cy="13" r="3.5" fill="${c.good}"/>` +
    `<circle cx="15.5" cy="13" r="3.5" fill="${c.good}"/>` +
    put(status, 28, 17, c.good) +
    '</g>';

  const tools = ['React', 'Next.js', 'TypeScript', 'cPanel', 'DNS', 'SSL'].map((t) => mono(fonts, t, 11.5, 0.18));
  const toolRow = (items, x, y, gap) => {
    let out = '';
    for (const item of items) {
      out += put(item, x, y, c.dim);
      x += item.width + gap;
    }
    return out;
  };

  // ---- wide layout -------------------------------------------------------
  const PAD = 36;
  const big = name(84);
  const tag = mono(fonts, '00 / Profile');
  const place = mono(fonts, 'Mandaue City, Cebu, Philippines');
  const role = outline(fonts.medium, 'Frontend Developer & IT Web Systems.', { size: 21, tracking: -0.02 });
  const tagline = ['I build fast, clean interfaces,', 'and I keep the servers behind', 'them running.'].map((line) =>
    outline(fonts.light, line, { size: 17 }),
  );
  const taglineWidth = Math.max(...tagline.map((line) => line.width));
  const site = mono(fonts, 'rgonzales679.southdream.net', 11, 0.18);

  const wide =
    `<g class="rise d0">${put(tag, PAD, 49, c.soft)}<g class="side">${put(place, PAD + tag.width + 24, 49, c.dim)}</g></g>` +
    fromRight(`<g class="rise d0">${pill(-PAD - pillWidth, 32)}</g>`) +
    `<g class="rise d1">${drawName(big, PAD - 3, 136, 212)}</g>` +
    `<g class="rise d2">${put(role, PAD, 254, c.mist)}</g>` +
    `<g class="rise d3">${toolRow(tools, PAD, 286, 22)}</g>` +
    '<g class="side">' +
    // The animation sets its own transform, so position lives on an outer group.
    fromRight(
      `<g transform="translate(${num(-PAD - taglineWidth)} 0)"><g class="rise d2">` +
        `<rect x="-17" y="96" width="1" height="72" fill="${c.edge}"/>` +
        tagline.map((line, i) => put(line, 0, 114 + i * 25, c.soft)).join('') +
        '</g></g>' +
        `<g transform="translate(${num(-PAD - site.width - 18)} 0)"><g class="rise d3">` +
        put(site, 0, 286, c.dim) +
        `<path transform="translate(${num(site.width + 9)} 277)" d="M.5 8.5 8.5.5M2.5.5h6v6" fill="none" stroke="${c.dim}" stroke-width="1.2"/>` +
        '</g></g>',
    ) +
    '</g>';

  // ---- narrow layout (phones) --------------------------------------------
  const PADN = 20;
  const small = name(54);
  const roleLines = ['Frontend Developer', '& IT Web Systems.'].map((line) =>
    outline(fonts.medium, line, { size: 18, tracking: -0.02 }),
  );

  const narrow =
    `<g class="rise d0">${pill(PADN, 26)}</g>` +
    `<g class="rise d1">${drawName(small, PADN - 2, 116, 165)}</g>` +
    `<g class="rise d2">${roleLines.map((line, i) => put(line, PADN, 202 + i * 24, c.mist)).join('')}</g>` +
    `<g class="rise d3">${toolRow(tools.slice(0, 3), PADN, 262, 18)}${toolRow(tools.slice(3), PADN, 284, 18)}</g>`;

  const label =
    'Rondether Gonzales. Frontend Developer & IT Web Systems. Available for work. Mandaue City, Cebu, Philippines.';

  const css = [
    `.rise{animation:rise .8s ${EASE} both}`,
    '.d1{animation-delay:.08s}.d2{animation-delay:.18s}.d3{animation-delay:.3s}',
    '@keyframes rise{from{opacity:0;transform:translateY(14px)}to{opacity:1;transform:translateY(0)}}',
    `.draw{transform-origin:0 0;animation:draw 1.5s ${EASE} .2s both}`,
    '@keyframes draw{from{transform:scaleX(0)}to{transform:scaleX(1)}}',
    '.sweep{animation:sweep 10s linear 1.5s infinite}',
    '@keyframes sweep{0%{transform:translateX(0) skewX(-16deg)}42%,100%{transform:translateX(170%) skewX(-16deg)}}',
    '.shine{animation:shine 7s ease-in-out 2.2s infinite}',
    '@keyframes shine{0%{transform:translateX(0)}45%,100%{transform:translateX(125%)}}',
    '.ping{transform-box:fill-box;transform-origin:center;animation:ping 2.4s ease-out infinite}',
    '@keyframes ping{0%{transform:scale(1);opacity:.55}70%,100%{transform:scale(3);opacity:0}}',
    '.narrow{display:none}',
    '@media (max-width:739px){.side{display:none}}',
    '@media (max-width:559px){.wide{display:none}.narrow{display:inline}}',
    '@media (prefers-reduced-motion:reduce){.rise,.draw,.sweep,.shine,.ping{animation:none}.sweep,.shine,.ping{display:none}}',
  ].join('');

  return (
    `<svg xmlns="${NS}" width="100%" height="${H}" role="img" aria-label="${esc(label)}">` +
    `<title>${esc(label)}</title>` +
    `<style>${css}</style>` +
    '<defs>' +
    hairlineGradient('g') +
    `<linearGradient id="studio" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${c.studio}"/><stop offset="1" stop-color="${c.ink}"/></linearGradient>` +
    `<radialGradient id="glow" cx=".88" cy="0" r=".75"><stop offset="0" stop-color="${c.mist}" stop-opacity=".13"/><stop offset="1" stop-color="${c.mist}" stop-opacity="0"/></radialGradient>` +
    `<linearGradient id="sweep" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="${c.mist}" stop-opacity="0"/><stop offset=".5" stop-color="${c.mist}" stop-opacity=".06"/><stop offset="1" stop-color="${c.mist}" stop-opacity="0"/></linearGradient>` +
    '<linearGradient id="shine" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#fff" stop-opacity="0"/><stop offset=".5" stop-color="#fff" stop-opacity=".9"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></linearGradient>' +
    '</defs>' +
    // studio backdrop
    '<rect width="100%" height="100%" fill="url(#studio)"/>' +
    '<rect width="100%" height="100%" fill="url(#glow)"/>' +
    '<rect class="sweep" x="-35%" width="30%" height="100%" fill="url(#sweep)"/>' +
    // frame and crop marks
    `<rect width="100%" height="1" fill="${c.line}"/><rect width="1" height="100%" fill="${c.line}"/>` +
    fromRight(`<rect x="-1" width="1" height="${H}" fill="${c.line}"/>`) +
    `<path d="M12 22V12h10M12 ${H - 22}v10h10" fill="none" stroke="${c.edge}"/>` +
    fromRight(`<path d="M-12 22V12h-10M-12 ${H - 22}v10h-10" fill="none" stroke="${c.edge}"/>`) +
    // content
    `<g class="wide">${wide}</g>` +
    `<g class="narrow">${narrow}</g>` +
    // the portfolio's gradient hairline
    `<rect class="draw" y="${H - 2}" width="100%" height="2" fill="url(#g)"/>` +
    `<rect class="shine" x="-16%" y="${H - 2}" width="14%" height="2" fill="url(#shine)"/>` +
    '</svg>\n'
  );
}

// ---------------------------------------------------------------------------
// Section labels
// ---------------------------------------------------------------------------

/**
 * A full-width section heading: "02 — PROJECTS" on the left, a short note on
 * the right, and the gradient hairline underneath. `theme` is 'dark' or 'light'.
 */
export function sectionLabel(fonts, { number, title, note, theme }) {
  const c = theme === 'dark' ? DARK : LIGHT;
  const label = `${number} — ${title}`;
  const whole = mono(fonts, label, 13);
  const prefix = mono(fonts, `${number} —`, 13);
  const heading = mono(fonts, title, 13);
  const aside = mono(fonts, note, 11.5);

  const css =
    `.draw{transform-origin:0 0;animation:draw 1.2s ${EASE} .15s both}` +
    '@keyframes draw{from{transform:scaleX(0)}to{transform:scaleX(1)}}' +
    '@media (prefers-reduced-motion:reduce){.draw{animation:none}}';

  return (
    `<svg xmlns="${NS}" width="100%" height="44" role="img" aria-label="${esc(label)}">` +
    `<title>${esc(label)}</title>` +
    `<style>${css}</style>` +
    `<defs>${hairlineGradient('g')}</defs>` +
    put(prefix, 0, 27, c.dim) +
    put(heading, whole.width - heading.width, 27, c.mist) +
    fromRight(put(aside, -aside.width, 27, c.dim)) +
    `<rect y="42" width="100%" height="1" fill="${c.line}"/>` +
    '<rect class="draw" y="42" width="100%" height="1" fill="url(#g)"/>' +
    '</svg>\n'
  );
}

// ---------------------------------------------------------------------------
// Hairline and buttons
// ---------------------------------------------------------------------------

/** The gradient rule on its own, stretched to whatever width it is given. */
export function hairline() {
  return (
    `<svg xmlns="${NS}" width="100%" height="2" role="img" aria-label="Divider">` +
    '<title>Divider</title>' +
    `<defs>${hairlineGradient('g')}</defs>` +
    '<rect width="100%" height="2" fill="url(#g)"/>' +
    '</svg>\n'
  );
}

const ICONS = {
  out: 'M.5 8.5 8.5.5M2.5.5h6v6', // arrow up-right: opens another site
  down: 'M4.5 0v8M1 4.75 4.5 8.25 8 4.75', // arrow down: a file download
  mail: 'M0 4.5h8.5M5 1l3.5 3.5L5 8', // arrow right: starts an email
};

/**
 * A square-cornered button like the portfolio's. 'primary' is light on dark
 * pages and still visible on white; 'secondary' is the dark outlined one.
 */
export function button(fonts, { label, kind = 'secondary', icon = 'out' }) {
  const text = outline(fonts.medium, label, { size: 14.5, tracking: -0.01 });
  const width = Math.ceil(18 + text.width + 10 + 9 + 18);
  const primary = kind === 'primary';
  const fill = primary ? DARK.mist : DARK.ink;
  const stroke = primary ? LIGHT.edge : DARK.edge;
  const ink = primary ? DARK.ink : DARK.mist;

  return (
    `<svg xmlns="${NS}" width="${width}" height="40" viewBox="0 0 ${width} 40" role="img" aria-label="${esc(label)}">` +
    `<title>${esc(label)}</title>` +
    `<rect x=".5" y=".5" width="${width - 1}" height="39" fill="${fill}" stroke="${stroke}"/>` +
    put(text, 18, 25, ink) +
    `<path transform="translate(${num(18 + text.width + 10)} 15.5)" d="${ICONS[icon]}" fill="none" stroke="${ink}" stroke-width="1.3"/>` +
    '</svg>\n'
  );
}
