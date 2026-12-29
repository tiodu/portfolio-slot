/* Sportsbook: a goal goes in, the prices move, one tap and the bet is ready.
   Teams and prices are made up, and the return is the stake times the price. */
import { wait } from '../motion.js';
import { press, roll } from './parts.js';

const match = (home, away, score, prices) => `
  <span class="sb-match">
    <span class="sb-team">${home}<b>${score[0]}</b></span>
    <span class="sb-team">${away}<b>${score[1]}</b></span>
    <span class="sb-odds">${prices.map((p) => `<i>${p}</i>`).join('')}</span>
  </span>`;

export const sportsbook = {
  html: `
    <span class="lc-tile sb-list">
      <span class="sb-head"><em></em>In-play</span>
      ${match('Northfield', 'Riverside', [1, 1], ['2.40', '3.10', '2.90'])}
      ${match('Eastport', 'Hillcrest', [0, 2], ['8.50', '4.75', '1.30'])}
    </span>
    <span class="lc-tile sb-slip">
      <span class="sb-head">Betslip<b class="sb-count">0</b></span>
      <span class="sb-entry"><span class="sb-pick">Northfield<b>1.45</b></span><span class="sb-market">Full-time result</span></span>
      <span class="sb-sum">Stake<b>€50.00</b></span>
      <span class="sb-sum">Return<b class="sb-return">€0.00</b></span>
      <span class="sb-place">Place bet</span>
    </span>`,

  async play(el) {
    const [price, draw, away] = el.querySelectorAll('.sb-odds i');
    const score = el.querySelector('.sb-team b');
    await wait(400);
    roll(score, '2');
    score.classList.add('is-goal');
    await wait(420);
    roll(price, '1.45');
    roll(draw, '4.20');
    roll(away, '6.50');
    price.classList.add('is-moved');
    await wait(620);
    await press(price, () => { price.classList.remove('is-moved'); price.classList.add('is-on'); });
    el.classList.add('is-open');
    roll(el.querySelector('.sb-count'), '1');
    await wait(260);
    roll(el.querySelector('.sb-return'), '€72.50');
    score.classList.remove('is-goal');
    await wait(400);
  },
};
