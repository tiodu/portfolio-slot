/*
 * The hint beside "Pull the lever": three sentences that take turns, each
 * rolling into the next like a reel (js/name-reel.js).
 *
 * Concept: ambient motion needs an off switch. The hint waits while you
 * point at it or tab to the lever, while the machine is busy, and while it
 * is off screen. After ROUNDS it rests on the first sentence. Under reduced
 * motion it never leaves the first one.
 * Screen readers get one fixed description of the lever instead (#spin-note).
 */
const FIRST_HOLD = 8000;   // ms the first sentence stands still after the page opens
const HOLD = 5000;         // ms to read a sentence
const STEP = 250;
const ROUNDS = 2;

const hints = [
  () => 'Every pull lands a case study.',
  () => 'Not in the mood to pull? Scroll to the work.',
  (theme) => (theme === 'dark' ? 'Too dark? Try light mode.' : 'Too bright? Try dark mode.'),
];
const THEME_HINT = 2;

/** el: the visible sentence. isIdle: may it change now? */
export function initHints(el, { isIdle, onThemeChange }) {
  const roll = window.nameReel?.roll;
  if (!roll || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  const row = el.closest('.machine-actions');
  let turn = 0;
  let onScreen = false;
  let timer = 0;
  let left = FIRST_HOLD;     // reading time to go; only a sentence in view uses it up

  const waits = () => document.hidden || !onScreen || !isIdle() || row.matches(':hover') || row.querySelector(':focus-visible');
  function next() {
    turn += 1;
    left = HOLD;
    roll(el, hints[turn % hints.length](document.documentElement.dataset.theme));
    if (turn >= hints.length * ROUNDS) clearInterval(timer);
  }

  new IntersectionObserver(([e]) => { onScreen = e.isIntersecting; }).observe(el);
  /* Any wait starts the sentence again, so it never rolls the moment you
     come back to it. */
  timer = setInterval(() => {
    if (waits()) { left = Math.max(left, HOLD); return; }
    left -= STEP;
    if (left <= 0) next();
  }, STEP);
  // The switch was used, so "Too bright?" is answered: move on.
  onThemeChange(() => { if (turn % hints.length === THEME_HINT) next(); });
}
