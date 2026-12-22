/*
 * The name reel: on the first home visit of a session, "Eduardo de Souza"
 * rolls in on three drums in the gap where the machine is still loading,
 * then flies up to its place in the header.
 *
 * Concept: a CSS drum. The word is repeated on eight faces around a
 * cylinder (rotateX, then translateZ by the radius), as on the cabinet's
 * reels, and one transform animation turns the whole drum. Look and timing
 * are in css/name-reel.css.
 *
 * A plain script right after the machine slot, not a module: it runs before
 * first paint, and the browser can keep the animation going while Three.js
 * loads. If it never runs, the page is simply the page.
 * ?reel plays it again. Reduced motion always wins.
 */
(function () {
  const KEY = 'site.nameReel';
  const FACES = 8;                       // as on the cabinet: 45 degrees each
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

  const root = document.documentElement;
  const name = document.querySelector('.intro .name');
  const slot = document.getElementById('machine-slot');
  if (!name || !slot) return;

  const stage = document.createElement('div');
  stage.className = 'name-reel';
  stage.setAttribute('aria-hidden', 'true');   // the real h1 is still there to be read
  const row = document.createElement('div');
  row.className = 'nr-row';
  name.textContent.trim().split(/\s+/).forEach((word, i) => {
    if (i) row.append(' ');
    const reel = document.createElement('span');
    reel.className = 'nr-reel';
    reel.style.setProperty('--i', i);
    const drum = document.createElement('span');
    drum.className = 'nr-drum';
    for (let k = 0; k < FACES; k++) {
      const face = document.createElement('span');
      face.className = 'nr-face';
      face.style.setProperty('--k', k);
      face.textContent = word;
      drum.append(face);
    }
    reel.append(drum);
    row.append(reel);
  });
  stage.append(row);
  root.dataset.nameReel = 'roll';
  slot.before(stage);

  // Where the row has to land: on top of the h1, at the h1's size.
  const from = row.getBoundingClientRect();
  const to = name.getBoundingClientRect();
  const scale = parseFloat(getComputedStyle(name).fontSize) / parseFloat(getComputedStyle(row).fontSize);
  row.style.setProperty('--nr-x', `${to.left - from.left}px`);
  row.style.setProperty('--nr-y', `${to.top + to.height / 2 - (from.height * scale) / 2 - from.top}px`);
  row.style.setProperty('--nr-scale', scale);

  const skipOn = ['pointerdown', 'keydown', 'resize', 'hashchange'];
  const width = innerWidth;
  function done(e) {
    if (e?.type === 'resize' && innerWidth === width) return;   // a phone's address bar, not a new layout
    skipOn.forEach((type) => removeEventListener(type, done, true));
    stage.remove();
    delete root.dataset.nameReel;
  }
  // Any input ends it at once, and still does what it was meant to do.
  skipOn.forEach((type) => addEventListener(type, done, true));
  row.addEventListener('animationstart', (e) => { if (e.target === row) root.dataset.nameReel = 'land'; });
  row.addEventListener('animationend', (e) => { if (e.target === row) done(); });
})();
