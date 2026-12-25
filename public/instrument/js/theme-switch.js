/*
 * Three dark and light switches to compare: "spread" (a round glass button
 * beside the menu, the light grows out of it), "cord" (a lamp cord to pull)
 * and "reel" (the page rolls over like a reel). The pill at the top left
 * picks one.
 *
 * Concept: the control and the change are separate. Every switch here is a
 * button with data-theme-toggle; js/icon-bar.js does the change, and
 * css/theme-switch.css decides how it looks. Adding a fourth would not
 * touch either of the other three.
 *
 * A plain blocking script after js/bottom-nav.js, so the button and the cord
 * are there at first paint.
 *
 * When one wins: delete the other two and everything marked TEST.
 */
(function () {
  const root = document.documentElement;
  const calm = matchMedia('(prefers-reduced-motion: reduce)');
  const make = (className, inner) => {
    const b = document.createElement('button');
    b.type = 'button';
    b.className = className;
    b.dataset.themeToggle = '';
    b.setAttribute('aria-label', 'Dark mode');
    b.setAttribute('aria-pressed', String(root.dataset.theme === 'dark'));
    b.innerHTML = inner;
    return b;
  };

  // ------------------------------------------------------------- the button
  const button = make('theme-glass glass', `
    <svg class="i-moon" viewBox="0 0 20 20" width="22" height="22" aria-hidden="true"><path d="M16 12.2A6.5 6.5 0 0 1 7.8 4a6.5 6.5 0 1 0 8.2 8.2Z" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linejoin="round"/></svg>
    <svg class="i-sun" viewBox="0 0 20 20" width="22" height="22" aria-hidden="true"><circle cx="10" cy="10" r="3.25" fill="none" stroke="currentColor" stroke-width="1.5"/><path d="M10 2.5v1.75M10 15.75v1.75M2.5 10h1.75M15.75 10h1.75M4.7 4.7l1.25 1.25M14.05 14.05l1.25 1.25M4.7 15.3l1.25-1.25M14.05 5.95l1.25-1.25" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"/></svg>`);

  /* -------------------------------------------------------------- the cord
     Concept: resistance. The cord gives less the further you pull, so it
     feels tied to something. Past CLICK it has caught, and letting go
     changes the light; short of it, it just springs back. */
  const cord = make('cord', '<span class="cord-chain" aria-hidden="true"></span><span class="cord-end" aria-hidden="true"></span>');
  const CLICK = 26;   // px of cord
  const GIVE = 70;    // px it can never pass
  const PULL = 'cubic-bezier(0.3, 0, 0.2, 1)';
  let start = null;
  let y = 0;
  let turn = 0;
  let own = false;    // a click this file makes
  const pose = (dy, deg) => `translateY(${dy.toFixed(1)}px) rotate(${deg.toFixed(2)}deg)`;
  const commit = () => { own = true; cord.click(); own = false; };
  function release() {
    if (!calm.matches) {
      cord.animate([
        { transform: pose(y, turn) }, { transform: pose(-5, -turn * 0.6), offset: 0.22, easing: 'ease-in-out' },
        { transform: pose(2, turn * 0.35), offset: 0.45, easing: 'ease-in-out' }, { transform: pose(0, -turn * 0.18), offset: 0.7, easing: 'ease-in-out' }, { transform: 'none' },
      ], { duration: 900, easing: 'ease-out' });
    }
    cord.style.transform = '';
  }
  cord.addEventListener('pointerdown', (e) => {
    if (!e.isPrimary || e.button !== 0) return;
    start = { x: e.clientX, y: e.clientY, moved: false };
    cord.setPointerCapture(e.pointerId);
    cord.getAnimations().forEach((a) => a.cancel());
  });
  cord.addEventListener('pointermove', (e) => {
    if (!start || !e.isPrimary) return;
    const dy = Math.max(0, e.clientY - start.y), dx = e.clientX - start.x;
    if (Math.hypot(dx, dy) > 5) start.moved = true;
    y = GIVE * (1 - Math.exp(-dy / GIVE));
    turn = Math.max(-14, Math.min(14, -dx * 0.12));
    if (!calm.matches) cord.style.transform = pose(y, turn);
  });
  let swallow = false;
  function letGo(e) {
    if (!start || !e.isPrimary) return;
    const { moved } = start;
    start = null;
    if (!moved) return;               // a tap: the click below does it
    swallow = true;                   // the click this drag ends with
    setTimeout(() => { swallow = false; });
    const caught = e.type === 'pointerup' && y >= CLICK;
    release();
    if (caught) commit();
  }
  cord.addEventListener('pointerup', letGo);
  cord.addEventListener('pointercancel', letGo);
  /* A tap, Enter or Space: the cord pulls itself, then the light changes.
     On the capture phase, so js/icon-bar.js only hears the click made here. */
  let pulling = false;
  cord.addEventListener('click', (e) => {
    if (own || (calm.matches && !swallow)) return;   // reduced motion: a plain button
    e.stopImmediatePropagation();
    if (swallow || pulling) return;
    pulling = true;
    turn = 2;
    y = CLICK + 8;
    cord.animate([{ transform: 'none' }, { transform: pose(y, 0) }], { duration: 150, easing: PULL }).finished
      .catch(() => {}).then(() => { pulling = false; release(); commit(); });
  }, true);

  // --------------------------------------------------------- TEST: the pill
  const KEY = 'site.switchTest';
  const kinds = { spread: 'Glass', cord: 'Cord', reel: 'Reel' };
  let saved = null;
  try { saved = localStorage.getItem(KEY); } catch { /* private mode */ }
  const asked = new URLSearchParams(location.search).get('switch');   // ?switch=cord opens on one
  const test = document.createElement('div');
  test.className = 'switch-test';
  test.setAttribute('role', 'group');
  test.setAttribute('aria-label', 'Dark mode switch to test');
  test.innerHTML = Object.entries(kinds).map(([id, label]) => `<button type="button" data-kind="${id}">${label}</button>`).join('');
  function setKind(kind) {
    root.dataset.switch = kind;
    try { localStorage.setItem(KEY, kind); } catch { /* private mode */ }
    test.querySelectorAll('button').forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.kind === kind)));
  }
  test.addEventListener('click', (e) => { const b = e.target.closest('button'); if (b) setKind(b.dataset.kind); });

  // -------------------------------------------------------------------- boot
  setKind(asked in kinds ? asked : saved in kinds ? saved : 'spread');
  document.querySelector('.bottom-nav').after(button);
  document.currentScript.after(cord, test);
  window.bendGlass(button);
})();
