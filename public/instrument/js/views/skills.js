/* The column home's "Skills" section, from skills.js.

   Concept: one renderer, two groups. Each group is a sub-list with its
   own heading, and both come from the same row template, so "built" and
   "installed" can never drift apart in style. A row without a link
   renders as plain text, which is how a [TODO] stays honest. */
import { skills } from '../skills.js';

const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);

const GROUPS = [
  ['built', 'Built'],
  ['installed', 'Installed'],
];

function row(s) {
  const inner = `
        <span class="skill-name">/${esc(s.name)}</span>
        <span class="skill-what">${esc(s.what)}</span>
        ${s.href ? '<span class="ext arrow-out" aria-hidden="true"></span>' : ''}`;
  return s.href
    ? `<li><a class="skill-row" href="${esc(s.href)}" rel="noopener">${inner}</a></li>`
    : `<li><span class="skill-row is-todo">${inner}</span></li>`;
}

export function renderSkills(root) {
  const groups = GROUPS.filter(([key]) => skills[key]?.length);
  const section = root.closest('section');
  if (section) section.hidden = groups.length === 0;
  root.innerHTML = groups.map(([key, label]) => `
    <div class="skill-group">
      <h2 class="skill-group-title" id="skills-${key}">${label} <span class="work-count">${skills[key].length}</span></h2>
      <ul class="work-list" aria-labelledby="skills-${key}">${skills[key].map(row).join('')}</ul>
    </div>`).join('');
}
