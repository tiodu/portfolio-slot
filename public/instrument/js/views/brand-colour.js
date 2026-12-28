/*
 * "Any brand colour": pick a colour, and a match card becomes that brand.
 * Copy is `brand` in content/<slug>.js; colours are the Radix scales in
 * js/radix-colors.js; styled in css/show.css.
 *
 * Concept: design tokens. The card's CSS never names a colour, it only asks
 * for --b-action, --b-ink and so on. One choice sets them all: Radix pairs
 * each colour with a grey, and the button's text is black or white, whichever
 * reads better. So every colour here gives a readable card.
 *
 * Built by hand for this page: none of the design system's code is here. The
 * card is a picture, so nothing in it can be pressed.
 */
import { accents, greys } from '../radix-colors.js';

const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
const title = (s) => s[0].toUpperCase() + s.slice(1);

/* WCAG contrast: 4.5 or more is readable at any size. */
const light = (hex) => [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255)
  .map((c) => (c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4))
  .reduce((sum, c, i) => sum + c * [0.2126, 0.7152, 0.0722][i], 0);
const contrast = (a, b) => (Math.max(light(a), light(b)) + 0.05) / (Math.min(light(a), light(b)) + 0.05);

/** Everything the card and the note need, from one colour and one mode. */
export function brandFrom({ name, solid, grey }, mode) {
  const onAction = contrast(solid, '#ffffff') >= contrast(solid, '#111111') ? '#ffffff' : '#111111';
  const { page, card, soft, softInk, ink } = greys[grey][mode];
  return {
    tokens: { '--b-page': page, '--b-card': card, '--b-soft': soft, '--b-soft-ink': softInk, '--b-ink': ink, '--b-action': solid, '--b-on-action': onAction },
    // Rounded down, so the note never claims more than there is.
    note: `${title(name)} on ${grey} greys. Button text contrast: ${(Math.floor(contrast(solid, onAction) * 10) / 10).toFixed(1)} to 1.`,
    alt: `A live match card for a ${name} brand, in ${mode} mode: two teams, the score, three prices and a Place bet button.`,
  };
}

export function renderBrand({ heading, text, start }) {
  const first = brandFrom(accents.find((a) => a.name === start), 'dark');
  return `
    <section class="brand" aria-labelledby="brand-h" data-reveal>
      <h2 id="brand-h">${esc(heading)}</h2>
      <p class="br-text">${esc(text)}</p>
      <fieldset class="br-colours"><legend class="sr-only">Brand colour</legend>
        ${accents.map((a) => `<label class="br-swatch" style="--dot:${a.solid}" title="${title(a.name)}"><input type="radio" name="br-colour" value="${a.name}" aria-label="${title(a.name)}"${a.name === start ? ' checked' : ''}><span></span></label>`).join('\n        ')}
      </fieldset>
      <div class="br-card" role="img" aria-label="${esc(first.alt)}" style="${Object.entries(first.tokens).map(([k, v]) => `${k}:${v}`).join(';')}">
        <div class="br-match">
          <div class="br-teams"><span>Northfield</span><b>2</b><span>Riverside</span><b>1</b></div>
          <div class="br-odds"><span class="is-on"><small>1</small>1.49</span><span><small>X</small>3.20</span><span><small>2</small>6.75</span></div>
        </div>
        <span class="br-button">Place bet</span>
      </div>
      <div class="br-foot">
        <p class="br-note" role="status">${esc(first.note)}</p>
        <label class="br-mode"><input type="checkbox" name="br-light"><span>Light mode</span></label>
      </div>
    </section>`;
}

export function wireBrand(root) {
  const card = root.querySelector('.br-card');
  const note = root.querySelector('.br-note');
  const show = () => {
    const picked = root.querySelector('[name="br-colour"]:checked').value;
    const brand = brandFrom(accents.find((a) => a.name === picked), root.querySelector('[name="br-light"]').checked ? 'light' : 'dark');
    for (const [name, value] of Object.entries(brand.tokens)) card.style.setProperty(name, value);
    card.setAttribute('aria-label', brand.alt);
    note.textContent = brand.note;
  };
  root.addEventListener('change', show);
  show();   // a browser can restore an earlier choice on reload
}
