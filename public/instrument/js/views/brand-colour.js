/*
 * "Any brand colour": slide along a colour, and a match card becomes that brand.
 * Copy is `brand` in content/<slug>.js; colours are the Radix scales in
 * js/radix-colors.js; styled in css/show.css.
 *
 * Concept: design tokens. The card's CSS never names a colour, it only asks
 * for --b-action, --b-ink and so on. Two choices set them all: a colour and a
 * neutral. The button's text is black or white, whichever reads better, so
 * every pair here gives a readable card.
 *
 * Each strip is a native range input, which brings the keyboard and screen
 * readers. Fingers and the mouse are handled here: on an iPhone a native range
 * ignores a tap on its track.
 *
 * Built by hand for this page: none of the design system's code is here. The
 * card is a picture, so nothing in it can be pressed.
 */
import { accents, neutrals } from '../radix-colors.js';

const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
const title = (s) => (s === 'gray' ? 'Grey' : s[0].toUpperCase() + s.slice(1));   // Radix spells it gray
const at = (list, name) => list.findIndex((it) => it.name === name);

/* WCAG contrast: 4.5 or more is readable at any size. */
const light = (hex) => [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255)
  .map((c) => (c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4))
  .reduce((sum, c, i) => sum + c * [0.2126, 0.7152, 0.0722][i], 0);
const contrast = (a, b) => (Math.max(light(a), light(b)) + 0.05) / (Math.min(light(a), light(b)) + 0.05);

/** Everything the card and the note need, from a colour, a neutral and a mode. */
export function brandFrom({ name, solid }, neutral, mode) {
  const onAction = contrast(solid, '#ffffff') >= contrast(solid, '#111111') ? '#ffffff' : '#111111';
  const { page, card, soft, softInk, ink } = neutral[mode];
  return {
    tokens: { '--b-page': page, '--b-card': card, '--b-soft': soft, '--b-soft-ink': softInk, '--b-ink': ink, '--b-action': solid, '--b-on-action': onAction },
    // Rounded down, so the note never claims more than there is.
    note: `Button text contrast: ${(Math.floor(contrast(solid, onAction) * 10) / 10).toFixed(1)} to 1`,
    alt: `A live match card for a ${name} brand on ${title(neutral.name).toLowerCase()} neutrals, in ${mode} mode: two teams, the score, three prices and a Place bet button.`,
  };
}

const strip = (id, label, list, i) => `<div class="br-strip" data-strip="${id}" style="--n:${list.length};--i:${i};--now:${list[i].solid}">
        <p class="br-label"><label for="br-${id}">${label}</label><output for="br-${id}">${title(list[i].name)}</output></p>
        <div class="br-track">
          <span class="br-stops" aria-hidden="true">${list.map((it) => `<i style="background:${it.solid}"></i>`).join('')}</span>
          <input type="range" id="br-${id}" min="0" max="${list.length - 1}" value="${i}" aria-valuetext="${title(list[i].name)}">
          <span class="br-thumb" aria-hidden="true"></span>
        </div>
      </div>`;

export function renderBrand({ heading, text, start }) {
  const colour = accents[at(accents, start)];
  const neutral = neutrals[at(neutrals, colour.neutral)];
  const first = brandFrom(colour, neutral, 'dark');
  return `
    <section class="brand" aria-labelledby="brand-h" data-reveal>
      <h2 id="brand-h">${esc(heading)}</h2>
      <p class="br-text">${esc(text)}</p>
      <div class="br-card" role="img" aria-label="${esc(first.alt)}" style="${Object.entries(first.tokens).map(([k, v]) => `${k}:${v}`).join(';')}">
        <div class="br-match">
          <div class="br-teams"><span>Northfield</span><b>2</b><span>Riverside</span><b>1</b></div>
          <div class="br-odds"><span class="is-on"><small>1</small>1.49</span><span><small>X</small>3.20</span><span><small>2</small>6.75</span></div>
        </div>
        <span class="br-button">Place bet</span>
      </div>
      ${strip('colour', 'Colour', accents, at(accents, start))}
      ${strip('neutral', 'Neutral', neutrals, at(neutrals, colour.neutral))}
      <div class="br-foot">
        <p class="br-note">${esc(first.note)}</p>
        <label class="br-mode"><input type="checkbox" name="br-light"><span>Light mode</span></label>
      </div>
    </section>`;
}

/* Slide, or tap a place. A touch that moves up or down scrolls the page instead. */
const DRAG_FROM = 4;   // px
function wireTrack(track, input, change) {
  let from = null;
  let sliding = false;
  const to = (x) => {
    const { left, width } = track.getBoundingClientRect();
    const n = Number(input.max) + 1;
    const i = Math.max(0, Math.min(n - 1, Math.floor(((x - left) / width) * n)));
    if (i === Number(input.value)) return;
    input.value = i;
    change();
  };
  const end = () => { from = null; sliding = false; track.classList.remove('is-held'); };
  track.addEventListener('pointerdown', (e) => {
    if (e.button !== 0 || !e.isPrimary) return;
    e.preventDefault();                          // no text selection; focus is set by hand
    input.focus({ preventScroll: true });
    track.classList.add('by-hand');              // the focus ring is for the keyboard
    from = e.clientX;
    track.setPointerCapture(e.pointerId);
    if (e.pointerType === 'mouse') { sliding = true; track.classList.add('is-held'); to(e.clientX); }
  });
  track.addEventListener('pointermove', (e) => {
    if (from === null || !e.isPrimary) return;
    if (!sliding && Math.abs(e.clientX - from) < DRAG_FROM) return;
    sliding = true;
    track.classList.add('is-held');
    to(e.clientX);
  });
  track.addEventListener('pointerup', (e) => { if (from !== null && e.isPrimary) { to(e.clientX); end(); } });
  track.addEventListener('pointercancel', end);
  input.addEventListener('keydown', () => track.classList.remove('by-hand'));
  input.addEventListener('blur', () => track.classList.remove('by-hand'));
}

export function wireBrand(root) {
  const card = root.querySelector('.br-card');
  const note = root.querySelector('.br-note');
  const mode = root.querySelector('[name="br-light"]');
  const colour = root.querySelector('#br-colour');
  const neutral = root.querySelector('#br-neutral');
  let matched = true;      // the neutral follows the colour until someone picks another

  const label = (input, it, more = '') => {
    const el = input.closest('.br-strip');
    el.style.setProperty('--i', input.value);
    el.style.setProperty('--now', it.solid);
    el.querySelector('output').textContent = title(it.name) + more;
    input.setAttribute('aria-valuetext', title(it.name) + more);
  };
  const show = () => {
    const c = accents[colour.value];
    if (matched) neutral.value = at(neutrals, c.neutral);
    const n = neutrals[neutral.value];
    const brand = brandFrom(c, n, mode.checked ? 'light' : 'dark');
    for (const [name, value] of Object.entries(brand.tokens)) card.style.setProperty(name, value);
    card.setAttribute('aria-label', brand.alt);
    note.textContent = brand.note;
    label(colour, c);
    label(neutral, n, n.name === c.neutral ? ', the Radix match' : '');
  };
  const pickNeutral = () => { matched = neutrals[neutral.value].name === accents[colour.value].neutral; show(); };

  colour.addEventListener('input', show);
  neutral.addEventListener('input', pickNeutral);
  mode.addEventListener('change', show);
  wireTrack(colour.parentElement, colour, show);
  wireTrack(neutral.parentElement, neutral, pickNeutral);
  pickNeutral();   // a browser can restore an earlier choice on reload
}
