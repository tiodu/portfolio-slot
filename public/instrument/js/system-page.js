/*
 * system.html: the design system, documented by the site itself.
 * Tokens come from the CSS (live-tokens.js), components from home.html,
 * and only the notes (system-notes.js) are written for this page.
 */
import { applyMotionTokens } from './tokens.js';
import { markCurrentPage, initThemeToggle, onThemeChange } from './icon-bar.js';
import { installModes, known, swapped } from './live-tokens.js';
import { colours, type, space, eases, durations } from './system-notes.js';
import { renderColumnIndex } from './views/column-index.js';

const $ = (s, el = document) => el.querySelector(s);
const $$ = (s, el = document) => [...el.querySelectorAll(s)];
const MODES = ['light', 'dark'];
const reduced = matchMedia('(prefers-reduced-motion: reduce)');
const rootVar = (name) => getComputedStyle(document.documentElement).getPropertyValue(name).trim();

applyMotionTokens();
installModes();
$('[data-swap-count]').textContent = swapped();

// ---------------------------------------------------------------- colour
const swatch = (mode, value) => `<span class="sys-swatch" data-mode="${mode}"><span style="background:${value}"></span></span>`;

function renderColours(key) {
  $(`[data-colours="${key}"]`).innerHTML = colours[key].filter(([name]) => known(name)).map(([name, note, fallback]) => {
    const value = fallback ? `var(${name}, var(${fallback}))` : `var(${name})`;
    return `<li class="sys-row sys-colour">
      <span class="sys-swatches" aria-hidden="true">${MODES.map((m) => swatch(m, value)).join('')}</span>
      <span class="sys-text"><code>${name}</code><span class="sys-what">${note}</span></span>
      <span class="sys-values">${MODES.map((m) => `<span><span class="sr-only">${m}: </span><span data-value="${m}"></span></span>`).join('')}</span>
    </li>`;
  }).join('');
  $$(`[data-colours="${key}"] .sys-row`).forEach((row) => MODES.forEach((m) => {
    const css = getComputedStyle($(`[data-mode="${m}"] > span`, row)).backgroundColor;
    $(`[data-value="${m}"]`, row).textContent = hex(css);
  }));
}

/* rgb(20, 20, 20) reads better as #141414. Alpha becomes a percentage. */
function hex(css) {
  const n = css.match(/[\d.]+/g)?.map(Number) ?? [];
  if (!css.startsWith('rgb') || n.length < 3) return css;
  const h = `#${n.slice(0, 3).map((v) => Math.round(v).toString(16).padStart(2, '0')).join('')}`;
  return n.length > 3 && n[3] < 1 ? `${h} ${Math.round(n[3] * 100)}%` : h;
}

// ------------------------------------------------------ type and spacing
const px = (v) => `${Math.round(v * 10) / 10}px`;

function renderType() {
  $('[data-type]').innerHTML = type.map(([name, sample, cls, note, tokens]) => {
    tokens.split(', ').forEach(known);
    return `<li class="sys-row sys-type">
      <p class="${cls} sys-sample" aria-hidden="true">${sample}</p>
      <span class="sys-text"><span>${name}</span><span class="sys-what">${note}</span><code class="sys-uses">${tokens}</code></span>
      <span class="sys-values" data-measure></span>
    </li>`;
  }).join('');
}

function renderSpace(key) {
  $(`[data-space="${key}"]`).innerHTML = space[key].filter(([name]) => known(name)).map(([name, note]) => `
    <li class="sys-row">
      <span class="sys-text"><code>${name}</code><span class="sys-what">${note}</span></span>
      <span class="sys-values" data-length="${name}"></span>
      ${key === 'steps' ? `<span class="sys-bar" aria-hidden="true"><span style="width:var(${name})"></span></span>` : ''}
    </li>`).join('');
}

/* Sizes that follow the window are measured again when it changes. */
function measure() {
  $$('.sys-type').forEach((row) => {
    const cs = getComputedStyle($('.sys-sample', row));
    $('[data-measure]', row).textContent = `${px(parseFloat(cs.fontSize))} / ${cs.fontWeight}`;
  });
  const ruler = document.body.appendChild(Object.assign(document.createElement('div'), { className: 'sys-ruler' }));
  $$('[data-length]').forEach((el) => {
    ruler.style.width = `var(${el.dataset.length})`;
    el.textContent = px(ruler.getBoundingClientRect().width);
  });
  ruler.remove();
}

// ---------------------------------------------------------------- motion
function curve(value) {
  const [x1, y1, x2, y2] = value.match(/-?[\d.]+/g).map(Number);
  const p = (x, y) => `${2 + x * 44} ${46 - y * 44}`;
  return `<svg class="sys-curve" viewBox="0 0 48 48" width="48" height="48" aria-hidden="true"><path d="M${p(0, 0)} C${p(x1, y1)} ${p(x2, y2)} ${p(1, 1)}" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"/></svg>`;
}

function renderMotion() {
  $('[data-ease]').innerHTML = Object.entries(eases).map(([k, note]) => {
    const value = rootVar(`--ease-${k}`);
    return `<li class="sys-row sys-ease">
      ${curve(value)}
      <span class="sys-text"><code>--ease-${k}</code><span class="sys-what">${note}</span></span>
      <span class="sys-values">${value.replace('cubic-bezier', '').replace(/[()]/g, '')}</span>
      <span class="sys-track" aria-hidden="true"><span data-dot="--ease-${k}"></span></span>
    </li>`;
  }).join('');

  const ms = (k) => parseFloat(rootVar(`--dur-${k}`));
  const longest = Math.max(...Object.keys(durations).map(ms));
  $('[data-dur]').innerHTML = Object.entries(durations).map(([k, note]) => `
    <li class="sys-row">
      <span class="sys-text"><code>--dur-${k}</code><span class="sys-what">${note}</span></span>
      <span class="sys-values">${ms(k)}ms</span>
      <span class="sys-bar" aria-hidden="true"><span style="width:${(ms(k) / longest) * 100}%"></span></span>
    </li>`).join('');
}

function syncReduced() {
  $('#play').hidden = reduced.matches;
  $('#motion-still').hidden = !reduced.matches;
}

$('#play').addEventListener('click', () => {
  const duration = parseFloat(rootVar('--dur-dolly'));
  $$('[data-dot]').forEach((dot) => {
    dot.getAnimations().forEach((a) => a.cancel());
    const travel = dot.parentElement.clientWidth - dot.offsetWidth;
    dot.animate([{ transform: 'none' }, { transform: `translateX(${travel}px)` }],
      { duration, easing: rootVar(dot.dataset.dot), fill: 'forwards' });
  });
});

// ------------------------------------------------------------ components
/* Taken from home.html itself, so a change there shows up here. */
let home = null;
const homeReady = fetch('home.html').then((r) => (r.ok ? r.text() : ''))
  .then((text) => { home = new DOMParser().parseFromString(text, 'text/html'); }, () => { /* offline: part() says so */ });

/* A copy fit to appear twice on one page: no ids, nothing that points at one. */
function part(selector) {
  const el = home?.querySelector(selector);
  if (!el) {
    console.warn(`[system] ${selector} is not in home.html any more.`);
    return Object.assign(document.createElement('p'), { className: 'sys-what', textContent: 'This part could not be loaded.' });
  }
  const copy = document.importNode(el, true);
  [copy, ...copy.querySelectorAll('*')].forEach((n) => ['id', 'aria-describedby', 'aria-labelledby'].forEach((a) => n.removeAttribute(a)));
  return copy;
}

const html = (markup) => document.createRange().createContextualFragment(markup);

function workCards() {
  const work = part('#work');
  const list = work.querySelector('.work-list');
  if (!list) return work;
  work.setAttribute('aria-label', 'Work card example');
  const title = work.querySelector('.work-head .label');
  title?.replaceWith(Object.assign(document.createElement('p'), { className: 'label', textContent: title.textContent }));
  renderColumnIndex(list);
  // The case studies live on the home page.
  list.querySelectorAll('a[href^="#"]').forEach((a) => a.setAttribute('href', `home.html${a.getAttribute('href')}`));
  return work;
}

const components = [
  { name: 'Icon bar', note: 'Page links and the theme switch, top right of every page. Each icon names itself on hover and on keyboard focus.', build: () => part('.icon-bar') },
  { name: 'Lever button', note: 'The text button under the machine. It stays quiet because the lever is the main event. Press it to see the busy state.', build: () => part('.lever-btn') },
  { name: 'Back button', stack: true, note: 'Sits on top of a case study and returns to the machine.', build: () => part('.back') },
  { name: 'Tag', note: 'Marks content that is still missing, so a gap is never hidden.', build: () => html('<p><span class="todo">[TODO]</span></p>') },
  { name: 'Impact strip', note: 'Three facts on one line, then the operators and where they are. On a phone each label drops under its number.', wide: true, build: () => part('.impact') },
  { name: 'Work card', note: 'One component, two layouts. The switch changes a single attribute and the CSS does the rest. The count comes from the content file.', wide: true, build: workCards },
];

function renderComponents() {
  const root = $('[data-components]');
  for (const c of components) {
    const item = html(`<div class="sys-component">
      <h3 class="sys-sub">${c.name}</h3>
      <p class="sys-note">${c.note}</p>
      <div class="sys-pair${c.wide ? ' is-wide' : ''}${c.stack ? ' is-stack' : ''}">${MODES.map((m) => `
        <div class="sys-pane" data-mode="${m}" role="group" aria-label="${c.name}, ${m}">
          <p class="sys-cap" aria-hidden="true">${m === 'light' ? 'Light' : 'Dark'}</p>
          <div class="sys-stage"></div>
        </div>`).join('')}
      </div></div>`);
    item.querySelectorAll('.sys-stage').forEach((s) => s.append(c.build()));
    root.append(item);
  }
  root.addEventListener('click', (e) => {
    if (e.target.closest('.back')) $('.home-link').click();
    const lever = e.target.closest('.lever-btn');
    if (lever) demoBusy(lever);
    // Grid or list: the quiet pane follows the live one.
    const layout = e.target.closest('[data-set-layout]');
    if (layout && e.isTrusted) {
      $$(`[data-set-layout="${layout.dataset.setLayout}"]`, layout.closest('.sys-pair')).forEach((b) => { if (b !== layout) b.click(); });
    }
  });
}

function demoBusy(button) {
  if (button.getAttribute('aria-disabled') === 'true') return;
  const label = $('.spin-label', button);
  const idle = label.textContent;
  button.setAttribute('aria-disabled', 'true');
  label.textContent = 'Spinning';
  setTimeout(() => { button.removeAttribute('aria-disabled'); label.textContent = idle; }, parseFloat(rootVar('--dur-spinMin')));
}

/* Only the pane that matches the page takes clicks and focus. The other is
   inert, so a keyboard or screen reader meets each component once. If focus
   was in the pane that goes quiet, it moves to the same control in the other. */
function syncPanes(theme) {
  $$('.sys-pair').forEach((pair) => {
    const live = $(`[data-mode="${theme}"]`, pair);
    const still = $(`.sys-pane:not([data-mode="${theme}"])`, pair);
    const focusable = (pane) => $$('a, button', pane);
    const at = focusable(still).indexOf(document.activeElement);
    live.inert = false;
    if (at >= 0) focusable(live)[at]?.focus({ preventScroll: true });
    still.inert = true;
  });
  $('[data-switch-label]').textContent = theme === 'dark' ? 'Switch to light' : 'Switch to dark';
}

// ------------------------------------------------------------------ boot
renderColours('page');
renderColours('machine');
renderType();
renderSpace('steps');
renderSpace('layout');
renderMotion();
measure();
addEventListener('resize', measure);
syncReduced();
reduced.addEventListener('change', syncReduced);

await homeReady;
renderComponents();
markCurrentPage();
$('#switch').addEventListener('click', () => $('.intro [data-theme-toggle]').click());
onThemeChange(syncPanes);
initThemeToggle();

// The sections are filled by script, so a link to #motion has to wait for them.
if (location.hash) document.getElementById(location.hash.slice(1))?.scrollIntoView();
