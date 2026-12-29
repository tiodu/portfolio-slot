/*
 * The Design System cover on home, live. Someone slides to a colour, then
 * switches to dark, and a sportsbook, a fantasy and a casino part all follow.
 * It plays once, the first time most of it is on screen, and rests on its last
 * frame. That frame is also media/covers/igaming-design-system.webp, which is
 * what no-JS and reduced motion get. Styled in css/design-system-cover.css.
 *
 * Concept: one source of truth. The film never recolours a part. It sets the
 * brand's few tokens on the cover, and every part reads them.
 *
 * Built by hand for this page: none of the design system's code is here.
 */
import { accents, neutrals } from '../radix-colors.js';
import { tween, wait, lerp } from '../motion.js';
import { brandFrom } from './brand-colour.js';

const stop = (name) => accents.findIndex((c) => c.name === name);
const FROM = stop('orange');
const TO = stop('indigo');
const inOut = (x) => (x < 0.5 ? 4 * x ** 3 : 1 - (-2 * x + 2) ** 3 / 2);

const html = `
  <span class="dc-tile dc-colours">
    <span class="dc-stops">${accents.map((c) => `<i style="background:${c.solid}"></i>`).join('')}</span>
    <span class="dc-thumb"></span>
  </span>
  <span class="dc-tile dc-mode"><span class="dc-switch"><i>
    <svg class="dc-sun" viewBox="0 0 24 24"><circle cx="12" cy="12" r="4.5" fill="currentColor"/><path d="M12 2v2.5M12 19.5V22M2 12h2.5M19.5 12H22M4.9 4.9l1.8 1.8M17.3 17.3l1.8 1.8M4.9 19.1l1.8-1.8M17.3 6.7l1.8-1.8" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"/></svg>
    <svg class="dc-moon" viewBox="0 0 24 24"><path d="M20 14.5A8.5 8.5 0 0 1 9.5 4a8.5 8.5 0 1 0 10.5 10.5Z" fill="currentColor"/></svg>
  </i></span></span>
  <span class="dc-tile dc-bet">
    <span class="dc-team">Northfield<b>2</b></span>
    <span class="dc-team">Riverside<b>1</b></span>
    <span class="dc-odds"><span class="dc-on">1.49</span><span>3.20</span><span>6.75</span></span>
    <span class="dc-button dc-on">Place bet</span>
  </span>
  <span class="dc-tile dc-pick">
    <span class="dc-what">Points</span>
    <span class="dc-line">24.5</span>
    <span class="dc-button dc-on">More</span>
    <span class="dc-button">Less</span>
  </span>
  <span class="dc-tile dc-game">
    <span class="dc-art"><svg viewBox="0 0 100 100"><path d="M34 62C38 40 50 24 70 16C64 34 66 48 70 60" fill="none" stroke="currentColor" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/><path d="M70 16c-14-8-28-4-34 6 12 6 26 4 34-6Z" fill="currentColor"/><circle cx="32" cy="72" r="16" fill="currentColor"/><circle cx="70" cy="74" r="16" fill="currentColor"/></svg></span>
    <span class="dc-button dc-on">Play</span>
  </span>`;

function paint(el, at, mode) {
  const colour = accents[Math.round(at)];
  const neutral = neutrals.find((n) => n.name === colour.neutral);
  for (const [name, value] of Object.entries(brandFrom(colour, neutral, mode).tokens)) el.style.setProperty(name, value);
}
const slide = (el, at) => el.style.setProperty('--at', (at + 0.5) / accents.length);

async function play(el) {
  await wait(300);
  el.classList.add('is-held');
  let shown = FROM;
  await tween(1500, inOut, (p) => {
    const at = lerp(FROM, TO, p);
    slide(el, at);
    if (Math.round(at) !== shown) paint(el, shown = Math.round(at), 'light');
  });
  el.classList.remove('is-held');
  await wait(250);
  el.classList.add('is-dark');
  paint(el, TO, 'dark');
}

/** Puts the live cover over the picture. `cover` is the .cover in the work list. */
export function wireDesignSystemCover(cover) {
  if (!cover || !('IntersectionObserver' in window) || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  const el = document.createElement('span');
  el.className = 'ds-cover';
  el.setAttribute('aria-hidden', 'true');
  el.innerHTML = html;
  slide(el, FROM);
  paint(el, FROM, 'light');
  cover.append(el);
  const seen = new IntersectionObserver((entries) => {
    if (!entries.some((e) => e.isIntersecting)) return;
    seen.disconnect();
    play(el);
  }, { threshold: 0.7 });
  seen.observe(el);
}
