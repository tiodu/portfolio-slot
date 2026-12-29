/* What the films share. */
import { wait } from '../motion.js';

/** New text rolls in from below, like a reel. */
export function roll(el, text) {
  el.textContent = text;
  el.animate([{ transform: 'translateY(55%)', opacity: 0 }, { transform: 'none', opacity: 1 }], { duration: 260, easing: 'cubic-bezier(0.16, 1, 0.3, 1)' });
}

/** A finger comes down on something: it dips, then `then` runs. */
export async function press(el, then) {
  el.classList.add('is-pressed');
  await wait(130);
  el.classList.remove('is-pressed');
  then();
}
