/* Casino: the operator drags a widget up the list, and the lobby follows.
   The pictures are the ones from the case study's own demo (js/views/operator.js). */
import { wait } from '../motion.js';

const M = 'media/casino/widget-';
const widgets = [
  ['New games', 'new', 190], ['Spotlight', 'spotlight', 287], ['Top 10', 'top-10', 220], ['Jackpots', 'jackpots', 208],
];
const GAP = 20;            // between widgets in the lobby, in cover units
const WIDTH = 568;         // of a widget in the lobby

/* Everything is placed from one array, the order: a row by its position, a
   widget by the heights of the ones above it. */
function place(el, order) {
  const rows = el.querySelectorAll('.cn-row');
  const shown = el.querySelectorAll('.cn-widget');
  let y = 0;
  order.forEach((w, i) => {
    rows[w].style.setProperty('--y', i);
    shown[w].style.setProperty('--y', y);
    y += Math.round((WIDTH * widgets[w][2]) / 800) + GAP;
  });
}

export const casino = {
  html: `
    <span class="lc-tile cn-office"><span class="cn-title">Lobby</span><span class="cn-rows">
      ${widgets.map(([name]) => `<span class="cn-row">${name}<svg viewBox="0 0 12 20"><path d="M3 3h.01M9 3h.01M3 10h.01M9 10h.01M3 17h.01M9 17h.01" stroke="currentColor" stroke-width="3.4" stroke-linecap="round"/></svg></span>`).join('')}
    </span></span>
    <span class="lc-tile cn-lobby"><span class="cn-view">
      ${widgets.map(([, file, h]) => `<img class="cn-widget" src="${M}${file}.webp" alt="" width="800" height="${h}" loading="lazy" decoding="async">`).join('')}
    </span></span>`,

  start(el) { place(el, [0, 1, 2, 3]); },

  async play(el) {
    // The pictures first, but never wait long for them.
    await Promise.race([Promise.all([...el.querySelectorAll('img')].map((i) => i.decode().catch(() => {}))), wait(2500)]);
    await wait(300);
    for (const [w, order] of [[3, [3, 0, 1, 2]], [2, [3, 2, 0, 1]]]) {
      const held = [el.querySelectorAll('.cn-row')[w], el.querySelectorAll('.cn-widget')[w]];
      held.forEach((h) => h.classList.add('is-held'));
      await wait(220);
      place(el, order);
      await wait(620);
      held.forEach((h) => h.classList.remove('is-held'));
      await wait(220);
    }
  },
};
