/*
 * The reel flip: keep scrolling past the foot of a case study and the whole
 * page rolls up like a slot machine reel, to land on the next one. Used by
 * home.html (home.js) and the plain work/<slug>.html pages (case-page.js).
 *
 * Concept: direct manipulation with a detent. The pull moves the page itself:
 * it lifts on elastic, and a colour fills the strip below it like a loading
 * bar. Let go early and it springs back. Only with the bar full does it
 * become an animation that finishes on its own.
 *
 * Geometry: two flat faces on a drum as tall as the screen allows, hinged
 * where they meet. The page on screen is one face, turned in place (never
 * moved in the DOM, so its clips keep playing); the next page is the other.
 *
 * A pull has to start at the foot. The tail of the scroll that got the
 * reader there never counts, or a fast flick would skip the ending.
 *
 * What tells the reader it is there: the strip already shows below the foot
 * (the peek, a real button), with a number that rolls to the next one.
 *
 * Under reduced motion nobody should create one: the button or link in the
 * foot, hidden while there is a peek, does the same job.
 */
import { addTick, tween, clamp, lerp } from './motion.js';
import { dur, easeFn, cssEase } from './tokens.js';

const STEP = 45;            // degrees between two faces: eight to a drum, like the machine's reels
const LENS = 1.6;           // camera distance, in screen heights
const OVERSHOOT = 0.045;    // of a step, past the stop, like the reels
const SPARE = 1.15;         // the next face is taller than the screen, so the overshoot shows more page, not a gap
const SHADE = 0.3;          // how dark a face gets as it turns away

const WHEEL_PULL = 300;     // px of wheel that fill the bar: three mouse notches
const WHEEL_REST = 320;     // ms without a wheel event before it springs back
const WHEEL_GAP = 150;      // ms of quiet that separate two scrolls
const DRAG_PULL = 0.2;      // of the screen, dragged by a finger, that fills it
const FLICK = 0.5;          // px per ms
const ELASTIC = 0.55;       // how much of a pull the page gives way to, less and less as it goes on

const PEEK = 76;            // px of the strip on show at the foot (.peek-row in css/reel-flip.css)
const NUDGE = 0.2;          // how much of a pull the page makes by itself, once, to say it can
const NUDGE_AFTER = 450;    // ms of standing still at the foot
const NUDGE_KEY = 'site.flipNudge';
const CLICK = 0.08;         // the small jump when the bar is full

const TOUCH = matchMedia('(pointer: coarse)');
const words = {
  rest: () => (TOUCH.matches ? 'Pull up to flip' : 'Keep scrolling to flip'),
  wheel: () => 'Keep scrolling',
  drag: () => 'Keep pulling',
  armed: () => 'Let go to flip',
};

/**
 * page: the element holding the case study on screen.
 * canPull(): false while the page is busy with something else.
 * next(): a key for the page that comes next (its slug).
 * label(): { from, n, title }: this page's number, and the next one's number and title.
 * fill(face): put the next page's HTML in `face`. May be async; false = no page.
 * onFlip(): the flip is on. Returns the AbortSignal that can stop it.
 * onLand(): the next page is in `page`. Update the address, title and focus.
 */
export function createReelFlip({ page, canPull, next, label, fill, onFlip, onLand }) {
  const root = document.documentElement;
  let mode = 'rest';        // rest | pull (following the reader) | flip (on its own)
  let pullNow = 0;          // how far the page is pulled: 1 = the bar is full
  let target = 0;
  let grip = 18;            // how tightly the page follows
  let stopTick = null;
  let box = null;           // this page's place on screen when the pull began
  let face = null;
  let ready = null;         // { key, done } for the page waiting in `face`

  // ------------------------------------------------------------ the drum
  /* While pulling, the page only slides up. */
  function drawPull(value) {
    pullNow = value;
    const x = value * box.need * ELASTIC / innerHeight;
    box.up = innerHeight * (1 - 1 / (1 + x));                  // the rubber band curve iOS scrolls with
    page.style.transform = `translateY(${-box.up}px)`;
    strip.style.transform = tag.style.transform = `translateY(${box.h - box.up}px)`;
    for (const el of [strip, tag]) el.style.setProperty('--fill', String(clamp(value)));
  }

  function drawTurn(value) {
    const { h, r } = box;    // h: from the top of the screen to where the pages meet
    const up = box.up * (1 - clamp(value));                    // what the pull lifted settles as the drum turns
    const pose = (deg) => `translateY(${-up}px) perspective(${h * LENS}px) translateZ(${-r}px) rotateX(${deg}deg) translateZ(${r}px)`;
    const shade = (deg) => SHADE * Math.sin(Math.min(90, Math.abs(deg)) * Math.PI / 180);
    const away = STEP * value;
    // The next page starts as the full bar, and its own paper comes through as it turns.
    const paper = clamp((value - 0.1) / 0.35);
    page.style.transform = pose(away);
    page.style.setProperty('--shade', String(shade(away)));
    face.style.transform = pose(away - STEP);
    face.style.setProperty('--shade', String(shade(away - STEP) * paper));
    face.style.setProperty('--cover', String(1 - paper));
    // The strip and its label ride on the hinge, and make way.
    const a = away * Math.PI / 180;
    const y = h / 2 * Math.cos(a) - r * Math.sin(a);
    const z = h / 2 * Math.sin(a) + r * Math.cos(a) - r;
    strip.style.transform = tag.style.transform = `translateY(${h / 2 + y * h * LENS / (h * LENS - z) - up}px)`;
    strip.style.opacity = String(1 - clamp(value / 0.3));
    tag.style.opacity = String(1 - clamp(value / 0.2));
  }

  function lift() {
    const at = page.getBoundingClientRect();
    // The two pages meet where the peek begins, or below the screen if it is out of sight.
    const h = Math.min(innerHeight, peek?.isConnected ? peek.getBoundingClientRect().top : innerHeight);
    box = { h, r: h / 2 / Math.tan(STEP / 2 * Math.PI / 180), need: innerHeight * DRAG_PULL, up: 0 };
    // Only the part on screen moves, and turns around the middle of what shows.
    page.style.clipPath = `inset(${Math.max(0, -at.top)}px 0 ${Math.max(0, at.bottom - h)}px)`;
    page.style.transformOrigin = `50% ${h / 2 - at.top}px`;
    face.style.height = `${innerHeight * SPARE}px`;
    face.style.transformOrigin = `50% ${h / 2}px`;
    strip.style.opacity = tag.style.opacity = '';
    say('rest', 0);
    page.after(strip);                   // under the next page
    face.after(tag);                     // and the label over it
    root.dataset.flipping = 'pull';
    drawPull(0);
  }

  /* Flat again, on this page. Safe to call at any time. */
  function reset() {
    stopTick?.();
    stopTick = null;
    clearTimeout(restTimer);
    mode = 'rest';
    pullNow = target = pulled = 0;
    strip.remove();
    tag.remove();
    delete root.dataset.flipping;
    for (const p of ['transform', 'clip-path', 'transform-origin', '--shade']) page.style.removeProperty(p);
  }

  // ------------------------------------------------------ peek and tag
  let peek = null;                       // in the page, below the foot
  const strip = document.createElement('div'); // the same strip while the page moves, with its bar
  strip.className = 'next-strip';
  const tag = document.createElement('div');   // and the same label
  tag.className = 'next-tag';
  tag.setAttribute('aria-hidden', 'true');
  tag.addEventListener('click', () => flip());

  const labelHTML = () => {
    const { from, n, title } = label();
    return `<span class="peek-row">
      <span class="peek-window"><span class="peek-strip"><span>${from}</span><span>${n}</span></span></span>
      <span class="peek-text"><span class="peek-title">${title}</span><span class="peek-say">${words.rest()}</span></span>
    </span>`;
  };

  /** What the tag says, and how far its number has rolled (0 to 1). */
  function say(what, progress) {
    const armed = what === 'armed';
    if (tag.dataset.say !== what) {
      tag.dataset.say = what;
      const line = tag.querySelector('.peek-say');
      const text = words[what]();
      if (line.textContent !== text) {
        line.textContent = text;
        line.animate([{ opacity: 0, transform: 'translateY(4px)' }, { opacity: 1, transform: 'none' }], { duration: 200, easing: cssEase('settle') });
      }
    }
    // It only gets home with a click, once the bar is full.
    tag.style.setProperty('--roll', String(armed ? 1 : clamp(progress) * 0.65));
  }

  function addPeek() {
    peek = document.createElement('button');
    peek.type = 'button';
    peek.className = 'next-peek';
    peek.innerHTML = labelHTML();
    const { n, title } = label();
    peek.setAttribute('aria-label', `Flip to ${n}, ${title}`);
    peek.addEventListener('click', () => flip());
    page.append(peek);
    const all = page.querySelector('.cs-all');
    if (all) all.textContent = 'See all work';        // the button it was the "or" to is hidden
    tag.innerHTML = labelHTML();
    delete tag.dataset.say;
    sizePeek();
  }

  function sizePeek() {
    if (!peek?.isConnected) return;
    // Room the page leaves for a fixed menu: the next page runs on behind it.
    const under = parseFloat(getComputedStyle(document.body).paddingBottom) || 0;
    peek.style.height = `${PEEK + under}px`;
    peek.style.marginBottom = `${-under}px`;
  }

  /* The first time a visitor stops at the foot, the page lifts a little and
     settles back. Once a session: after that they know. */
  let nudgeTimer = 0;
  const nudged = () => { try { return sessionStorage.getItem(NUDGE_KEY); } catch { return true; } };
  function planNudge() {
    clearTimeout(nudgeTimer);
    if (nudged() || !atFoot()) return;
    nudgeTimer = setTimeout(() => {
      if (mode !== 'rest' || drag || !canPull() || !atFoot() || zoomed() || document.hidden) return;
      pull(NUDGE, 9);
      if (mode !== 'pull') return;       // the next page is not ready yet
      try { sessionStorage.setItem(NUDGE_KEY, '1'); } catch { /* private mode */ }
      restTimer = setTimeout(letGo, 380);
    }, NUDGE_AFTER);
  }

  // ------------------------------------------------------- the next page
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
      // Shown by wireShow() once the page has landed. Shown now, so nothing jumps then.
      el.querySelector('.reel-bar')?.removeAttribute('hidden');
      // The back button sits outside the page, at its top: the face brings its own.
      const bar = document.querySelector('.bar')?.cloneNode(true);
      if (bar) {
        bar.querySelectorAll('[id]').forEach((n) => n.removeAttribute('id'));
        el.prepend(bar);
      }
      mine.ok = ready === mine;
      planNudge();
      return mine.ok;
    });
    page.after(el);
    return mine.done;
  }

  const near = new IntersectionObserver(([e]) => {
    if (e.isIntersecting && canPull()) prepare();
    listen(e.isIntersecting);
  }, { rootMargin: '600px 0px' });

  /** A new case study is in `page`: add the peek, and wait for its foot. */
  function watch() {
    addPeek();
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
        drawPull(lerp(pullNow, target, 1 - Math.exp(-dt * grip)));
        if (target === 0 && pullNow < 0.002) reset();
      });
    }
    target = to;
    grip = tight;
  }
  function letGo() { pulled = 0; target = 0; grip = 12; if (mode === 'pull') say('rest', 0); }

  /** Roll to the next page, from wherever the pull has got to. */
  async function flip() {
    if (mode === 'flip' || !canPull()) return false;
    if (!(await prepare()) || mode === 'flip' || !canPull()) return false;
    const from = pullNow;
    if (mode === 'rest') lift();
    stopTick?.();
    stopTick = null;
    clearTimeout(restTimer);
    mode = 'flip';
    say('armed');
    const signal = onFlip();
    signal.addEventListener('abort', reset, { once: true });
    const over = 1 + OVERSHOOT;
    // A click or a flick has not filled the bar yet: finish it first.
    if (from < 1) await tween(dur.barFill * (1 - from), easeFn.standard, (v) => drawPull(lerp(from, 1, v)), signal);
    if (!signal.aborted) root.dataset.flipping = 'roll';
    await tween(dur.pageRoll, easeFn.roll, (v) => drawTurn(over * v), signal);
    await tween(dur.settle, easeFn.standard, (v) => drawTurn(lerp(over, 1, v)), signal);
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
    pull(pulled / WHEEL_PULL, 18);
    if (mode === 'pull') say('wheel', pulled / WHEEL_PULL);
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
    if (e.target.closest?.('.bottom-nav, .theme-glass, .top-nav')) return;   // the glass menu has its own drag
    const { clientX: x, clientY: y } = e.touches[0];
    drag = { x, y, on: null, up: 0, speed: 0, at: e.timeStamp, tap: Boolean(e.target.closest?.('.next-peek, .next-tag')) };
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
    clearTimeout(restTimer);                                   // a nudge may be on its way back
    const part = up / (innerHeight * DRAG_PULL);
    pull(part > 1 ? part + CLICK : Math.max(0, part), 40);
    if (mode === 'pull') say(part > 1 ? 'armed' : 'drag', part);
  }
  function onTouchEnd(e) {
    if (!drag?.on || mode === 'flip') { drag = null; return; }
    const { up, speed, at, tap } = drag;
    drag = null;
    const flicked = up > 30 && speed > FLICK && e.timeStamp - at < 80;
    if (e.type === 'touchend' && (up > innerHeight * DRAG_PULL || flicked || (tap && up < 8))) flip();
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
  addEventListener('resize', () => { drop(); sizePeek(); });
  addEventListener('scroll', () => { if (!atFoot()) drop(); planNudge(); }, { passive: true });

  return { watch, flip, drop, get turning() { return mode === 'flip'; } };
}
