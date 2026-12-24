/* Testimonials for the about page, written into the HTML by
   scripts/site/build.mjs. A figure per person: the quote, then who said it. */
import { testimonials } from '../testimonials.js';

const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);

/* One digit per card, on a strip that js/said.js rolls. */
export const testimonialDigits = () => testimonials.map((_, i) => `<span>${i + 1}</span>`).join('');
export const testimonialCount = () => String(testimonials.length);

export const testimonialList = () => testimonials.map((t) => `
    <li>
      <figure class="said">
        <blockquote>${t.quote.map((p) => `<p>${esc(p)}</p>`).join('')}</blockquote>
        <figcaption>
          <span class="work-title">${esc(t.name)}</span>
          <span class="work-what">${esc(t.role)}</span>
          <span class="work-what">${esc(t.link)}, ${esc(t.year)}</span>
        </figcaption>
      </figure>
    </li>`).join('').trim();
