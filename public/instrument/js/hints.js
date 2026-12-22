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
const HOLD = 5000;   // ms to read a sentence
const ROUNDS = 2;

const hints = [
  () => 'Every pull lands a case study.',
  () => 'Don’t like gambling? Just scroll.',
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

  const waits = () => document.hidden || !onScreen || !isIdle() || row.matches(':hover') || row.querySelector(':focus-visible');
  function next() {
    turn += 1;
    roll(el, hints[turn % hints.length](document.documentElement.dataset.theme));
    if (turn >= hints.length * ROUNDS) clearInterval(timer);
  }

  new IntersectionObserver(([e]) => { onScreen = e.isIntersecting; }).observe(el);
  timer = setInterval(() => { if (!waits()) next(); }, HOLD);
  // The switch was used, so "Too bright?" is answered: move on.
  onThemeChange(() => { if (turn % hints.length === THEME_HINT) next(); });
}
