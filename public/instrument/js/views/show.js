/*
 * The show-first case page: an impact strip, then screens with one-line
 * captions. Runs at build time only (scripts/site/show.mjs).
 *
 * Concept: one content model, two renderers. This file and toMarkdown()
 * in scripts/site/show.mjs both read content/<slug>.js, so the page and
 * the .md cannot say different things.
 */
const TODO = '[TODO]';
const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
const rich = (s) => esc(s).replaceAll(TODO, `<span class="todo">${TODO}</span>`);
const size = ({ width, height }) => `width="${width}" height="${height}"`;

const shot = {
  image: (it) => `<img src="${esc(it.src)}" alt="${esc(it.alt)}" ${size(it)} loading="lazy" decoding="async">`,
  // The controls attribute is for readers without JavaScript: show-page.js removes it.
  video: (it) => `<video src="${esc(it.src)}" poster="${esc(it.poster)}" aria-label="${esc(it.alt)}" ${size(it)} controls muted loop playsinline preload="none"></video>`,
  placeholder: (it) => `<div class="shot-gap" role="img" aria-label="Missing: ${esc(it.alt)}"></div>`,
  // A range input laid over two images: it moves one CSS variable, clip-path does the rest.
  wipe: (it) => `<img src="${esc(it.before.src)}" alt="${esc(it.before.alt)}" ${size(it)} loading="lazy" decoding="async">
        <img class="wipe-top" src="${esc(it.after.src)}" alt="${esc(it.after.alt)}" ${size(it)} loading="lazy" decoding="async">
        <span class="wipe-line" aria-hidden="true"></span>
        <input class="wipe-input" type="range" min="0" max="100" value="50" data-after="${esc(it.after.label)}"
          aria-label="Compare the ${esc(it.before.label)} and ${esc(it.after.label)} themes" aria-valuetext="50% ${esc(it.after.label)}">`,
};

const tile = (it) => `
      <figure class="shot${it.frame ? ` is-${it.frame}` : ''}${it.white ? ' is-white' : ''}" style="--ratio:${it.width} / ${it.height}; --r:${(it.width / it.height).toFixed(4)}">
        <div class="shot-stage"><div class="shot-media${it.kind === 'wipe' ? ' is-wipe' : ''}">
        ${shot[it.kind](it)}
        </div></div>
        <figcaption>${rich(it.caption)}</figcaption>
      </figure>`;

const group = (g, i) => `
    <section class="show-group${g.heading ? '' : ' is-lead'}"${g.heading ? ` aria-labelledby="show-h-${i}"` : ' aria-label="Pick’em in motion"'}>
      ${g.heading ? `<h2 id="show-h-${i}" class="show-h">${rich(g.heading)}</h2>` : ''}
      ${g.rows.map((row) => `<div class="show-row" data-n="${row.length}">${row.map(tile).join('')}
      </div>`).join('\n      ')}
    </section>`;

export function renderShow(s) {
  return `
  <article class="show" aria-labelledby="cs-title">
    <header class="show-hero">
      <h1 id="cs-title" class="show-title" tabindex="-1">${rich(s.title)}</h1>
      <p class="show-summary">${rich(s.summary)}</p>
      <ul class="show-actions">
        <li><a href="${esc(s.link.href)}" rel="noopener" target="_blank">${rich(s.link.label)} <span aria-hidden="true">↗</span></a></li>
        <li><a href="${esc(s.slug)}.md" download="eduardo-de-souza-${esc(s.original)}.md">Download case study (.md) <span aria-hidden="true">↓</span></a></li>
      </ul>
    </header>

    <section aria-label="Impact">
      <ul class="show-impact">
        ${s.impact.map((it) => `<li><strong>${rich(it.value)}</strong> <span>${rich(it.label)}</span></li>`).join('\n        ')}
      </ul>
    </section>
${s.groups.map(group).join('\n')}

    <section class="show-lesson" aria-labelledby="show-lesson">
      <h2 id="show-lesson" class="show-h">${rich(s.lesson.heading)}</h2>
      <p>${rich(s.lesson.text)}</p>
    </section>

    <footer class="show-foot">
      <a href="${esc(s.slug)}.md" download="eduardo-de-souza-${esc(s.original)}.md">Download case study (.md) <span aria-hidden="true">↓</span></a>
      <a href="${esc(s.original)}.html">Read the long version <span aria-hidden="true">→</span></a>
    </footer>
  </article>`;
}
