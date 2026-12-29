/*
 * The project covers on home, live. Each plays a short film once, the first
 * time most of it is on screen, and rests on its last frame. That frame is also
 * media/covers/<slug>.webp, for no-JS, reduced motion and the share image: after
 * changing a film, run `npm run site:covers`. Styled in css/live-covers.css.
 *
 * Concept: a queue. On a desktop all four covers can be on screen together, and
 * four films at once would compete. One plays at a time, in reading order, and
 * a cover that has been scrolled away loses its place until it is back.
 *
 * A film is { html, start?(el), play(el) }. play resolves at the last frame.
 */
import { designSystem } from './design-system.js';
import { pickem } from './pickem.js';
import { sportsbook } from './sportsbook.js';
import { casino } from './casino.js';

const films = { 'igaming-design-system': designSystem, pickem, sportsbook, casino };

/** `list` is the work list, already rendered. */
export function wireLiveCovers(list) {
  if (!('IntersectionObserver' in window) || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  const waiting = [];      // { el, film, seen }, in reading order
  let playing = false;

  const next = async () => {
    if (playing) return;
    const i = waiting.findIndex((w) => w.seen);
    if (i < 0) return;
    const [{ el, film }] = waiting.splice(i, 1);
    seer.unobserve(el);
    playing = true;
    try { await film.play(el); } catch (e) { console.error(e); }
    el.dataset.played = '';
    playing = false;
    next();
  };
  const seer = new IntersectionObserver((entries) => {
    for (const e of entries) {
      const w = waiting.find((it) => it.el === e.target);
      if (w) w.seen = e.intersectionRatio >= 0.7;
    }
    next();
  }, { threshold: [0, 0.7] });

  for (const row of list.querySelectorAll('[href^="/work/"]')) {
    const slug = row.getAttribute('href').split('/').pop();
    const film = films[slug];
    if (!film) continue;
    const el = document.createElement('span');
    el.className = `live-cover lc-${slug}`;
    el.setAttribute('aria-hidden', 'true');
    el.innerHTML = film.html;
    film.start?.(el);
    row.querySelector('.cover').append(el);
    waiting.push({ el, film, seen: false });
    seer.observe(el);
  }
}
