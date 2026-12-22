/*
 * Concept: same interface, different engine.
 * The 2D machine exposes the same methods as the WebGL stage
 * (pullAndSpin, pushIn, pullOut, jump, heroRect), so the app's
 * choreography does not care which one it is driving. Used for no WebGL,
 * reduced motion and low-power devices. It still tells the same story:
 * three reels, a lever, a match, a case study.
 */
import { dur } from '../tokens.js';
import { wait } from '../motion.js';
import { drawMark } from './mark.js';
import { WORLD } from '../game/run.js';

export function createFallback({ slot, studies, reduced }) {
  const el = document.createElement('div');
  el.className = 'fb';
  el.setAttribute('aria-hidden', 'true');
  el.innerHTML = `
    <div class="fb-body">
      <div class="fb-plate">
        <div class="fb-name"><span>Eduardo de Souza</span><span>Work selector / ${studies.length} studies</span></div>
        <div class="fb-window">
          ${[0, 1, 2].map(() => '<div class="fb-reel"><span class="fb-num">01</span><span class="fb-label">LABEL</span></div>').join('')}
          <i class="fb-payline"></i>
        </div>
        <div class="fb-leds">${studies.map((s) => `<span><i></i>${s.n}</span>`).join('')}</div>
        <p class="fb-print">A UI metaphor. Not a casino.<br>No real money. No odds.</p>
        <canvas class="fb-mark" width="128" height="128"></canvas><i class="fb-slot"></i>
      </div>
    </div>
    <div class="fb-lever"><i></i></div>`;
  slot.appendChild(el);
  drawMark(el.querySelector('.fb-mark').getContext('2d'), 128);
  const reels = [...el.querySelectorAll('.fb-reel')];
  const leds = [...el.querySelectorAll('.fb-leds span')];

  function set(reel, i) {
    reel.querySelector('.fb-num').textContent = studies[i].n;
    reel.querySelector('.fb-label').textContent = studies[i].reelLabel;
  }
  [3, 0, 1].forEach((i, r) => set(reels[r], i));

  // Lever jump: the same picture, laid over the window and cropped to its shape.
  const screen = document.createElement('canvas');
  screen.className = 'fb-game';
  screen.hidden = true;
  el.querySelector('.fb-window').appendChild(screen);
  const CROP = { y: 25, h: 66 };       // the rows of the game worth showing, in game pixels
  let game = null;                     // { source, onPull, lit } while a run is on
  let pullTimer = 0;
  const light = (i) => leds.forEach((l, k) => l.classList.toggle('on', k === i));
  function drawGame() {
    const { source } = game, k = source.width / WORLD.w, x = screen.getContext('2d');
    x.clearRect(0, 0, screen.width, screen.height);
    x.drawImage(source, 0, CROP.y * k, source.width, CROP.h * k, 0, 0, screen.width, screen.height);
  }
  slot.addEventListener('pointerdown', (e) => { if (game && e.isPrimary && e.button === 0 && e.target.closest('.fb')) game.onPull(); });

  return {
    fallback: true,
    setLed: light,
    diskRect() {
      const r = el.querySelector('.fb-slot').getBoundingClientRect();
      return r.width ? { left: r.left + scrollX, top: r.top + scrollY, width: r.width, height: r.height } : null;
    },
    offerDisk() {},
    async enterGame(source, { onPull, signal }) {
      game = { source, onPull, lit: leds.findIndex((l) => l.classList.contains('on')) };
      screen.width = source.width; screen.height = (source.height * CROP.h) / WORLD.h;
      light(-1);
      drawGame();
      screen.hidden = false;
      el.classList.add('playing');
      return !signal.aborted;
    },
    gameFrame() { if (game) drawGame(); },
    gamePull() {
      el.classList.add('pulled');
      clearTimeout(pullTimer);
      pullTimer = setTimeout(() => el.classList.remove('pulled'), 180);
    },
    async leaveGame() {
      if (!game) return;
      light(game.lit);
      game = null;
      screen.hidden = true;
      el.classList.remove('playing');
    },
    setActive() {},
    get blend() { return 0; },
    async pullAndSpin(target, { signal, onSpin, onSettle } = {}) {
      leds.forEach((l) => l.classList.remove('on'));
      el.classList.add('pulled');
      onSpin?.();
      if (reduced) {
        await wait(120, signal);
        reels.forEach((r) => set(r, target));
      } else {
        // Tick the numbers through, stopping left to right.
        const stops = reels.map((_, i) => dur.spinMin * 0.6 + i * dur.reelGap);
        let t = 0, n = 0;
        while (t < stops[2]) {
          if (signal?.aborted) break;
          reels.forEach((r, i) => { if (t < stops[i]) set(r, (n + i) % studies.length); else set(r, target); });
          if (t >= stops[0]) onSettle?.();
          n++;
          await wait(70, signal);
          t += 70;
        }
        reels.forEach((r) => set(r, target));
      }
      el.classList.remove('pulled');
      onSettle?.();
      leds[target]?.classList.add('on');
      return !signal?.aborted;
    },
    pushIn: async () => true,
    pullOut: async () => true,
    jump({ study }) {
      if (study === undefined) return;
      reels.forEach((r) => set(r, study));
      leds.forEach((l, i) => l.classList.toggle('on', i === study));
    },
    // In the 2D version the middle numeral is still the shared element,
    // unless the visitor asked for reduced motion.
    heroRect() {
      if (reduced) return null;
      const r = reels[1].querySelector('.fb-num').getBoundingClientRect();
      return r.width ? r : null;
    },
    destroy() { el.remove(); },
  };
}
