/* Pick'em: more or less than the line, three times, and the line-up is ready.
   Players are made up. "Pays up to 12x" for three picks is from the real screens. */
import { wait } from '../motion.js';
import { press, roll } from './parts.js';

/* One shirt for all three: `mark` is the pattern on it, inside the body. */
const card = ([main, trim, mark], name, line, what) => `
  <span class="lc-tile pk-card">
    <svg class="pk-shirt" viewBox="0 0 100 92"><path d="M34 4 8 16 2 42l17 5v41h62V47l17-5-6-26L66 4c-3 7-9 10-16 10S37 11 34 4Z" fill="${main}"/><path d="${mark}" fill="${trim}"/><path d="M34 4c3 7 9 10 16 10S63 11 66 4l5 2.3c-4 9-12 14-21 14S33 15.3 29 6.3Z" fill="${trim}"/><path d="M19 47V24l-3 22ZM81 47V24l3 22Z" fill="#000" opacity=".25"/></svg>
    <span class="pk-name">${name}</span>
    <span class="pk-line"><b>${line}</b> ${what}</span>
    <span class="pk-choice"><i>More</i><i>Less</i></span>
  </span>`;

export const pickem = {
  html: `
    ${card(['#e5333f', '#ffffff', 'M8 16 2 42l17 5V11ZM92 16l6 26-17 5V11Z'], 'Moreno', '2.5', 'shots')}
    ${card(['#8fd0f5', '#1c3f72', 'M27 10h8v78h-8ZM46 14h8v74h-8ZM65 10h8v78h-8Z'], 'Okafor', '0.5', 'goals')}
    ${card(['#f4f4f6', '#2b3dff', 'M19 36 81 62v14L19 50Z'], 'Nilsen', '3.5', 'tackles')}
    <span class="lc-tile pk-bar"><b class="pk-count">0</b><span class="pk-text">Make your picks</span><span class="pk-meter"><i></i><i></i><i></i></span></span>`,

  async play(el) {
    const choices = [...el.querySelectorAll('.pk-choice')];
    const steps = [...el.querySelectorAll('.pk-meter i')];
    const count = el.querySelector('.pk-count');
    await wait(350);
    for (const [i, side] of [0, 1, 0].entries()) {
      const button = choices[i].children[side];
      await press(button, () => {
        button.classList.add('is-on');
        choices[i].closest('.pk-card').classList.add('is-picked');
        steps[i].classList.add('is-on');
        roll(count, String(i + 1));
      });
      await wait(i < 2 ? 420 : 160);
    }
    el.querySelector('.pk-bar').classList.add('is-ready');
    roll(el.querySelector('.pk-text'), 'Pays up to 12x');
    await wait(400);
  },
};
