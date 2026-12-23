/* Experience, as rows for the home page and in full for the about page.
   Both are written into the HTML by scripts/site/build.mjs, so neither
   page needs a script for it.

   Concept: one source, two densities. The data does not know where it is
   shown; each view decides how much of it to print. */
import { experience } from '../experience.js';

const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
const known = (s) => Boolean(s) && !s.includes('[TODO]');

/** "2018–2019", or the half that is known: "Now", "From 2021". */
export function years({ from, to, when }) {
  if (when) return when;
  if (known(from) && known(to)) return `${from}–${to}`;
  if (known(from)) return `From ${from}`;
  return known(to) ? to : '';
}

export const experienceRows = () => experience.map((job) => `
    <li class="job-row">
      <span class="write-text">
        <span class="work-title">${esc(job.company)}</span>
        <span class="work-what">${esc(job.role)}</span>
      </span>
      <span class="work-year">${esc(years(job))}</span>
    </li>`).join('').trim();

export const experienceFull = () => experience.map((job) => `
    <li class="job">
      <div class="job-head">
        <h3 class="work-title">${esc(job.company)}</h3>
        <span class="work-year">${esc(years(job))}</span>
      </div>
      <p class="work-what">${[job.role, job.place, job.note].filter(known).map(esc).join(' · ')}</p>
      ${known(job.text) ? `<p class="job-text">${esc(job.text)}</p>` : ''}
    </li>`).join('').trim();
