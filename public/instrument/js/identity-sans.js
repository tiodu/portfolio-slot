/*
 * Identity directions: three candidate identities, side by side.
 *
 * Concept: design tokens. Layout, spacing, radii and the cabinet drawing
 * live once in css/identity-sans.css. A direction is only the data below:
 * a font pairing and a palette, written as CSS custom properties on a
 * stage element. Whichever direction wins becomes the single token set.
 */

export const directions = {
  locked: {
    label: 'Locked',
    pitch: 'The pick: Volt colours with Arcade type. Sand paper, ink, volt yellow-green, ultramarine for links and detail.',
    fonts: 'Unbounded 800 + Hanken Grotesk',
    top: 'flat',
    tokens: {
      'font-display': '"Unbounded", "Arial Black", sans-serif',
      'font-body': '"Hanken Grotesk", system-ui, sans-serif',
      'hl-weight': '800', 'hl-stretch': '100%', 'hl-track': '-0.03em', 'hl-lead': '0.92',
      'hl-size': '16.4cqi', 'hl-size-wide': '7.2cqi', 'body-stretch': '100%',
      'paper': '#f2f0ea', 'paper-2': '#e4e0d5', 'ink': '#121212', 'ink-2': '#57544c',
      'rule': 'rgba(18, 18, 18, 0.11)', 'accent': '#d7ff3a', 'accent-ink': '#121212', 'accent-edge': '#121212',
      'backdrop': '#161616',
      'pop-1': '#d7ff3a', 'pop-2': '#2b3dff', 'pop-3': '#121212',
    },
    cabinet: {
      'cab-body': '#2b3dff', 'cab-face': '#f2f0ea', 'cab-reel': '#ffffff', 'cab-line': '#121212',
      'cab-knob': '#d7ff3a', 'cab-light': '#d7ff3a', 'cab-marquee': '#d7ff3a', 'cab-detail': '#d7ff3a',
    },
    swatches: { paper: 'Sand', ink: 'Ink', 'pop-1': 'Volt', 'pop-2': 'Ultramarine' },
  },
  volt: {
    label: 'Volt',
    pitch: 'Calm and wide, Ramp-style restraint: one family, medium weight. Sand paper, ink, a volt yellow-green and one ultramarine.',
    fonts: 'Archivo Expanded 560 + Archivo',
    top: 'flat',
    tokens: {
      'font-display': '"Archivo", "Arial Black", sans-serif',
      'font-body': '"Archivo", system-ui, sans-serif',
      'hl-weight': '560', 'hl-stretch': '125%', 'hl-track': '-0.035em', 'hl-lead': '0.88',
      'hl-size': '19cqi', 'hl-size-wide': '8.4cqi', 'body-stretch': '100%',
      'paper': '#f2f0ea', 'paper-2': '#e4e0d5', 'ink': '#121212', 'ink-2': '#57544c',
      'rule': 'rgba(18, 18, 18, 0.11)', 'accent': '#d7ff3a', 'accent-ink': '#121212', 'accent-edge': '#121212',
      'backdrop': '#161616',
      'pop-1': '#d7ff3a', 'pop-2': '#2b3dff', 'pop-3': '#121212',
    },
    cabinet: {
      'cab-body': '#2b3dff', 'cab-face': '#f2f0ea', 'cab-reel': '#ffffff', 'cab-line': '#121212',
      'cab-knob': '#d7ff3a', 'cab-light': '#d7ff3a', 'cab-marquee': '#d7ff3a', 'cab-detail': '#d7ff3a',
    },
    swatches: { paper: 'Sand', ink: 'Ink', 'pop-1': 'Volt', 'pop-2': 'Ultramarine' },
  },
  arcade: {
    label: 'Arcade',
    pitch: 'A wide, rounded display face that reads as play. Warm white, aubergine ink, tangerine, bubblegum and cobalt.',
    fonts: 'Unbounded 800 + Hanken Grotesk',
    top: 'arch',
    tokens: {
      'font-display': '"Unbounded", "Arial Black", sans-serif',
      'font-body': '"Hanken Grotesk", system-ui, sans-serif',
      'hl-weight': '800', 'hl-stretch': '100%', 'hl-track': '-0.03em', 'hl-lead': '0.92',
      'hl-size': '16.4cqi', 'hl-size-wide': '7.2cqi', 'body-stretch': '100%',
      'paper': '#fff8f1', 'paper-2': '#ffe9d6', 'ink': '#1a1033', 'ink-2': '#5b5272',
      'rule': 'rgba(26, 16, 51, 0.10)', 'accent': '#ff5a1f', 'accent-ink': '#1a1033', 'accent-edge': '#ff5a1f',
      'backdrop': '#2a3dff',
      'pop-1': '#ff5a1f', 'pop-2': '#ff9fd6', 'pop-3': '#2a3dff',
    },
    cabinet: {
      'cab-body': '#ff5a1f', 'cab-face': '#fff8f1', 'cab-reel': '#ffffff', 'cab-line': '#1a1033',
      'cab-knob': '#ff9fd6', 'cab-light': '#2a3dff', 'cab-marquee': '#ff9fd6', 'cab-detail': '#2a3dff',
    },
    swatches: { paper: 'Warm white', ink: 'Aubergine', 'pop-1': 'Tangerine', 'pop-2': 'Bubblegum', 'pop-3': 'Cobalt' },
  },
  cobalt: {
    label: 'Cobalt',
    pitch: 'Near-monochrome frame, colour only in the objects. Cool white, navy ink, electric cobalt, one coral spark.',
    fonts: 'Funnel Display 800 + Funnel Sans',
    top: 'round',
    tokens: {
      'font-display': '"Funnel Display", "Arial Black", sans-serif',
      'font-body': '"Funnel Sans", system-ui, sans-serif',
      'hl-weight': '800', 'hl-stretch': '100%', 'hl-track': '-0.035em', 'hl-lead': '0.84',
      'hl-size': '24cqi', 'hl-size-wide': '10cqi', 'body-stretch': '100%',
      'paper': '#f7f7f5', 'paper-2': '#e8e9ee', 'ink': '#0b1030', 'ink-2': '#4d5270',
      'rule': 'rgba(11, 16, 48, 0.09)', 'accent': '#1f40ed', 'accent-ink': '#ffffff', 'accent-edge': '#1f40ed',
      'backdrop': '#dde1ee',
      'pop-1': '#1f40ed', 'pop-2': '#ff6a4d', 'pop-3': '#b9c7ff',
    },
    cabinet: {
      'cab-body': '#1f40ed', 'cab-face': '#f7f7f5', 'cab-reel': '#ffffff', 'cab-line': '#0b1030',
      'cab-knob': '#ff6a4d', 'cab-light': '#b9c7ff', 'cab-marquee': '#b9c7ff', 'cab-detail': '#ff6a4d',
    },
    swatches: { paper: 'Cool white', ink: 'Navy', 'pop-1': 'Cobalt', 'pop-2': 'Coral', 'pop-3': 'Ice' },
  },
};

const names = Object.keys(directions);

/* ---------- contrast (WCAG 2) ---------- */
function lum(hex) {
  const c = hex.match(/\w\w/g).map((h) => parseInt(h, 16) / 255)
    .map((v) => (v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4));
  return 0.2126 * c[0] + 0.7152 * c[1] + 0.0722 * c[2];
}
export function ratio(a, b) {
  const [hi, lo] = [lum(a), lum(b)].sort((x, y) => y - x);
  return (hi + 0.05) / (lo + 0.05);
}

/* Write one direction's values onto an element as custom properties. */
function paint(el, name) {
  const d = directions[name];
  for (const [k, v] of Object.entries({ ...d.tokens, ...d.cabinet })) el.style.setProperty(`--${k}`, v);
  el.querySelector('.cab-shell').setAttribute('d', silhouette(d.top));
  el.querySelector('[data-name]').textContent = d.label;
  el.querySelector('[data-fonts]').textContent = d.fonts;
  el.querySelector('[data-pitch]').textContent = d.pitch;
  el.querySelector('.swatches').innerHTML = Object.entries(d.swatches).map(([k, label]) => `
      <li class="swatch"><span class="swatch__chip" style="background: var(--${k})"></span><span class="swatch__name">${label}</span><span class="swatch__hex">${d.tokens[k]}</span></li>`).join('');
  const t = d.tokens;
  el.querySelector('[data-contrast]').textContent =
    `Ink ${ratio(t.ink, t.paper).toFixed(1)}:1 · Body ${ratio(t['ink-2'], t.paper).toFixed(1)}:1 · Button ${ratio(t['accent-ink'], t.accent).toFixed(1)}:1`;
  const radio = el.querySelector(`input[value="${name}"]`);
  if (radio) radio.checked = true;
}

function silhouette(top) {
  const outlines = {
    flat: 'M40 262 V34 H180 V262 Z',
    arch: 'M40 262 V64 A70 50 0 0 1 180 64 V262 Z',
    round: 'M40 236 V60 A26 26 0 0 1 66 34 H154 A26 26 0 0 1 180 60 V236 A26 26 0 0 1 154 262 H66 A26 26 0 0 1 40 236 Z',
  };
  return outlines[top] ?? outlines.flat;
}

const cabinetSVG = () => `
<svg class="cab" viewBox="-84 0 368 292" role="img" aria-label="Flat cabinet placeholder: three reel windows, a lever and four indicators">
  <rect class="cab-base" x="30" y="262" width="160" height="12" rx="2"/>
  <rect class="cab-mount" x="180" y="138" width="12" height="24" rx="2"/>
  <line class="cab-rod" x1="200" y1="150" x2="200" y2="70"/>
  <line class="cab-arm" x1="192" y1="150" x2="200" y2="150"/>
  <circle class="cab-knob" cx="200" cy="62" r="10"/>
  <path class="cab-shell" d=""/>
  <rect class="cab-marquee" x="58" y="44" width="104" height="18" rx="3"/>
  <rect class="cab-face" x="52" y="74" width="116" height="160" rx="6"/>
  <rect class="cab-window" x="62" y="88" width="96" height="62" rx="4"/>
  <rect class="cab-reel" x="66" y="92" width="28" height="54" rx="2"/>
  <rect class="cab-reel" x="96" y="92" width="28" height="54" rx="2"/>
  <rect class="cab-reel" x="126" y="92" width="28" height="54" rx="2"/>
  <circle class="cab-glyph" cx="80" cy="119" r="7"/>
  <path class="cab-glyph" d="M110 111 L118 126 H102 Z"/>
  <rect class="cab-glyph" x="133" y="112" width="14" height="14"/>
  <line class="cab-payline" x1="62" y1="119" x2="158" y2="119"/>
  <circle class="cab-light" cx="80" cy="170" r="5"/>
  <circle class="cab-light" cx="100" cy="170" r="5"/>
  <circle class="cab-light" cx="120" cy="170" r="5"/>
  <circle class="cab-light" cx="140" cy="170" r="5"/>
  <rect class="cab-tray" x="80" y="196" width="60" height="24" rx="3"/>
  <rect class="cab-detail" x="62" y="200" width="10" height="16" rx="1"/>
  <g class="cab-leaders" aria-hidden="true">
    <text x="-82" y="97">REEL WINDOW</text><path d="M-82 102 H30 L62 112"/><circle cx="62" cy="112" r="2"/>
    <text x="-82" y="158">INDICATORS</text><path d="M-82 162 H40 L76 170"/><circle cx="76" cy="170" r="2"/>
    <text x="222" y="56">LEVER</text><path d="M282 60 H226 L210 62"/><circle cx="210" cy="62" r="2"/>
  </g>
</svg>`;

function sheetHTML(group, headingId) {
  const radios = names.map((n) => `
      <label class="switcher__opt"><input type="radio" name="${group}" value="${n}"><span>${directions[n].label}</span></label>`).join('');
  return `
  <article class="sheet" aria-labelledby="${headingId}">
    <header class="sheet__top">
      <span class="label">Eduardo de Souza</span>
      <fieldset class="switcher"><legend class="visually-hidden">Direction</legend>${radios}
      </fieldset>
    </header>
    <div class="sheet__main">
      <h2 class="headline" id="${headingId}">Ideas<br>into<br>play</h2>
      <figure class="sheet__cab">${cabinetSVG()}</figure>
      <div class="intro">
        <p class="body">Product design and front-end work, built as a small machine. Pull the lever and land on a case study.</p>
        <div class="actions">
          <button type="button" class="btn btn--primary">Pull the lever</button>
          <button type="button" class="btn">See all work</button>
        </div>
      </div>
    </div>
    <footer class="sheet__foot">
      <div class="meta">
        <p class="meta__name"><span data-name></span> <span class="label" data-fonts></span></p>
        <p class="meta__pitch" data-pitch></p>
        <p class="label" data-contrast></p>
      </div>
      <ul class="swatches" aria-label="Palette"></ul>
    </footer>
  </article>`;
}

/* ---------- views ---------- */

const root = document.documentElement;
const compare = document.getElementById('compare');
const switchView = document.getElementById('switch');
const params = new URLSearchParams(location.search);
let current = directions[params.get('direction')] ? params.get('direction') : 'locked';

for (const name of names) {
  const stage = document.createElement('div');
  stage.className = 'stage';
  stage.innerHTML = sheetHTML(`compare-${name}`, `h-${name}`);
  paint(stage, name);
  stage.addEventListener('change', (e) => { current = e.target.value; paint(stage, name); setView('switch', { focus: true }); });
  compare.append(stage);
}

const live = document.createElement('div');
live.className = 'stage stage--full';
live.innerHTML = sheetHTML('live', 'h-live');
switchView.append(live);
live.addEventListener('change', (e) => setDirection(e.target.value));

function setDirection(name) {
  current = name;
  paint(live, name);
  syncURL();
}

function setView(view, { focus = false } = {}) {
  compare.hidden = view !== 'compare';
  switchView.hidden = view !== 'switch';
  document.querySelectorAll('[data-view]').forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.view === view)));
  if (view === 'switch') paint(live, current);
  syncURL();
  if (focus && view === 'switch') live.querySelector(`input[value="${current}"]`).focus();
}

function syncURL() {
  const p = new URLSearchParams();
  if (!switchView.hidden) p.set('direction', current); else p.set('view', 'compare');
  if (root.classList.contains('is-grey')) p.set('grey', '1');
  history.replaceState(null, '', `?${p}`);
}

document.querySelectorAll('[data-view]').forEach((b) => b.addEventListener('click', () => setView(b.dataset.view)));

const grey = document.getElementById('grey');
function setGrey(on) {
  root.classList.toggle('is-grey', on);
  grey.setAttribute('aria-pressed', String(on));
  syncURL();
}
grey.addEventListener('click', () => setGrey(!root.classList.contains('is-grey')));

document.addEventListener('keydown', (e) => {
  if (switchView.hidden || e.target.matches?.('input[type="radio"]')) return;
  const step = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 }[e.key];
  if (!step || e.altKey || e.ctrlKey || e.metaKey) return;
  e.preventDefault();
  setDirection(names[(names.indexOf(current) + step + names.length) % names.length]);
});

if (params.get('grey') === '1') setGrey(true);
setView(params.has('direction') || params.get('view') === 'switch' ? 'switch' : 'compare');
