/*
 * "One card, seven brands": a match card that changes brand on the spot.
 * Data is `brands` in content/<slug>.js; styled in css/show.css.
 *
 * Concept: design tokens. The card's CSS never names a colour or a font,
 * it only asks for --b-action, --b-ink and so on. Changing brand writes
 * seven new values and a font on the card. No part of the card is redrawn.
 *
 * Built by hand for this page: the colours are the design system's, the code
 * is not. The card is a picture, so nothing in it can be pressed.
 */
const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);

/* token in the content file -> CSS variable */
const TOKENS = { page: '--b-page', card: '--b-card', ink: '--b-ink', soft: '--b-soft', softInk: '--b-soft-ink', action: '--b-action', onAction: '--b-on-action' };

const values = (brand, mode) => ({
  ...Object.fromEntries(Object.entries(TOKENS).map(([key, name]) => [name, brand[mode][key]])),
  '--b-font': `"Brand ${brand.font}"`,
});
const says = (brand, mode) => `${brand.name}, ${mode}: ${brand[mode].action} on the main button, set in ${brand.font}.`;
const pictured = (brand, mode) => `A live match card in the ${mode} theme of ${brand.name}: two teams, the score, three prices and a Place bet button.`;

const pill = (attrs, dot, label) => `<label class="br-opt"><input ${attrs}><span style="--dot:${esc(dot)}">${esc(label)}</span></label>`;

export const renderBrands = ({ heading, text, items }) => `
    <section class="brands" aria-labelledby="brands-h" data-items="${esc(JSON.stringify(items))}" data-reveal>
      <h2 id="brands-h">${esc(heading)}</h2>
      <p class="br-text">${esc(text)}</p>
      <fieldset class="br-controls"><legend class="sr-only">Brand and theme</legend>
        ${items.map((b, i) => pill(`type="radio" name="br-brand" value="${i}"${i ? '' : ' checked'}`, b.dark.action, b.name)).join('\n        ')}
        ${pill('type="checkbox" name="br-light"', 'linear-gradient(90deg, #fff 50%, #111 50%)', 'Light')}
      </fieldset>
      <div class="br-card" role="img" aria-label="${esc(pictured(items[0], 'dark'))}" style="${esc(Object.entries(values(items[0], 'dark')).map(([k, v]) => `${k}:${v}`).join(';'))}">
        <div class="br-match">
          <div class="br-teams"><span>Northfield</span><b>2</b><span>Riverside</span><b>1</b></div>
          <div class="br-odds"><span class="is-on"><small>1</small>1.49</span><span><small>X</small>3.20</span><span><small>2</small>6.75</span></div>
        </div>
        <span class="br-button">Place bet</span>
      </div>
      <p class="br-note" role="status">${esc(says(items[0], 'dark'))}</p>
    </section>`;

/* The page may have been written at build time, so the brands travel in its HTML. */
export function wireBrands(root) {
  const items = JSON.parse(root.dataset.items);
  const card = root.querySelector('.br-card');
  const note = root.querySelector('.br-note');
  const show = () => {
    const brand = items[root.querySelector('[name="br-brand"]:checked').value];
    const mode = root.querySelector('[name="br-light"]').checked ? 'light' : 'dark';
    for (const [name, value] of Object.entries(values(brand, mode))) card.style.setProperty(name, value);
    card.setAttribute('aria-label', pictured(brand, mode));
    note.textContent = says(brand, mode);
  };
  root.addEventListener('change', show);
  show();   // a browser can restore an earlier choice on reload
}
