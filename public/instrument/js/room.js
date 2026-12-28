/*
 * The room: the colour a case study brings with it (css/rooms.css).
 *
 * Concept: cause and effect. A strip belongs to a reel: it falls when that
 * reel stops, a third of the screen each, so the whole page seems to be
 * driven by the machine. The strips are plain elements behind the 3D canvas
 * and only their transform moves, which the browser can do off the main thread.
 */
import { dur, cssEase } from './tokens.js';
import { syncMeta } from './icon-bar.js';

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

export function createStrips(stage) {
  const add = (slug, i) => {
    const el = document.createElement('div');
    el.className = 'room-strip';
    el.dataset.room = slug;
    el.style.setProperty('--i', i);
    // Under the canvas, over any strip that is already down.
    stage.insertBefore(el, stage.querySelector('canvas'));
    stage.dataset.strips = '';
    return el;
  };
  const all = () => [...stage.querySelectorAll('.room-strip')];
  function clear() { all().forEach((el) => el.remove()); delete stage.dataset.strips; }

  return {
    get up() { return 'strips' in stage.dataset; },
    /** Strip i falls into place. */
    drop(slug, i) {
      add(slug, i).animate([{ transform: 'translateY(-100%)' }, { transform: 'none' }], { duration: dur.strip, easing: cssEase('settle') });
    },
    /** All three are down already: coming back from the case study. */
    cover(slug) { clear(); [0, 1, 2].forEach((i) => add(slug, i)); },
    /** They fall on out of the bottom, from wherever they are, and uncover the page.
        They stay there, out of sight, until the page takes over (clear): without
        them the stage is opaque, and would hide the page while the camera is still moving. */
    async leave() {
      await Promise.all(all().map((el) => {
        const from = getComputedStyle(el).transform;
        el.getAnimations().forEach((a) => a.cancel());
        return el.animate([{ transform: from }, { transform: 'translateY(100%)' }],
          { duration: dur.stripOut, delay: Number(el.style.getPropertyValue('--i')) * dur.stripGap, easing: cssEase('push'), fill: 'both' }).finished.catch(() => {});
      }));
    },
    clear,
  };
}
