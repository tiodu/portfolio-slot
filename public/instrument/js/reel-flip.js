/*
 * The reel flip: keep scrolling past the foot of a case study and the whole
 * page rolls up like a slot machine reel, to land on the next one. Used by
 * home.html (home.js) and the plain work/<slug>.html pages (case-page.js).
 *
 * Concept: direct manipulation with a detent. The scroll turns the reel
 * itself, a little at a time, and lets go like a spring. Only past a
 * threshold does it become an animation that finishes on its own.
 *
 * Geometry: two flat faces on a drum as tall as the screen allows, hinged
 * where they meet. The page on screen is one face, turned in place (never
 * moved in the DOM, so its clips keep playing); the next page is the other.
 *
 * A pull has to start at the foot. The tail of the scroll that got the
 * reader there never counts, or a fast flick would skip the ending.
 *
 * Under reduced motion nobody should create one: the button or link in the
 * foot does the same job.
 */
import { addTick, tween, clamp, lerp } from './motion.js';
import { dur, easeFn } from './tokens.js';

const STEP = 60;            // degrees between two faces: six pages to a drum
const LENS = 1.6;           // camera distance, in screen heights
const OVERSHOOT = 0.045;    // of a step, past the stop, like the reels
const SPARE = 1.15;         // the next face is taller than the screen, so the overshoot shows more page, not a gap
const SHADE = 0.55;         // how dark a face gets as it turns away

const WHEEL_PULL = 300;     // px of wheel to let go of the page: three mouse notches
const WHEEL_TURN = 0.2;     // how far the page has turned by then
const WHEEL_REST = 320;     // ms without a wheel event before it springs back
const WHEEL_GAP = 150;      // ms of quiet that separate two scrolls
const DRAG_PULL = 0.2;      // of the screen, dragged by a finger
const FLICK = 0.5;          // px per ms

const HINT = 'Or keep scrolling to flip to the next one';

/**
 * page: the element holding the case study on screen.
 * canPull(): false while the page is busy with something else.
 * next(): a key for the page that comes next (its slug).
 * fill(face): put the next page's HTML in `face`. May be async; false = no page.
 * onFlip(): the flip is on. Returns the AbortSignal that can stop it.
 * onLand(): the next page is in `page`. Update the address, title and focus.
 */
export function createReelFlip({ page, canPull, next, fill, onFlip, onLand }) {
  const root = document.documentElement;
  let mode = 'rest';        // rest | pull (following the reader) | flip (on its own)
  let turn = 0;             // 0 = this page, 1 = the next one
  let target = 0;
  let grip = 18;            // how tightly the page follows
  let stopTick = null;
  let box = null;           // this page's place on screen when the pull began
  let face = null;
  let ready = null;         // { key, done } for the page waiting in `face`

  // ------------------------------------------------------------ the drum
  function draw(value) {
    turn = value;
    const { h, r } = box;
    const pose = (deg) => `perspective(${h * LENS}px) translateZ(${-r}px) rotateX(${deg}deg) translateZ(${r}px)`;
    const shade = (deg) => String(SHADE * Math.sin(Math.min(90, Math.abs(deg)) * Math.PI / 180));
    const away = STEP * value;
    page.style.transform = pose(away);
    page.style.setProperty('--shade', shade(away));
    face.style.transform = pose(away - STEP);
    face.style.setProperty('--shade', shade(away - STEP));
  }

  function lift() {
    const at = page.getBoundingClientRect();
    const h = innerHeight;
    box = { h, r: h / 2 / Math.tan(STEP / 2 * Math.PI / 180) };
    // Room kept below the page (for a fixed menu, say) turns with it, so the two faces still meet.
    const gap = Math.max(0, h - at.bottom);
    if (gap) { page.style.minHeight = `${at.height + gap}px`; page.style.marginBottom = `${-gap}px`; }
    // Only the part on screen turns, around the middle of the screen.
    page.style.clipPath = `inset(${Math.max(0, -at.top)}px 0 ${Math.max(0, at.bottom - h)}px)`;
    page.style.transformOrigin = `50% ${h / 2 - at.top}px`;
    face.style.height = `${h * SPARE}px`;
    face.style.transformOrigin = `50% ${h / 2}px`;
    root.dataset.flipping = '';
  }

  /* Flat again, on this page. Safe to call at any time. */
  function reset() {
    stopTick?.();
    stopTick = null;
    clearTimeout(restTimer);
    mode = 'rest';
    turn = target = pulled = 0;
    delete root.dataset.flipping;
    for (const p of ['transform', 'clip-path', 'transform-origin', 'min-height', 'margin-bottom', '--shade']) page.style.removeProperty(p);
  }

  // ------------------------------------------------------- the next page
  function addHint(el) {
    const foot = el.querySelector('.cs-foot');
    if (!foot || foot.querySelector('.cs-more')) return;
    const p = document.createElement('p');
    p.className = 'mono cs-more';
    p.textContent = HINT;
    foot.append(p);
  }

  /* Built when the foot comes near, so its pictures have loaded by the time
     it turns into view. */
  function prepare() {
    const key = next();
    if (ready?.key === key) return ready.done;
    face?.remove();
    const el = face = document.createElement('div');
    el.className = 'view-case next-face';
    el.inert = true;
    const mine = ready = { key };
    mine.done = Promise.resolve(fill(el)).catch(() => false).then((ok) => {
      if (ok === false) { if (ready === mine) ready = null; return false; }
      addHint(el);
      // Shown by wireShow() once the page has landed. Shown now, so nothing jumps then.
      el.querySelector('.reel-bar')?.removeAttribute('hidden');
      // The back button sits outside the page, at its top: the face brings its own.
      const bar = document.querySelector('.bar')?.cloneNode(true);
      if (bar) {
        bar.querySelectorAll('[id]').forEach((n) => n.removeAttribute('id'));
        el.prepend(bar);
      }
      mine.ok = ready === mine;
      return mine.ok;
    });
    page.after(el);
    return mine.done;
  }

  const near = new IntersectionObserver(([e]) => {
    if (e.isIntersecting && canPull()) prepare();
    listen(e.isIntersecting);
  }, { rootMargin: '600px 0px' });

  /** A new case study is in `page`: add the hint, and wait for its foot. */
  function watch() {
    addHint(page);
    near.disconnect();
    const foot = page.querySelector('.cs-foot');
    if (foot) near.observe(foot);
  }

  // ------------------------------------------------------------ pulling
  const atFoot = () => innerHeight + scrollY >= root.scrollHeight - 2;
  const zoomed = () => (window.visualViewport?.scale ?? 1) > 1.01;

  function pull(to, tight) {
    if (mode === 'rest') {
      if (!(ready?.ok && ready.key === next())) { prepare(); return; }
      mode = 'pull';
      lift();
      stopTick = addTick((dt) => {
        draw(lerp(turn, target, 1 - Math.exp(-dt * grip)));
        if (target === 0 && turn < 0.0005) reset();
      });
    }
    target = to;
    grip = tight;
  }
  function letGo() { pulled = 0; target = 0; grip = 12; }

  /** Roll to the next page, from wherever the pull has got to. */
  async function flip() {
    if (mode === 'flip' || !canPull()) return false;
    if (!(await prepare()) || mode === 'flip' || !canPull()) return false;
    const from = turn;
    if (mode === 'rest') lift();
    stopTick?.();
    stopTick = null;
    clearTimeout(restTimer);
    mode = 'flip';
    const signal = onFlip();
    signal.addEventListener('abort', reset, { once: true });
    const over = 1 + OVERSHOOT;
    await tween(dur.pageRoll, easeFn.roll, (v) => draw(lerp(from, over, v)), signal);
    await tween(dur.settle, easeFn.standard, (v) => draw(lerp(over, 1, v)), signal);
    signal.removeEventListener('abort', reset);
    if (signal.aborted) return false;

    face.querySelector('.bar')?.remove();
    page.replaceChildren(...face.childNodes);
    face.remove();
    face = ready = null;
    reset();
    swallowFrom = performance.now();
    onLand();
    scrollTo(0, 0);
    watch();
    return true;
  }

  // --------------------------------------------------------------- wheel
  let restTimer = 0;
  let pulled = 0;           // px of wheel since the pull began
  let armed = false;        // this scroll began at the foot
  let last = { at: -Infinity, dy: 0, peak: 0 };
  let swallowFrom = -Infinity;

  /* Trackpads keep sending events after the fingers have left. A new scroll
     is one after a pause, or a clear push on top of a fading one. */
  function isNewScroll(e, dy) {
    const size = Math.abs(dy);
    const fresh = e.timeStamp - last.at > WHEEL_GAP
      || (last.dy < last.peak * 0.5 && size > last.dy * 2 + 6);
    last = { at: e.timeStamp, dy: size, peak: fresh ? size : Math.max(last.peak, size) };
    return fresh;
  }

  function onWheel(e) {
    if (e.ctrlKey) return;                                     // pinch zoom
    const dy = e.deltaY * (e.deltaMode === 1 ? 16 : e.deltaMode === 2 ? innerHeight : 1);
    const fresh = isNewScroll(e, dy);
    if (mode === 'flip') { e.preventDefault(); return; }
    // What is left of the scroll that flipped the page must not move the new one.
    if (fresh || performance.now() - swallowFrom > 900) swallowFrom = -Infinity;
    else { e.preventDefault(); return; }
    if (fresh) armed = atFoot() && !zoomed();
    if (!armed || !canPull() || Math.abs(e.deltaX) > Math.abs(dy) || (pulled === 0 && dy <= 0)) return;
    e.preventDefault();
    pulled = Math.max(0, pulled + dy);
    if (pulled >= WHEEL_PULL) { flip(); return; }
    pull(WHEEL_TURN * pulled / WHEEL_PULL, 18);
    clearTimeout(restTimer);
    restTimer = setTimeout(letGo, WHEEL_REST);
  }

  // --------------------------------------------------------------- touch
  let drag = null;
  function onTouchStart(e) {
    if (mode === 'flip') return;
    if (drag?.on) letGo();                                     // a second finger drops the page
    drag = null;
    if (e.touches.length !== 1 || !canPull() || !atFoot() || zoomed()) return;
    const { clientX: x, clientY: y } = e.touches[0];
    drag = { x, y, on: null, up: 0, speed: 0, at: e.timeStamp };
  }
  function onTouchMove(e) {
    if (mode === 'flip') { if (e.cancelable) e.preventDefault(); return; }
    if (!drag) return;
    const { clientX, clientY } = e.touches[0];
    const up = drag.y - clientY;
    // The first move decides: up is a pull, anything else is an ordinary scroll.
    if (drag.on === null && (up || clientX !== drag.x)) drag.on = up > 0 && up >= Math.abs(clientX - drag.x);
    if (!drag.on) { drag = null; return; }
    if (e.cancelable) e.preventDefault();
    const ms = Math.max(1, e.timeStamp - drag.at);
    drag.speed = lerp(drag.speed, (up - drag.up) / ms, 0.5);
    drag.up = up;
    drag.at = e.timeStamp;
    pull(clamp(up / innerHeight, 0, 0.9), 40);
  }
  function onTouchEnd(e) {
    if (!drag?.on || mode === 'flip') { drag = null; return; }
    const { up, speed, at } = drag;
    drag = null;
    const flicked = up > 30 && speed > FLICK && e.timeStamp - at < 80;
    if (e.type === 'touchend' && (up > innerHeight * DRAG_PULL || flicked)) flip();
    else letGo();
  }

  /* Listeners that may cancel a scroll make every scroll wait for them, so
     they are only here while the foot is near. After a flip they stay long
     enough to swallow the end of the scroll. */
  let listening = false;
  let offTimer = 0;
  const events = [['wheel', onWheel], ['touchstart', onTouchStart], ['touchmove', onTouchMove], ['touchend', onTouchEnd], ['touchcancel', onTouchEnd]];
  function listen(on) {
    clearTimeout(offTimer);
    if (!on) { offTimer = setTimeout(() => toggle(false), 1000); return; }
    toggle(true);
  }
  function toggle(on) {
    if (on === listening) return;
    listening = on;
    for (const [type, fn] of events) {
      if (on) addEventListener(type, fn, { passive: false });
      else removeEventListener(type, fn);
    }
  }

  /** Something else wants the page: end a pull. A flip ends through its signal. */
  function drop() { if (mode === 'pull') reset(); }
  addEventListener('resize', drop);
  addEventListener('scroll', () => { if (!atFoot()) drop(); }, { passive: true });

  return { watch, flip, drop, get turning() { return mode === 'flip'; } };
}
