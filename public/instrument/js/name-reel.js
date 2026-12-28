/*
 * The name reel: each letter spins in place like a tiny reel, stops at a
 * random moment, and the line reads as it always does. It plays
 * - on the first home visit of a session (name and title);
 * - on arriving home from a click on the name on another page;
 * - on a click on the name at home (js/home.js);
 * - when the hint beside the lever changes (js/hints.js).
 *
 * Concept: an odometer. Behind each letter's window is a column of stacked
 * letters, and one translateY slides the column until the real letter,
 * the last one, fills the window. Look and timing: css/name-reel.css.
 *
 * A plain script right after the header, not a module: it runs before
 * first paint, and the browser can keep the animation going while Three.js
 * loads. If it never runs, the page is simply the page.
 * Put data-reel on any single line of text to include it in the first two.
 * ?reel plays it on every load. Reduced motion always wins.
 */
(function () {
  const KEY = 'site.nameReel';
  const FROM_NAME = 'site.nameReel.fromName';   // set by initHomeLink in js/icon-bar.js
  // Similar widths together, so a wide letter never lands in an "i" slot.
  const SETS = ['ABCDEGHKNOPRSUVXZ', 'fijlrt', 'abcdeghknopqsuvxyz'];
  const root = document.documentElement;
  const calm = matchMedia('(prefers-reduced-motion: reduce)');
  const pick = (from) => from[Math.floor(Math.random() * from.length)];
  const running = new Map();                    // element -> stop

  function build(el, was) {
    const text = el.firstChild;
    const range = document.createRange();
    const box = el.getBoundingClientRect();
    const fewest = parseInt(getComputedStyle(root).getPropertyValue('--reel-letters'), 10);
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
      const passing = fewest + extra;
      // Top to bottom: a spare for the overshoot, the real letter, then the ones that pass first.
      const letters = [pick(set), char, ...Array.from({ length: passing }, () => pick(set))];
      if (was !== undefined) letters[letters.length - 1] = was[i] ?? ' ';   // leave from the old text
      column.append(...letters.map((l) => Object.assign(document.createElement('span'), { textContent: l })));
      cell.append(column);
      line.append(cell);
    });
    return line;
  }

  /** Roll `el`, a single line of plain text. With `to`, it rolls into that
      text. Under reduced motion the text just changes. */
  function roll(el, to) {
    running.get(el)?.();
    const was = el.firstChild.data;
    if (to !== undefined) el.firstChild.data = to;
    if (calm.matches) return;
    const line = build(el, to === undefined ? undefined : was);
    el.dataset.rolling = '';
    el.append(line);
    const stop = () => {
      if (running.get(el) !== stop) return;
      running.delete(el);
      line.remove();
      delete el.dataset.rolling;
    };
    running.set(el, stop);
    Promise.allSettled(line.getAnimations({ subtree: true }).map((a) => a.finished)).then(stop);
  }

  // Any input ends it at once, and still does what it was meant to do.
  const width = { now: innerWidth };
  ['pointerdown', 'keydown', 'resize', 'hashchange'].forEach((type) => addEventListener(type, () => {
    if (type === 'resize' && innerWidth === width.now) return;   // a phone's address bar, not a new layout
    width.now = innerWidth;
    [...running.values()].forEach((stop) => stop());
  }, true));

  // Letters are measured, so a web font has to be in first.
  const rollName = () => {
    const els = [...document.querySelectorAll('[data-reel]')];
    const go = () => els.forEach((el) => roll(el));
    const late = els.map((el) => getComputedStyle(el).font).filter((font) => !document.fonts.check(font));
    if (late.length) Promise.allSettled(late.map((font) => document.fonts.load(font))).then(go); else go();
  };
  window.nameReel = { roll, rollName, firstVisit: false };   // firstVisit: js/home.js draws the cabinet too

  // ------------------------------------------------------------- on load
  function playsOnLoad() {
    if (location.hash) return false;
    if (new URLSearchParams(location.search).has('reel')) return (window.nameReel.firstVisit = true);
    try {
      const fromName = sessionStorage.getItem(FROM_NAME);
      sessionStorage.removeItem(FROM_NAME);
      if (fromName) return true;
      // Arriving from Skills or Resources any other way is not a first load.
      if (document.referrer.startsWith(location.origin + '/') || sessionStorage.getItem(KEY)) return false;
      sessionStorage.setItem(KEY, '1');
      window.nameReel.firstVisit = true;
      return true;
    } catch { return false; }            // cannot remember it, so never repeat it
  }
  if (!calm.matches && playsOnLoad()) rollName();
})();
