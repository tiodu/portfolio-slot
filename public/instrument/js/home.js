/*
 * The column home (home.html). A fork of app.js for the one-column page:
 * same journeys, same machine, same case pages. What differs:
 * - no themes: the page is the instrument look with Helvetica tokens;
 * - the machine scrolls with the column. A pull never moves the page: the
 *   zoom starts from wherever the cabinet is, and back returns there;
 * - a work-list click opens the case page in place, and back returns to
 *   the same spot in the list;
 * - the footer shows the build hash.
 * If this page becomes the home, app.js and index.html retire.
 *
 * Concept: choreography as cancellable async functions.
 * Each user journey (spin, open, pull again, back) is one async function
 * that reads top to bottom like a storyboard. Each one starts with
 * begin(), which aborts whatever was running. Every await checks the
 * signal, and every journey ends by setting a complete, known view, so an
 * interrupted journey never leaves the page half-way between two.
 */
import { applyMotionTokens, dur, cssEase } from './tokens.js';
import { createMachine } from './state.js';
import { createRouter, caseHref, homeHref } from './router.js';
import { studies, bySlug } from './content.js';
import { renderCase, wireCase, enterCase, leaveCase } from './views/case.js';
import { renderColumnIndex } from './views/column-index.js';
import { renderMoreWork, renderWriting } from './views/more-work.js';
import { renderSideProjects } from './views/side-projects.js';
import { animate, wait } from './motion.js';
import { initThemeToggle, onThemeChange, underTheme } from './icon-bar.js';
import { createReelFlip } from './reel-flip.js';
import { setRoom, roomColors, createStrips } from './room.js';
import { initHints } from './hints.js';
import { initActivity } from './activity.js';
import { day } from './machine/day.js';
import { night } from './machine/night.js';
import { createLeverJump } from './game/lever-jump.js';

const cabinetFor = (mode) => (mode === 'dark' ? night : day);

applyMotionTokens();

const $ = (s) => document.querySelector(s);
const body = document.body;
const els = {
  stage: $('#stage'), slot: $('#machine-slot'), hero: $('#machine-slot'),
  home: $('#home'), caseView: $('#case'), main: $('main'),
  spin: $('#spin'), spinLabel: $('#spin .spin-label'), back: $('#back'),
  floppy: $('#floppy'), quit: $('#quit-game'),
  announcer: $('#announcer'),
};
renderColumnIndex($('#work-list'));
renderMoreWork($('#more-list'));
renderWriting($('#writing-list'));
renderSideProjects($('#side-list'));
initActivity();
initThemeToggle();

// The build hash, written at build time (app/build.json). Unlinked: the repo is private.
fetch('/build.json').then((r) => (r.ok ? r.json() : null)).then((b) => {
  if (b?.sha) $('#build').textContent = b.sha;
}).catch(() => { /* static server, no build info: keep "local" */ });

// ------------------------------------------------------------ environment
const params = new URLSearchParams(location.search);
const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
// ?2d forces the 2D machine, ?3d skips the low-power guess (not reduced motion).
// No core-count check: WebKit caps navigator.hardwareConcurrency at 2 on
// iOS, so that guess sent every iPhone to the 2D machine.
const lowPower = params.has('2d') || (!params.has('3d') && (
  (navigator.deviceMemory && navigator.deviceMemory <= 2)
  || navigator.connection?.saveData === true));

function webglAvailable() {
  try { return !!document.createElement('canvas').getContext('webgl2'); } catch { return false; }
}

// ---------------------------------------------------------- state + view
const fsm = createMachine('transitioning');
fsm.subscribe((state) => { body.dataset.state = state; syncSpinButton(); syncStage(); });

let current = -1;                    // case on screen, or the last one landed
const nextIndex = () => (current + 1) % studies.length;  // deterministic: every pull lands the next study

/* Where a work-list click left the page. Set while a case opened from
   the list is on screen, so back lands on the same row, not the top. */
let listReturn = null;

/* Where the page was when the machine zoomed into a case. The page stays
   put for the pull, and back zooms out to the same spot. */
let homeScroll = 0;

let run = null;
function begin() { run?.abort(); reelFlip?.drop(); run = new AbortController(); return run.signal; }

const strips = createStrips(els.stage);

/* Views: home | theatre (machine full screen, on top) | reveal (machine on
   top of the case page, about to fade) | case.
   The canvas scrolls with the column on home and is fixed over everything
   in theatre and reveal, so there the camera takes over the page's offset. */
const homeTitle = document.title;
function setView(name) {
  body.dataset.view = name;
  // A paper texture behind the machine keeps its place when the stage goes fixed.
  els.stage.style.setProperty('--paper-shift', `${name === 'theatre' || name === 'reveal' ? -homeScroll : 0}px`);
  const s = name === 'case' || name === 'reveal' ? studies[current] : null;
  document.title = s ? `${s.title}, Eduardo de Souza` : homeTitle;
  machine?.setPageScroll?.(name === 'theatre' || name === 'reveal' ? homeScroll : 0);
  els.home.hidden = name === 'case' || name === 'reveal';
  els.caseView.hidden = !(name === 'case' || name === 'reveal');
  els.stage.getAnimations().forEach((a) => a.cancel());
  // The case study is set on its own colour. In theatre the strips are the colour, over the page.
  setRoom(s?.slug ?? null, els.caseView);
  if (name === 'home' || name === 'case') { strips.clear(); machine?.setRoom?.(null); }
  syncStage();
}

let heroVisible = true;
new IntersectionObserver(([e]) => { heroVisible = e.isIntersecting; syncStage(); }).observe(els.hero);

function syncStage() {
  if (!machine || machine.fallback) return;
  const v = body.dataset.view;
  machine.setActive(v === 'theatre' || v === 'reveal' || (v === 'home' && (heroVisible || !fsm.is('idle'))));
}

function syncSpinButton() {
  const s = fsm.state;
  const busy = s !== 'idle' && s !== 'playing';
  els.spin.setAttribute('aria-disabled', String(busy));
  els.spinLabel.textContent = s === 'idle' || s === 'leaving' ? 'Pull the lever' : s === 'playing' ? 'Pull to hop' : s === 'landed' || s === 'transitioning' ? 'Opening' : 'Spinning';
}

function announce(text) {
  els.announcer.textContent = '';
  requestAnimationFrame(() => { els.announcer.textContent = text; });
}

/* Reduced motion and the 2D fallback swap views with a crossfade. The View
   Transitions API does the snapshotting for free where it exists. A swap
   that was interrupted before it happened leaves the page alone. */
async function calmSwap(swap, signal) {
  const update = () => { if (!signal?.aborted) swap(); };
  if (document.startViewTransition) {
    const vt = document.startViewTransition(update);
    try { await vt.finished; } catch { /* skipped by a newer transition */ }
    return;
  }
  await animate(els.main, [{ opacity: 1 }, { opacity: 0 }], { duration: dur.calm / 2, easing: 'ease-out' });
  update();
  await animate(els.main, [{ opacity: 0 }, { opacity: 1 }], { duration: dur.calm / 2, easing: 'ease-in' });
}

/* Empty the case view. Leaving it from below the hero fades the whole view
   out and holds it there; dropped here, or every later case opens invisible. */
function clearCase() {
  els.caseView.getAnimations().forEach((a) => a.cancel());
  els.caseView.innerHTML = '';
}

function focusCaseTitle() { $('#cs-title')?.focus({ preventScroll: true }); }

// ------------------------------------------------- PROTOTYPE: build-up intros
/* A small bar to play the three versions (js/machine/buildup.js) and compare
   them. ?build=sketch, exploded or printed picks the one that plays on load. */
const BUILDS = [['sketch', 'Sketch'], ['exploded', 'Exploded'], ['printed', 'Printed']];
const firstBuild = BUILDS.some(([k]) => k === params.get('build')) ? params.get('build') : 'sketch';
async function buildupBar(ready) {
  const bar = document.createElement('div');
  bar.id = 'buildup-bar';
  bar.setAttribute('role', 'group');
  bar.setAttribute('aria-label', 'Build-up versions');
  bar.innerHTML = `<style>
    #buildup-bar { position: fixed; top: 10px; right: 10px; z-index: 60; display: flex; gap: 2px; padding: 4px; border-radius: 99px; background: #151514; font: 500 13px/1 var(--font-helvetica, sans-serif); }
    #buildup-bar button { appearance: none; border: 0; border-radius: 99px; padding: 9px 11px; min-height: 32px; background: none; color: #fff; font: inherit; cursor: pointer; }
    #buildup-bar button[aria-pressed="true"] { background: #fff; color: #151514; }
    #buildup-bar button:focus-visible { outline: 2px solid #ff5a1f; outline-offset: 2px; }
    @media (max-width: 640px) { #buildup-bar { position: absolute; top: 284px; right: auto; left: 50%; translate: -50% 0; white-space: nowrap; } }
    body:not([data-view="home"]) #buildup-bar { display: none; }
  </style>${BUILDS.map(([k, name], i) => `<button type="button" data-build="${k}">${i + 1} ${name}</button>`).join('')}<button type="button" data-slow aria-pressed="false">Slow</button>`;
  body.append(bar);
  const slow = bar.querySelector('[data-slow]');
  const mark = (kind) => bar.querySelectorAll('[data-build]').forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.build === kind)));
  const play = (b) => machine.playBuildup(b, { speed: slow.getAttribute('aria-pressed') === 'true' ? 0.4 : 1 });
  // Any press, scroll or key finishes it at once.
  const skip = () => machine.skipBuildup();
  for (const type of ['pointerdown', 'wheel', 'touchmove', 'keydown']) addEventListener(type, skip, { capture: true, passive: true });
  bar.addEventListener('click', async (e) => {
    const b = e.target.closest('button');
    if (b === slow) { slow.setAttribute('aria-pressed', String(slow.getAttribute('aria-pressed') !== 'true')); return; }
    if (!b || !fsm.is('idle') || machine.theme !== day.name) return;
    mark(b.dataset.build);
    scrollTo({ top: 0 });
    const next = await machine.prepareBuildup(b.dataset.build);
    if (fsm.is('idle')) play(next); else machine.skipBuildup();
  });
  if (!ready) return;
  mark(firstBuild);
  // The name rolls in first, then the cabinet.
  await new Promise((resolve) => setTimeout(resolve, Math.max(0, 1100 - performance.now())));
  play(ready);
}

// ---------------------------------------------------------------- machine
let machine = null;
const machineReady = (async () => {
  if (!reduced && !lowPower && webglAvailable()) {
    try {
      const { createStage } = await import('./machine/stage.js');
      const { readColors } = await import('./machine/textures.js');
      const palette = { light: underTheme('light', readColors), dark: underTheme('dark', readColors) };
      const { loadStickerArt } = await import('./machine/stickers.js');
      const stickerArt = await loadStickerArt();
      machine = await createStage({
        mount: els.stage, slot: els.slot, studies,
        onLeverPull: ({ manual }) => spin({ manual }),
        onReelStop: (i) => dropStrip(i),
        roomOf: (s) => roomColors(s.slug),
        canRebuild: () => fsm.is('idle'),   // a theme switch waits until no journey is running
        canAttract: () => fsm.is('idle') && body.dataset.view === 'home',   // no shuffle once a result has landed
        // Day cabinet only: the Figma and Claude stickers, bottom right.
        cabinet: (theme) => (theme === night ? {} : { stickers: { set: 'laptop', art: stickerArt } }),
        initialTheme: cabinetFor(document.documentElement.dataset.theme),
        colorsOf: (theme) => (theme === night ? palette.dark : palette.light),
      });
      // Dark mode turns the machine into the night cabinet: a jump and a turn.
      onThemeChange((t) => { machine.setCabinet(cabinetFor(t), { flip: true }); });
      const buildup = body.dataset.view === 'home' && machine.theme === day.name && await machine.prepareBuildup(firstBuild);
      body.dataset.engine = 'webgl';
      syncStage();
      buildupBar(buildup);
      // The next study's coloured reel face too: a pull then has nothing left to draw.
      // Once the page has settled, build the other mode's cabinet, so the flip never waits for it.
      setTimeout(() => machine.prepare(machine.theme === night.name ? day : night).catch(() => {}), 1200);
      return machine;
    } catch (err) {
      console.warn('3D machine unavailable, using the 2D one.', err);
    }
  }
  const { createFallback } = await import('./machine/fallback.js');
  machine = createFallback({ slot: els.slot, studies, reduced });
  els.slot.addEventListener('click', (e) => { if (e.target.closest('.fb')) spin(); });
  body.dataset.engine = '2d';
  return machine;
})();

// --------------------------------------------------------------- journeys

/* Home: pull, spin, land, push into the reel. */
async function spin({ manual = false } = {}) {
  if (!fsm.is('idle') || body.dataset.view !== 'home') return;
  const signal = begin();
  listReturn = null;
  fsm.send('PULL');
  const m = await machineReady;
  if (signal.aborted) return;
  await spinAndOpen(m, nextIndex(), { manual, signal });
}

/* Lever jump: the disk slot on the day cabinet starts a half-minute game
   on the reels, where a pull hops instead of spinning. It is a journey like
   the others, so anything that starts another one stops it cleanly. */
let jump = null;
async function playGame() {
  if (!fsm.is('idle') || body.dataset.view !== 'home' || els.floppy.hidden) return;
  const signal = begin();
  const m = await machineReady;
  if (signal.aborted || !fsm.send('PLAY')) return;
  jump ??= createLeverJump({ machine: m, lamps: studies.length, beat: reduced });
  els.spin.focus({ preventScroll: true });
  announce('Lever jump. Pull the lever, or press Space, to hop the floppy disks. Escape quits.');
  const score = (r) => announce(`You hopped ${r.hopped} of ${r.total} disks.`);
  await jump.play({ signal, visible: () => heroVisible, onScore: score });
  fsm.send('STOP');                              // the run ended by itself; a quit has already said so
  await m.leaveGame({ instant: !fsm.is('leaving') });
  if (!fsm.is('leaving')) return;                // another journey took over
  fsm.send('ARRIVE_HOME');
  if (document.activeElement === els.spin || document.activeElement === els.quit || document.activeElement === body) els.floppy.focus({ preventScroll: true });
}
/* Out of the game at once, at any point, the disk going in included: the page
   leaves on this very tap or key, and the cabinet catches up behind it. */
function quitGame() {
  if (!fsm.is('playing')) return;
  run?.abort();
  fsm.send('STOP');
}

/* The button over the disk slot: one control for mouse, touch and keyboard. */
async function placeFloppy() {
  const m = await machineReady;
  await m.settled?.();
  const r = body.dataset.view === 'home' ? m.diskRect() : null;
  els.floppy.hidden = !r;
  if (!r) return;
  const s = els.slot.getBoundingClientRect();
  const w = Math.max(44, r.width + 8), h = Math.max(44, r.height + 8);
  els.floppy.style.cssText = `left:${r.left + r.width / 2 - w / 2 - s.left - scrollX}px;top:${r.top + r.height / 2 - h / 2 - s.top - scrollY}px;width:${w}px;height:${h}px`;
}

/* A work-list click: no trip through the machine, the page simply swaps
   for the case study, like any link. */
function openFromList(i) {
  listReturn = scrollY;
  router.push(caseHref(studies[i].slug));
  openCaseShort(i);
}

/* The colour of the study about to land: a strip falls as each reel stops.
   With the first one the machine goes on top, so the strips cover the page. */
let landing = null;
function dropStrip(i) {
  if (landing === null) return;               // the reels are turning for the game
  if (body.dataset.view === 'home') { homeScroll = scrollY; setView('theatre'); }
  strips.drop(studies[landing].slug, i);
  machine.lightReel(i);
}

async function spinAndOpen(m, target, { manual = false, signal }) {
  if (!m.fallback) { m.setRoom(target); landing = target; }
  signal.addEventListener('abort', () => { landing = null; }, { once: true });
  const ok = await m.pullAndSpin(target, {
    signal, manual,
    onSpin: () => fsm.send('SPIN'),
    onSettle: () => fsm.send('SETTLE'),
  });
  if (signal.aborted) return;                 // a newer journey may have its own landing by now
  landing = null;
  if (!ok) return;
  fsm.send('SETTLE');
  fsm.send('LAND');
  current = target;
  const s = studies[target];
  announce(`Landed on ${s.n}, ${s.title}. Opening the case study.`);
  if (!(await wait(dur.holdOnWin, signal))) return;
  await openFromMachine(target, signal);
}

async function openFromMachine(i, signal) {
  fsm.send('NAVIGATE');
  if (body.dataset.view === 'home') homeScroll = scrollY;   // pulling again starts in theatre: keep the first spot
  router.push(caseHref(studies[i].slug));
  const m = machine;
  if (m.fallback) {
    const rect = m.heroRect();
    return showCase(i, { fromRect: rect, mode: rect ? 'machine' : 'calm', signal });
  }
  if (body.dataset.view !== 'theatre') setView('theatre');
  if (!(await m.pushIn(signal))) return;
  return showCase(i, { fromRect: m.heroRect(), mode: 'machine', signal, overStage: true });
}

/* Put case i on screen. overStage: the machine is still on top and fades
   away to reveal the page, while the numeral flies to its hero spot. */
async function showCase(i, { fromRect = null, mode, signal, overStage = false }) {
  current = i;
  const fill = () => { clearCase(); els.caseView.innerHTML = renderCase(i); reelFlip?.watch(); };
  if (mode !== 'calm') fill();
  if (mode === 'calm') {
    // Filled inside the swap, or the old page's snapshot already shows the new one.
    await calmSwap(() => { fill(); setView('case'); scrollTo(0, 0); }, signal);
  } else if (overStage) {
    setView('reveal');
    scrollTo(0, 0);
    const entering = enterCase(els.caseView, { fromRect, mode, signal });
    await animate(els.stage, [{ opacity: 1 }, { opacity: 0 }],
      { duration: dur.canvasFade, easing: cssEase('standard'), fill: 'forwards' }, signal);
    if (signal.aborted) return;
    setView('case');
    await entering;
  } else {
    setView('case');
    scrollTo(0, 0);
    await enterCase(els.caseView, { fromRect, mode, signal });
  }
  if (signal.aborted) return;
  fsm.send('ARRIVE_CASE');
  focusCaseTitle();
}

/* Case page back into the machine: the numeral flies to the reel, the
   machine fades up over it, and the page underneath is swapped for home. */
async function collapseToMachine(signal, { centred }) {
  const m = machine;
  m.setRoom(current, { lit: true });
  m.jump({ blend: 1, centred: centred ? 1 : 0, study: current });
  m.setActive(true);
  await leaveCase(els.caseView, { toRect: m.heroRect(), signal });
  if (signal.aborted) return false;
  strips.cover(studies[current].slug);
  setView('reveal');
  await animate(els.stage, [{ opacity: 0 }, { opacity: 1 }],
    { duration: dur.canvasFade, easing: cssEase('standard'), fill: 'forwards' }, signal);
  if (signal.aborted) return false;
  setView('theatre');
  scrollTo(0, homeScroll);
  clearCase();
  return true;
}

async function goHome({ fromHistory = false, anchor = null, focusSpin = true } = {}) {
  const signal = begin();
  fsm.send('NAVIGATE');
  if (!fromHistory) router.push(homeHref);
  const m = machine;                 // may still be loading: then leave without it
  const view = body.dataset.view;
  const returnTo = listReturn;
  listReturn = null;

  if (!m || m.fallback || anchor || view === 'home' || returnTo !== null) {
    await calmSwap(() => {
      setView('home');
      clearCase();
      if (m && !m.fallback) m.jump({ blend: 0, centred: 0 });   // a short open left the camera inside the reel
      if (anchor) document.getElementById(anchor)?.scrollIntoView();
      else if (view !== 'home') scrollTo(0, returnTo ?? homeScroll);
    }, signal);
  } else {
    if (view === 'case') { if (!(await collapseToMachine(signal, { centred: false }))) return; }
    else setView('theatre');          // interrupted mid-move: carry on from here
    scrollTo(0, homeScroll);
    // The strips fall away and uncover the page while the camera pulls back.
    m.dimRoom();
    const [ok] = await Promise.all([m.pullOut(signal, { centred: false }), strips.leave()]);
    if (!ok || signal.aborted) return;
    setView('home');
  }
  if (signal.aborted) return;
  fsm.send('ARRIVE_HOME');
  if (returnTo !== null) $(`#work-list a[data-study="${current}"]`)?.focus({ preventScroll: true });
  else if (focusSpin && !anchor) els.spin.focus({ preventScroll: true });
  announce('Back at the machine.');
}

/* Case to case: back out through the machine and land the next one. */
async function pullAgain() {
  if (!fsm.is('caseStudy')) return;
  const signal = begin();
  fsm.send('NAVIGATE');
  listReturn = null;                 // this trip ends at the machine, not the list
  const m = await machineReady;      // a direct load can get here before the machine does
  if (signal.aborted) return;
  const target = nextIndex();
  if (m.fallback) {
    await calmSwap(() => { setView('home'); clearCase(); scrollTo(0, 0); }, signal);
  } else {
    if (!(await collapseToMachine(signal, { centred: true }))) return;
    if (!(await m.pullOut(signal, { centred: true }))) return;
  }
  if (signal.aborted) return;
  fsm.send('PULL');
  announce('Pulling again.');
  await spinAndOpen(m, target, { signal });
}

/* Case to case by scrolling on past the foot: the page itself is the reel.
   A journey like the others, so Back or Escape stops it at once. */
const reelFlip = reduced ? null : createReelFlip({
  page: els.caseView,
  canPull: () => fsm.is('caseStudy'),
  next: () => studies[nextIndex()].slug,
  label: () => ({ from: studies[current].n, n: studies[nextIndex()].n, title: studies[nextIndex()].title }),
  fill: (face) => { face.dataset.room = studies[nextIndex()].slug; face.innerHTML = renderCase(nextIndex(), { wire: false }); },
  onFlip: () => { const signal = begin(); fsm.send('NAVIGATE'); return signal; },
  onLand: () => {
    const i = current = nextIndex();
    router.push(caseHref(studies[i].slug));
    setView('case');
    wireCase(els.caseView);
    machineReady.then((m) => { if (current === i && fsm.is('caseStudy')) m.jump({ blend: 1, centred: 0, study: i }); });
    fsm.send('ARRIVE_CASE');
    focusCaseTitle();
  },
});

/* Links, history and direct loads: no camera move, a short entrance. */
async function openCaseShort(i, { direct = false } = {}) {
  const signal = begin();
  fsm.send('NAVIGATE');
  const fromCase = body.dataset.view === 'case';
  if (body.dataset.view === 'home') homeScroll = 0;   // not a pull: back ends at the top
  if (!direct && !fromCase && !reduced) {
    await animate(els.home, [{ opacity: 1 }, { opacity: 0 }], { duration: dur.pageOut, easing: cssEase('exit') }, signal);
    if (signal.aborted) return;
  }
  await showCase(i, { mode: reduced || fromCase ? 'calm' : 'short', signal });
  machineReady.then((m) => { if (!signal.aborted && current === i) m.jump({ blend: 1, centred: 0, study: i }); });
}

// ----------------------------------------------------------------- wiring
const router = createRouter((route) => {
  if (route.name === 'case') {
    const i = bySlug(route.slug);
    if (i < 0) return goHome({ fromHistory: true });
    if (fsm.is('caseStudy') && current === i) return;   // in any other state that page is on its way out
    openCaseShort(i);
  } else if (body.dataset.view !== 'home' || !fsm.is('idle') || route.anchor) {
    if (body.dataset.view === 'home' && route.anchor && fsm.is('idle')) return; // plain in-page anchor
    goHome({ fromHistory: true, anchor: route.anchor, focusSpin: false });
  }
});

els.spin.addEventListener('click', (e) => {
  if (!fsm.is('playing')) spin();
  else if (e.detail === 0) jump?.hop();          // from a screen reader; a press already hopped
});
els.spin.addEventListener('pointerdown', (e) => { if (fsm.is('playing') && e.isPrimary && e.button === 0) jump?.hop(); });
els.floppy.addEventListener('click', playGame);
for (const [type, on] of [['pointerenter', true], ['pointerleave', false], ['focus', true], ['blur', false]]) {
  els.floppy.addEventListener(type, () => machine?.offerDisk(on));
}
els.quit.addEventListener('click', quitGame);
// Observed after the stage's own observer, so it has measured the new size first.
machineReady.then(() => new ResizeObserver(placeFloppy).observe(els.slot));
onThemeChange(() => { quitGame(); placeFloppy(); });
addEventListener('keydown', (e) => {
  if (!fsm.is('playing')) return;
  if (e.key === 'Escape') { quitGame(); return; }
  const { target } = e;
  const elsewhere = target !== els.spin && target.closest?.('a, button, input, summary');   // it keeps its own keys
  if (!heroVisible || !(e.key === 'ArrowUp' || (!elsewhere && (e.key === ' ' || e.key === 'Enter')))) return;
  e.preventDefault();
  if (!e.repeat) jump?.hop();
});
initHints($('#hint'), { isIdle: () => fsm.is('idle') && body.dataset.view === 'home', onThemeChange });
// The name links home. Already there, so it only rolls.
$('.name-link').addEventListener('click', (e) => {
  if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
  e.preventDefault();
  window.nameReel?.rollName();
});
$('#work-list').addEventListener('click', (e) => {
  const a = e.target.closest('a[data-study]');
  if (!a || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0) return;
  if (body.dataset.view !== 'home' || !fsm.is('idle', 'playing', 'leaving')) return;
  e.preventDefault();
  openFromList(Number(a.dataset.study));
});
els.back.addEventListener('click', () => goHome());
els.caseView.addEventListener('click', (e) => {
  if (e.target.closest('[data-action="pull-again"]')) pullAgain();
});
addEventListener('keydown', (e) => {
  if (e.key === 'Escape' && body.dataset.view !== 'home') goHome();
});
$('.skip-link').addEventListener('click', (e) => {
  if (body.dataset.view !== 'home') return;      // from a case page the router handles it
  e.preventDefault();
  $('#work').scrollIntoView({ behavior: reduced ? 'auto' : 'smooth' });
  $('#work-title').focus({ preventScroll: true });
});
addEventListener('pagehide', (e) => { if (!e.persisted) machine?.destroy(); });

// ------------------------------------------------------------------- boot
const first = router.current();
const firstIndex = first.name === 'case' ? bySlug(first.slug) : -1;
if (firstIndex >= 0) {
  setView('case');
  openCaseShort(firstIndex, { direct: true });
} else {
  setView('home');
  fsm.send('ARRIVE_HOME');
}

// Exposed for testing and for curious readers in the console.
window.__portfolio = { fsm, get machine() { return machine; }, get game() { return jump; }, goHome, pullAgain, spin };
