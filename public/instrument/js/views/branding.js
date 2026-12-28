/* The column home's "Branding" section, from js/branding.js: a row of small
   upright covers. A brand with a write-up is a button, and the write-up opens
   under the row, one at a time.

   Concept: the disclosure pattern. The state lives in one attribute,
   aria-expanded on the button. Screen readers announce it, the CSS draws the
   plus or minus from it, and there is no second copy to keep in sync. */
import { branding } from '../branding.js';

const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
const img = ({ src, alt, width, height }) => `<img src="${esc(src)}" alt="${esc(alt)}" width="${width}" height="${height}" loading="lazy" decoding="async">`;

function tile(b) {
  const cover = b.cover
    ? `<span class="brand-cover"><img src="${esc(b.cover)}" alt="" width="528" height="704" loading="lazy" decoding="async"></span>`
    : `<span class="brand-cover brand-cover--mark"><img src="${esc(b.mark)}" alt="" width="144" height="144" loading="lazy" decoding="async"></span>`;
  const face = `${cover}
        <span class="work-text">
          <span class="work-title">${esc(b.title)}</span>
          <span class="work-what">${esc(b.what)}${b.year ? `, ${esc(b.year)}` : ''}</span>
        </span>`;
  return `
    <li id="branding-${esc(b.slug)}">
      ${b.detail
    ? `<button type="button" class="brand-tile" aria-expanded="false" aria-controls="brand-story-${esc(b.slug)}">
        ${face}
        <span class="brand-toggle" aria-hidden="true"></span>
      </button>`
    : `<div class="brand-tile">
        ${face}
      </div>`}
    </li>`;
}

function story(b) {
  const d = b.detail;
  return `
    <div class="brand-story" id="brand-story-${esc(b.slug)}" role="region" aria-label="${esc(b.title)}" hidden>
      <p class="brand-meta mono">${d.meta.map((m) => `<span>${esc(m)}</span>`).join('<span aria-hidden="true"> · </span>')}</p>
      <p class="brand-lead">${esc(d.lead)}</p>
      <ol class="phases">
        ${d.phases.map((p, i) => `
          <li class="phase">
            <p class="phase-head"><span class="phase-n mono" aria-hidden="true">0${i + 1}</span>
              <span class="phase-name">${esc(p.name)}</span>${p.when ? `<span class="phase-when">${esc(p.when)}</span>` : ''}</p>
            <p>${esc(p.text)}</p>
            ${p.figure ? `<figure class="phase-fig">${img(p.figure)}<figcaption class="caption">${esc(p.figure.caption)}</figcaption></figure>` : ''}
          </li>`).join('')}
      </ol>
      <h3 class="brand-sub label">Outcome</h3>
      <p>${esc(d.outcome)}</p>
      ${d.link ? `<p><a href="${esc(d.link.href)}" rel="noopener" target="_blank">${esc(d.link.label)} <span aria-hidden="true">↗</span></a></p>` : ''}
      ${d.todo ? `<p class="todo">${esc(d.todo)}</p>` : ''}
    </div>`;
}

export function renderBranding(root) {
  root.innerHTML = `<ul class="brand-row">${branding.map(tile).join('')}
    </ul>${branding.filter((b) => b.detail).map(story).join('')}`;
}

export function wireBranding(root) {
  const buttons = [...root.querySelectorAll('.brand-tile[aria-controls]')];
  const show = (button, open) => {
    button.setAttribute('aria-expanded', String(open));
    document.getElementById(button.getAttribute('aria-controls')).hidden = !open;
  };
  buttons.forEach((b) => b.addEventListener('click', () => {
    const open = b.getAttribute('aria-expanded') === 'true';
    buttons.forEach((other) => show(other, other === b && !open));
  }));
  // A link to one brand, /#branding-<slug>, arrives with its write-up open.
  const linked = buttons.find((b) => `#${b.parentElement.id}` === location.hash);
  if (linked) show(linked, true);
}
