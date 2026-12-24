/* Experience, as rows for the home page and in full for the about page.
   Both are written into the HTML by scripts/site/build.mjs, so neither
   page needs a script for it.

   Concept: one source, two densities. The data does not know where it is
   shown; each view decides how much of it to print. */
import { experience } from '../experience.js';

const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
const known = (s) => Boolean(s) && !s.includes('[TODO]');

/** "2018 to 2019", or "Starting 2027" for a job with no end year. */
export function years({ from, to, when }) {
  if (when) return when;
  if (known(from) && known(to)) return `${from} to ${to}`;
  return known(from) ? `Starting ${from}` : '';
}

/** The company's mark, or its first letter. Decoration: the name is right beside it. */
const tile = ({ logo, company }) => `<span class="job-logo" aria-hidden="true">${logo
  ? `<img src="media/employers/${esc(logo)}" alt="" width="144" height="144" loading="lazy" decoding="async">`
  : esc(company[0])}</span>`;

export const experienceRows = () => experience.map((job) => `
    <li class="job-row">
      ${tile(job)}
      <span class="write-text">
        <span class="work-title">${esc(job.company)}</span>
        <span class="work-what">${esc(job.role)}</span>
      </span>
      <span class="work-year">${esc(years(job))}</span>
    </li>`).join('').trim();

export const experienceFull = () => experience.map((job) => `
    <li class="job">
      ${tile(job)}
      <div class="job-id">
        <div class="job-head">
          <h3 class="work-title">${esc(job.company)}</h3>
          <span class="work-year">${esc(years(job))}</span>
        </div>
        <p class="work-what">${[job.role, job.place, job.note].filter(known).map(esc).join(' · ')}</p>
      </div>
      ${known(job.text) ? `<p class="job-text">${esc(job.text)}</p>` : ''}
    </li>`).join('').trim();
