/*
 * The room: the colour a case study brings with it (css/rooms.css).
 *
 * Concept: cause and effect. A strip belongs to a reel: it falls when that
 * reel stops, a third of the screen each, so the whole page seems to be
 * driven by the machine. The strips are plain elements behind the 3D canvas
 * and only their transform moves, which the browser can do off the main thread.
 * Their texture (js/texture.js) is drawn once, while the reels still turn.
 */
import { dur, cssEase } from './tokens.js';
import { syncMeta } from './icon-bar.js';
import { hasTexture, drawEdge, drawShade } from './texture.js';

const root = document.documentElement;

/** Colour the page for a study, or put its own paper back (null). */
export function setRoom(slug, view) {
  if (slug) root.dataset.room = slug; else delete root.dataset.room;
  if (view) { if (slug) view.dataset.room = slug; else delete view.dataset.room; }
  syncMeta();
}

/** A room's paper and ink, for what is drawn on a canvas. */
export function roomColors(slug) {
  const probe = Object.assign(document.createElement('i'), { className: 'room-strip', hidden: true });
  probe.dataset.room = slug;
  document.body.append(probe);
  const cs = getComputedStyle(probe);
  const colors = { paper: cs.getPropertyValue('--paper').trim(), ink: cs.getPropertyValue('--ink').trim() };
  probe.remove();
  return colors;
}

const EDGE = 0.55;                    // how far the textured edge reaches past a strip, of the stage's height

export function createStrips(stage) {
  let ready = null;                    // the next study's strips, drawn ahead: { slug, theme, w, h, strips }

  const build = (slug, i, w, h) => {
    const el = document.createElement('div');
    el.className = 'room-strip';
    el.dataset.room = slug;
    el.style.setProperty('--i', i);
    stage.append(el);                  // the tokens can only be read in the page
    const cs = getComputedStyle(el), read = (t) => cs.getPropertyValue(t).trim();
    const name = read('--texture'), paper = read('--paper'), shade = read('--texture-ink');
    el.remove();
    if (!hasTexture(name)) return el;  // a study without a texture is flat colour
    const x = (w * i) / 3, box = { x, y: 0, w: w / 3 + 1, h };
    const foot = drawEdge(name, { ...box, h: Math.round(h * EDGE) }, paper);
    const head = foot.cloneNode();     // the same edge upside down, for the way out
    head.getContext('2d').drawImage(foot, 0, 0);
    foot.className = 'room-edge';
    head.className = 'room-edge room-edge-head';
    const floor = drawShade(name, box, shade);
    floor.className = 'room-shade';
    el.append(floor, foot, head);
    return el;
  };
  // The stage fills the window by the time a strip is seen.
  const size = () => ({ w: root.clientWidth, h: innerHeight, theme: root.dataset.theme });
  const fits = (slug) => {
    const now = size();
    return ready?.slug === slug && ready.w === now.w && ready.h === now.h && ready.theme === now.theme;
  };

  const add = (slug, i) => {
    const { w, h } = size();
    const el = (fits(slug) && ready.strips[i]) || build(slug, i, w, h);
    if (ready?.strips[i] === el) ready.strips[i] = null;
    // Under the canvas, over any strip that is already down.
    stage.insertBefore(el, stage.querySelector(':scope > canvas'));
    stage.dataset.strips = '';
    return el;
  };
  const all = () => [...stage.querySelectorAll('.room-strip')];
  function clear() { all().forEach((el) => el.remove()); delete stage.dataset.strips; }
  const past = `${100 + EDGE * 100}%`;

  return {
    /** Draw the strips for the next study, one per frame, while the reels turn. */
    prepare(slug) {
      const now = size();
      const mine = ready = { slug, ...now, strips: [] };
      const next = (i) => {
        if (ready !== mine || i > 2) return;
        mine.strips[i] ??= build(slug, i, now.w, now.h);
        requestAnimationFrame(() => next(i + 1));
      };
      requestAnimationFrame(() => next(0));
    },
    get up() { return 'strips' in stage.dataset; },
    /** Strip i falls into place. */
    drop(slug, i) {
      const el = add(slug, i);
      // The shade belongs to the floor, not to the falling edge: it comes up as the strip lands.
      el.querySelector('.room-shade')?.animate([{ opacity: 0 }, { opacity: 1 }], { duration: dur.strip, delay: dur.strip / 3, easing: cssEase('standard'), fill: 'backwards' });
      el.animate([{ transform: `translateY(-${past})` }, { transform: 'none' }], { duration: dur.strip, easing: cssEase('settle') });
    },
    /** All three are down already: coming back from the case study. */
    cover(slug) { clear(); [0, 1, 2].forEach((i) => add(slug, i)); },
    /** They fall on out of the bottom, from wherever they are, and uncover the page.
        They stay there, out of sight, until the page takes over (clear): without
        them the stage is opaque, and would hide the page while the camera is still moving. */
    async leave() {
      await Promise.all(all().map((el) => {
        el.querySelector('.room-shade')?.animate([{ opacity: 0 }], { duration: dur.stripOut / 3, easing: cssEase('standard'), fill: 'forwards' });
        const from = getComputedStyle(el).transform;
        el.getAnimations().forEach((a) => a.cancel());
        return el.animate([{ transform: from }, { transform: `translateY(${past})` }],
          { duration: dur.stripOut, delay: Number(el.style.getPropertyValue('--i')) * dur.stripGap, easing: cssEase('push'), fill: 'both' }).finished.catch(() => {});
      }));
    },
    clear,
  };
}
