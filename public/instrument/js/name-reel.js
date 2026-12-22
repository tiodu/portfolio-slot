/*
 * The name reel: on the first home visit of a session, each letter of the
 * name and the title spins in place like a tiny reel, stops at a random
 * moment, and the line reads as it always does.
 *
 * Concept: an odometer. Behind each letter's window is a column of stacked
 * letters, and one translateY slides the column until the real letter,
 * the last one, fills the window. Look and timing: css/name-reel.css.
 *
 * A plain script right after the header, not a module: it runs before
 * first paint, and the browser can keep the animation going while Three.js
 * loads. If it never runs, the page is simply the page.
 * Put data-reel on any single line of text to include it. ?reel plays it
 * on every load. Reduced motion always wins.
 */
(function () {
  const KEY = 'site.nameReel';
  // Similar widths together, so a wide letter never lands in an "i" slot.
  const SETS = ['ABCDEGHKNOPRSUVXZ', 'fijlrt', 'abcdeghknopqsuvxyz'];
  const replay = new URLSearchParams(location.search).has('reel');

  if (matchMedia('(prefers-reduced-motion: reduce)').matches || location.hash) return;
  if (!replay) {
    // Arriving from Skills or Resources is not a first load.
    if (document.referrer.startsWith(location.origin + '/')) return;
    try {
      if (sessionStorage.getItem(KEY)) return;
      sessionStorage.setItem(KEY, '1');
    } catch { return; }                  // cannot remember it, so never repeat it
  }

  const pick = (from) => from[Math.floor(Math.random() * from.length)];
  const lines = [...document.querySelectorAll('[data-reel]')];
  const root = document.documentElement;

  const reels = lines.map((el) => {
    const text = el.firstChild;
    const range = document.createRange();
    const box = el.getBoundingClientRect();
    const line = document.createElement('span');
    line.className = 'nr-line';
    line.setAttribute('aria-hidden', 'true');   // the real text stays, see-through, to be read
    [...text.data].forEach((char, i) => {
      if (char === ' ') return;
      // Measured in place, so kerning is kept and nothing shifts at the end.
      range.setStart(text, i); range.setEnd(text, i + 1);
      const at = range.getBoundingClientRect();
      const set = SETS.find((s) => s.includes(char)) ?? SETS[2];
      const extra = Math.floor(Math.random() * 7);   // more letters to pass = a later stop
      const cell = document.createElement('span');
      cell.className = 'nr-cell';
      cell.style.cssText = `left:${at.left - box.left}px;width:${at.width}px;--extra:${extra}`;
      const column = document.createElement('span');
      column.className = 'nr-column';
      const passing = parseInt(getComputedStyle(root).getPropertyValue('--reel-letters'), 10) + extra;
      // Top to bottom: a spare for the overshoot, the real letter, then the ones that pass first.
      const letters = [pick(set), char, ...Array.from({ length: passing }, () => pick(set))];
      column.append(...letters.map((l) => Object.assign(document.createElement('span'), { textContent: l })));
      cell.append(column);
      line.append(cell);
    });
    return line;
  });

  root.dataset.nameReel = '';
  lines.forEach((el, i) => el.append(reels[i]));

  const skipOn = ['pointerdown', 'keydown', 'resize', 'hashchange'];
  const width = innerWidth;
  function done(e) {
    if (e?.type === 'resize' && innerWidth === width) return;   // a phone's address bar, not a new layout
    skipOn.forEach((type) => removeEventListener(type, done, true));
    reels.forEach((line) => line.remove());
    delete root.dataset.nameReel;
  }
  // Any input ends it at once, and still does what it was meant to do.
  skipOn.forEach((type) => addEventListener(type, done, true));
  Promise.allSettled(reels.flatMap((line) => line.getAnimations({ subtree: true })).map((a) => a.finished)).then(() => done());
})();
