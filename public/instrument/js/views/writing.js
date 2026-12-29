/* Article rows, for the home page's "Articles" and the foot of each article. */
import { writing } from '../writing.js';

const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);

export const fmtDate = (iso) => new Intl.DateTimeFormat('en-GB', { day: 'numeric', month: 'short', year: 'numeric', timeZone: 'UTC' })
  .format(new Date(`${iso}T00:00:00Z`));

export const articleRows = (list) => list.map((a) => `
    <li>
      <a class="write-row" href="/articles/${esc(a.slug)}">
        <span class="write-text">
          <span class="work-title">${esc(a.title)}</span>
          <span class="work-what">${esc(a.blurb)}</span>
        </span>
        <time class="work-year" datetime="${esc(a.date)}">${fmtDate(a.date)}</time>
      </a>
    </li>`).join('');

export function renderWriting(list) {
  list.closest('section').hidden = writing.length === 0;
  list.innerHTML = articleRows(writing);
}
