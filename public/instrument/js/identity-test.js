/*
 * Identity test: one shared style, four token sets.
 *
 * Concept: design tokens. Every style decision (type, spacing, radii,
 * border widths, button shapes, motion) lives once in
 * css/identity-test.css. A theme is only the data below: colour values
 * that get written as CSS custom properties on a stage element. No CSS
 * or layout code ever asks which theme it is in.
 *
 * The one non-colour field is `top`, the cabinet silhouette. It changes
 * the outline path only; stroke, details and proportions stay shared.
 */

export const themes = {
  swiss: {
    label: 'Swiss',
    top: 'flat',
    tokens: {
      'paper': '#f3f2ee', 'paper-2': '#e6e4dd', 'ink': '#111111', 'ink-2': '#57564f',
      'rule': 'rgba(17, 17, 17, 0.14)', 'accent': '#1f3cff', 'accent-ink': '#ffffff',
      'backdrop': '#0b1b78',
    },
    cabinet: {
      'cab-body': '#1f3cff', 'cab-face': '#f3f2ee', 'cab-reel': '#ffffff', 'cab-line': '#111111',
      'cab-knob': '#111111', 'cab-light': '#1f3cff', 'cab-detail': '#111111',
    },
  },
  vegas: {
    label: 'Vegas',
    top: 'arch',
    tokens: {
      'paper': '#f4ead8', 'paper-2': '#e9dbc0', 'ink': '#1c1410', 'ink-2': '#5e4c40',
      'rule': 'rgba(28, 20, 16, 0.15)', 'accent': '#c8102e', 'accent-ink': '#ffffff',
      'backdrop': '#3d0c17',
    },
    cabinet: {
      'cab-body': '#c8102e', 'cab-face': '#f4ead8', 'cab-reel': '#fffaf0', 'cab-line': '#1c1410',
      'cab-knob': '#e0a93b', 'cab-light': '#e0a93b', 'cab-detail': '#1c1410',
    },
  },
  command: {
    label: 'Command',
    top: 'chamfer',
    tokens: {
      'paper': '#12101a', 'paper-2': '#1d1a28', 'ink': '#e8f0d0', 'ink-2': '#a9a5ba',
      'rule': 'rgba(232, 240, 208, 0.16)', 'accent': '#8bdc2f', 'accent-ink': '#12101a',
      'backdrop': '#07050c',
    },
    cabinet: {
      // Hazard orange only as the tiny plate by the tray.
      'cab-body': '#33215a', 'cab-face': '#12101a', 'cab-reel': '#1d1a28', 'cab-line': '#e8f0d0',
      'cab-knob': '#8bdc2f', 'cab-light': '#8bdc2f', 'cab-detail': '#ff6a1a',
    },
  },
  aero: {
    label: 'Aero',
    top: 'round',
    tokens: {
      'paper': '#f2f9ff', 'paper-2': '#ddeefa', 'ink': '#0c2a44', 'ink-2': '#3b5872',
      'rule': 'rgba(12, 42, 68, 0.14)', 'accent': '#0a72cc', 'accent-ink': '#ffffff',
      'backdrop': '#bfe3fb',
    },
    cabinet: {
      'cab-body': '#8fd2f2', 'cab-face': '#f2f9ff', 'cab-reel': '#ffffff', 'cab-line': '#0c2a44',
      'cab-knob': '#3ea92b', 'cab-light': '#0a72cc', 'cab-detail': '#3ea92b',
    },
  },
};

const names = Object.keys(themes);
const swatchTokens = ['paper', 'paper-2', 'ink', 'ink-2', 'accent'];

/* Write one theme's values onto an element as custom properties. */
function paint(el, name) {
  const t = themes[name];
  for (const [k, v] of Object.entries({ ...t.tokens, ...t.cabinet })) el.style.setProperty(`--${k}`, v);
  el.querySelector('.cab-shell').setAttribute('d', silhouette(t.top));
  el.querySelectorAll('[data-swatch]').forEach((s) => {
    s.querySelector('.swatch__hex').textContent = t.tokens[s.dataset.swatch];
  });
  el.querySelector('[data-theme-label]').textContent = t.label;
  const radio = el.querySelector(`input[value="${name}"]`);
  if (radio) radio.checked = true;
}

/* Cabinet outline per silhouette. Same body box (x 40 to 180, y 34 to 262). */
function silhouette(top) {
  const outlines = {
    flat: 'M40 262 V34 H180 V262 Z',
    arch: 'M40 262 V64 A70 50 0 0 1 180 64 V262 Z',
    chamfer: 'M40 246 V52 L58 34 H162 L180 52 V246 L164 262 H56 Z',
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
    <text x="-82" y="158">INDICATORS 4</text><path d="M-82 162 H40 L76 170"/><circle cx="76" cy="170" r="2"/>
    <text x="222" y="56">LEVER</text><path d="M282 60 H226 L210 62"/><circle cx="210" cy="62" r="2"/>
  </g>
</svg>`;

/* One sheet. `group` names its radio group, so every stage has its own. */
function sheetHTML(group, headingId) {
  const radios = names.map((n) => `
      <label class="switcher__opt"><input type="radio" name="${group}" value="${n}"><span>${themes[n].label}</span></label>`).join('');
  const swatches = swatchTokens.map((k) => `
      <li class="swatch" data-swatch="${k}"><span class="swatch__chip" style="background: var(--${k})"></span><span class="swatch__name">${k}</span><span class="swatch__hex"></span></li>`).join('');
  return `
  <article class="sheet" aria-labelledby="${headingId}">
    <header class="sheet__top">
      <span class="label">Eduardo de Souza</span>
      <fieldset class="switcher"><legend class="visually-hidden">Theme</legend>${radios}
      </fieldset>
      <span class="label label--end">Theme <span data-theme-label></span></span>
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
      <ul class="swatches" aria-label="Token swatches">${swatches}
      </ul>
      <span class="label label--end">Case 01 to 04 [TODO]</span>
    </footer>
  </article>`;
}

/* ---------- views ---------- */

const root = document.documentElement;
const compare = document.getElementById('compare');
const switchView = document.getElementById('switch');
const params = new URLSearchParams(location.search);
let current = themes[params.get('theme')] ? params.get('theme') : 'swiss';

// Compare: one stage per theme. Picking a theme inside a tile opens Switch on it.
for (const name of names) {
  const stage = document.createElement('div');
  stage.className = 'stage';
  stage.innerHTML = sheetHTML(`compare-${name}`, `h-${name}`);
  paint(stage, name);
  stage.addEventListener('change', (e) => { current = e.target.value; paint(stage, name); setView('switch', { focus: true }); });
  compare.append(stage);
}

// Switch: one stage, repainted in place.
const live = document.createElement('div');
live.className = 'stage stage--full';
live.innerHTML = sheetHTML('live', 'h-live');
switchView.append(live);
live.addEventListener('change', (e) => setTheme(e.target.value));

function setTheme(name) {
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
  if (!switchView.hidden) p.set('theme', current); else p.set('view', 'compare');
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

// Arrow keys move between themes in Switch. Radios already do this natively,
// so only handle keys that land elsewhere.
document.addEventListener('keydown', (e) => {
  if (switchView.hidden || e.target.matches?.('input[type="radio"]')) return;
  const step = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 }[e.key];
  if (!step || e.altKey || e.ctrlKey || e.metaKey) return;
  e.preventDefault();
  setTheme(names[(names.indexOf(current) + step + names.length) % names.length]);
});

if (params.get('grey') === '1') setGrey(true);
setView(params.has('theme') || params.get('view') === 'switch' ? 'switch' : 'compare');
