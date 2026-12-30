/* The column home's "Side projects" section, from side-projects.js.

   Concept: data-driven rendering. The section has no entries in HTML;
   it maps over one array, so the list (and whether the section shows at
   all) follows the data. Rows reuse the Writing row's markup and CSS. */
import { sideProjects } from '../side-projects.js';

const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);

export function renderSideProjects(list) {
  list.closest('section').hidden = sideProjects.length === 0;
  list.innerHTML = sideProjects.map((p) => `
    <li>
      <a class="write-row" href="${esc(p.href)}" rel="noopener">
        <span class="write-text">
          <span class="work-title">${esc(p.title)} <span class="ext arrow-out" aria-hidden="true"></span></span>
          <span class="work-what">${esc(p.blurb)}</span>
        </span>
        <span class="work-year">${esc(p.year)}</span>
      </a>
    </li>`).join('');
}
