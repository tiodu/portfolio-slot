/* The column home's "More work" and "Articles" sections, from more-work.js.

   Concept: progressive disclosure with a native <details>. Each row is a
   <summary>, so it is a button for free: focusable, Enter and Space open
   it, and screen readers announce expanded or collapsed. The write-up sits
   inside, and its lazy images wait until it is opened. No JavaScript
   state, no ARIA to keep in sync.

   The before/after wipe is a plain range input laid over two images: the
   slider moves one CSS variable, and clip-path does the rest. Arrow keys
   work because it is a real input. The new version sits on the left, so
   both sidebars, old and new, are in view at the start. */
import { more, writing } from '../more-work.js';

const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
const img = ({ src, alt, width = 1200, height = 750 }, cls = '') => `<img${cls ? ` class="${cls}"` : ''} src="${esc(src)}" alt="${esc(alt)}" width="${width}" height="${height}" loading="lazy" decoding="async">`;

export const fmtDate = (iso) => new Intl.DateTimeFormat('en-GB', { day: 'numeric', month: 'short', year: 'numeric', timeZone: 'UTC' })
  .format(new Date(`${iso}T00:00:00Z`));

function rowFace(w) {
  return `
    <span class="thumb thumb-img" aria-hidden="true">${w.thumb ? `<img src="${esc(w.thumb)}" alt="" width="56" height="56" decoding="async">` : ''}</span>
    <span class="work-text">
      <span class="work-title">${esc(w.title)}</span>
      <span class="work-what">${esc(w.what)}</span>
    </span>
    <span class="work-year">${esc(w.year)}</span>`;
}

function compare({ before, after }, id) {
  return `
    <figure class="wipe" style="--pos: 50%">
      <div class="wipe-frame">
        ${img(before, 'wipe-before')}
        ${img(after, 'wipe-after')}
        <span class="wipe-tag wipe-tag-before" aria-hidden="true">${esc(before.label)}</span>
        <span class="wipe-tag wipe-tag-after" aria-hidden="true">${esc(after.label)}</span>
        <span class="wipe-handle" aria-hidden="true"></span>
        <input class="wipe-range" type="range" min="0" max="100" value="50" id="${id}" data-after="${esc(after.label)}" aria-valuetext="50% ${esc(after.label)}"
          aria-label="${esc(after.label)} and ${esc(before.label.toLowerCase())}, side by side. Higher shows more of ${esc(after.label)}">
      </div>
      <figcaption class="caption">${esc(after.label)} on the left, ${esc(before.label.toLowerCase())} on the right. Drag, or use the arrow keys.</figcaption>
    </figure>`;
}

function detailBody(w) {
  const d = w.detail;
  return `
    <div class="more-body">
      <p class="more-meta mono">${d.meta.map((m) => `<span>${esc(m)}</span>`).join('<span aria-hidden="true"> · </span>')}</p>
      <p class="more-lead">${esc(d.lead)}</p>
      ${d.compare ? compare(d.compare, `wipe-${w.slug}`) : ''}
      <ol class="phases">
        ${d.phases.map((p, i) => `
          <li class="phase">
            <p class="phase-head"><span class="phase-n mono" aria-hidden="true">0${i + 1}</span>
              <span class="phase-name">${esc(p.name)}</span>${p.when ? `<span class="phase-when">${esc(p.when)}</span>` : ''}</p>
            <p>${esc(p.text)}</p>
            ${p.figure ? `<figure class="phase-fig">${img(p.figure)}<figcaption class="caption">${esc(p.figure.caption)}</figcaption></figure>` : ''}
          </li>`).join('')}
      </ol>
      <h3 class="more-sub label">Outcome</h3>
      <p>${esc(d.outcome)}</p>
      ${d.link ? `<p><a href="${esc(d.link.href)}" rel="noopener" target="_blank">${esc(d.link.label)} <span class="arrow-out" aria-hidden="true"></span></a></p>` : ''}
      ${d.todo ? `<p class="todo">${esc(d.todo)}</p>` : ''}
    </div>`;
}

export function renderMoreWork(list) {
  list.closest('section').hidden = more.length === 0;
  list.innerHTML = more.map((w) => w.detail ? `
    <li>
      <details class="more" id="more-${esc(w.slug)}">
        <summary class="work-row more-row">${rowFace(w)}<span class="more-toggle" aria-hidden="true"></span></summary>
        ${detailBody(w)}
      </details>
    </li>` : `
    <li><div class="work-row more-row is-static">${rowFace(w)}</div></li>`).join('');

  list.addEventListener('input', (e) => {
    const range = e.target.closest('.wipe-range');
    if (!range) return;
    range.closest('.wipe').style.setProperty('--pos', `${range.value}%`);
    range.setAttribute('aria-valuetext', `${range.value}% ${range.dataset.after}`);
  });
}

/* A banner, then the words. The title says it all, so on a card the banner
   has no alt text; on its own article page it does. */
export const articleBanner = (a, attrs = 'alt="" loading="lazy"') =>
  `<img src="media/articles/${esc(a.slug)}.webp" width="1600" height="900" decoding="async" ${attrs}>`;

/* The cards, for the home page and the foot of each article. */
export const articleCards = (list) => list.map((a) => `
    <li>
      <a class="article-card" href="/articles/${esc(a.slug)}">
        <span class="banner">${articleBanner(a)}</span>
        <span class="write-text">
          <span class="work-title">${esc(a.title)}</span>
          <span class="work-what">${esc(a.blurb)}</span>
          <time class="work-year" datetime="${esc(a.date)}">${fmtDate(a.date)}</time>
        </span>
      </a>
    </li>`).join('');

export function renderWriting(list) {
  list.closest('section').hidden = writing.length === 0;
  list.innerHTML = articleCards(writing);
}
