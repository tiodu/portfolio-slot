/* The column home's work list: one line per study, a tiny reel-face
   thumb, the title, what it is and the year. Same data as the machine. */
import { studies } from '../content.js';
import { caseHref } from '../router.js';

export function renderColumnIndex(list) {
  list.innerHTML = studies.map((s, i) => `
    <li>
      <a class="work-row" href="${caseHref(s.slug)}" data-study="${i}">
        <span class="thumb" aria-hidden="true"><span>${s.n}</span></span>
        <span class="work-text">
          <span class="work-title">${s.title}</span>
          <span class="work-what">${s.platform}</span>
        </span>
        <span class="work-year">${s.year}</span>
      </a>
    </li>`).join('');
}
