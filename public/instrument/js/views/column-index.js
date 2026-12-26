/* The column home's work list, in two views over the same data:
   - grid: large rounded covers, title and a one-line subtitle beneath;
   - list: one line per study, a small square, title, what it is, year.

   Concept: view state as one attribute. The toggle only flips
   data-layout on the section; CSS does the rest. The choice is kept in
   localStorage, so a reader who prefers the list gets it next time. */
import { studies } from '../content.js';
import { caseHref, inPage } from '../router.js';

const KEY = 'home.work.layout';
const LAYOUTS = ['grid', 'list'];

function thumb(s, cls) {
  return s.cover
    ? `<span class="${cls}"><img class="cover-wide" src="${s.cover}" alt="" loading="lazy" decoding="async" width="1120" height="700"><img class="cover-square" src="${s.square}" alt="" loading="lazy" decoding="async" width="176" height="176"></span>`
    : `<span class="${cls} ${cls}--numeral"><span>${s.n}</span></span>`;
}

export function renderColumnIndex(list) {
  list.innerHTML = studies.map((s, i) => `
    <li>
      <a class="work-row" href="${inPage(caseHref(s.slug))}" data-study="${i}">
        ${thumb(s, 'cover')}
        <span class="work-text">
          <span class="work-title">${s.title}</span>
          <span class="work-what">${s.platform}<span class="work-year-inline">, ${s.year.toLowerCase()}</span></span>
        </span>
        <span class="work-year">${s.year}</span>
      </a>
    </li>`).join('');

  const section = list.closest('[data-layout]');
  const buttons = [...(section?.querySelectorAll('[data-set-layout]') ?? [])];

  const apply = (layout) => {
    section.dataset.layout = layout;
    buttons.forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.setLayout === layout)));
  };
  let saved = null;
  try { saved = localStorage.getItem(KEY); } catch { /* storage blocked: default */ }
  if (section) apply(LAYOUTS.includes(saved) ? saved : 'grid');

  buttons.forEach((b) => b.addEventListener('click', () => {
    apply(b.dataset.setLayout);
    try { localStorage.setItem(KEY, b.dataset.setLayout); } catch { /* fine */ }
  }));
}
