/*
 * resources.html: lists on the left, the chosen list's links on the right,
 * as a grid of cards or a list of lines.
 *
 * Concept: the URL hash as UI state. The chosen list lives in the hash
 * (#tools), so a list has a link you can share, Back steps through the
 * lists you opened, and a reload lands where you were. The page only ever
 * reads the hash and renders; clicking a list just changes the hash.
 */
import { inPage } from './router.js';
import { lists as all } from './resources.js';
import { cover } from './link-covers.js';
import { markCurrentPage, initThemeToggle, initHomeLink } from './icon-bar.js';

markCurrentPage();
initThemeToggle();
initHomeLink();

const lists = all.filter((l) => l.links.length);     // an empty list is not ready to show
const KEY = 'resources.layout';
const $ = (s) => document.querySelector(s);
const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
const domain = (href) => { try { return new URL(href).hostname.replace(/^www\./, ''); } catch { return ''; } };

const nav = $('#res-lists');
const items = $('#res-items');
const section = $('.res-links');
const status = $('#res-status');

nav.innerHTML = lists.map((l) => `
  <li><a class="res-list" href="${esc(inPage(`#${l.slug}`))}" data-slug="${esc(l.slug)}">
    <span>${esc(l.title)}</span><span class="res-count">${l.links.length}</span>
  </a></li>`).join('');

function card(link) {
  const d = domain(link.href);
  const face = link.image
    ? `<img src="${esc(link.image)}" alt="" loading="lazy" decoding="async" width="1200" height="750">`
    : cover(link.cover) || `<span class="res-mark" aria-hidden="true">${esc(link.title.slice(0, 1))}</span>`;
  return `
    <li><a class="res-item" href="${esc(link.href)}" rel="noopener">
      <span class="res-face">${face}</span>
      <span class="res-text">
        <span class="res-title">${esc(link.title)} <span class="ext arrow-out" aria-hidden="true"></span></span>
        ${link.note ? `<span class="res-note">${esc(link.note)}</span>` : ''}
      </span>
      <span class="res-domain">${esc(d)}</span>
    </a></li>`;
}

function render() {
  const slug = location.hash.slice(1);
  const list = lists.find((l) => l.slug === slug) || lists[0];
  if (!list) return;
  nav.querySelectorAll('.res-list').forEach((a) => {
    if (a.dataset.slug === list.slug) a.setAttribute('aria-current', 'true'); else a.removeAttribute('aria-current');
  });
  // On a phone the lists are one sideways row: keep the chosen one in view.
  const chosen = nav.querySelector('[aria-current]');
  nav.scrollLeft += chosen.getBoundingClientRect().left - nav.getBoundingClientRect().left - (nav.clientWidth - chosen.offsetWidth) / 2;
  $('#links-title').textContent = list.title;
  items.dataset.list = list.slug;      // each list has its own cover colours
  items.innerHTML = list.links.map(card).join('');
  status.textContent = `${list.title}, ${list.links.length} ${list.links.length === 1 ? 'link' : 'links'}`;
}

// A click on a list moves focus to the links, so keyboard users land on
// what changed instead of staying in the sidebar.
nav.addEventListener('click', (e) => {
  if (!e.target.closest('.res-list')) return;
  requestAnimationFrame(() => $('#links-title').focus({ preventScroll: true }));
});
addEventListener('hashchange', render);
render();

// Grid or list, kept for next time.
function setLayout(layout) {
  section.dataset.layout = layout;
  section.querySelectorAll('[data-set-layout]').forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.setLayout === layout)));
  try { localStorage.setItem(KEY, layout); } catch { /* private mode */ }
}
section.addEventListener('click', (e) => {
  const b = e.target.closest('[data-set-layout]');
  if (b) setLayout(b.dataset.setLayout);
});
let saved = null;
try { saved = localStorage.getItem(KEY); } catch { /* private mode */ }
if (saved === 'grid' || saved === 'list') setLayout(saved);
