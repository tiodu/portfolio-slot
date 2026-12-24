/*
 * Ten backgrounds to compare on the real home page (home.html?bg=1 to 10).
 * Nothing here loads without ?bg, so the normal page is untouched.
 *
 * Concept: one contract, many strategies.
 * Every idea is a function that gets the same context (an empty layer, its
 * size, the pointer) and hands back the same few hooks: frame, press, layout,
 * destroy. This file owns the loop, the sizing and the picker, so an idea
 * holds only its own drawing, and dropping nine of them is deleting files.
 *
 * The layer lives inside #stage, behind the 3D canvas. It is fixed to the
 * window, or as tall as the page when an idea is pinned to the text (page).
 */
import { onThemeChange } from '../icon-bar.js';

const ideas = [
  { id: 'dots', name: 'Today: dots', note: 'The dotted paper that is live now.' },
  { id: 'white', name: 'White', note: 'Plain white. Nothing else.' },
  { id: 'neural-paint', name: 'Neural paint', note: 'A small neural network picks every pixel. Tap for a new one.', load: () => import('./neural-paint.js') },
  { id: 'descent', name: 'Descent', note: 'Dots roll downhill, the way models learn. Tap to drop one.', load: () => import('./descent.js') },
  { id: 'denoise', name: 'Denoise', note: 'Noise turns into a picture, step by step, like image models.', load: () => import('./denoise.js') },
  { id: 'attention', name: 'Attention', note: 'Lines join words that look alike. Tap a word.', load: () => import('./attention.js') },
  { id: 'clusters', name: 'Clusters', note: 'Points sort themselves into five colour groups.', load: () => import('./clusters.js') },
  { id: 'cells', name: 'Cells', note: 'Each cell reads its neighbours through one tiny filter.', load: () => import('./cells.js') },
  { id: 'tokens', name: 'Tokens', note: 'The page, cut into the word pieces a language model reads.', load: () => import('./tokens.js') },
  { id: 'swarm', name: 'Swarm', note: 'Simple agents follow the trails the others leave.', load: () => import('./swarm.js') },
  { id: 'vision', name: 'Vision', note: 'The page as a machine sees it: boxes and labels.', load: () => import('./vision.js') },
];

const root = document.documentElement;
const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
const home = document.querySelector('#home');
const slot = document.querySelector('#machine-slot');

const layer = document.createElement('div');
layer.id = 'bg';
layer.setAttribute('aria-hidden', 'true');

const token = (name) => getComputedStyle(root).getPropertyValue(name).trim();
const ctx = { layer, reduced, w: 1, h: 1, dpr: 1, pointer: { x: -1e4, y: -1e4 }, token, home };

let scene = null, current = -1, ticket = 0, last = 0, since = 0;

function measure() {
  ctx.w = layer.clientWidth || innerWidth;
  ctx.h = layer.clientHeight || innerHeight;
  ctx.dpr = Math.min(devicePixelRatio || 1, 2);
}

const showing = () => !document.hidden && root.dataset.theme !== 'dark' && document.body.dataset.view !== 'case';

async function show(i) {
  const mine = ++ticket;
  const idea = ideas[i];
  const mod = await idea.load?.();
  if (mine !== ticket) return;              // a newer choice won
  scene?.destroy?.();
  scene = null;
  layer.replaceChildren();
  current = i;
  root.dataset.bg = idea.id;
  layer.classList.toggle('bg-page', !!mod?.page);
  layer.style.height = mod?.page ? `${home.offsetHeight + home.offsetTop}px` : '';
  measure();
  try { scene = mod?.default(ctx) ?? null; } catch (err) { console.warn(`Background "${idea.id}" could not start.`, err); }
  since = 0;
  syncPicker();
  const url = new URL(location.href);
  url.searchParams.set('bg', String(i));
  history.replaceState(history.state, '', url);   // keeps the hash, so a refresh lands here again
}

/* One loop for all of them, at the rate the idea asks for. */
function tick(now) {
  requestAnimationFrame(tick);
  if (reduced || !scene?.frame || !showing()) { last = now; return; }
  if (now - last < 1000 / (scene.fps ?? 60) - 4) return;
  const dt = Math.min(0.05, (now - last) / 1000);
  last = now;
  since += dt;
  scene.frame(since, dt);
}

// ----------------------------------------------------------------- inputs
addEventListener('pointermove', (e) => { ctx.pointer.x = e.clientX; ctx.pointer.y = e.clientY; }, { passive: true });
document.addEventListener('pointerleave', () => { ctx.pointer.x = ctx.pointer.y = -1e4; });
/* A tap: down and up in the same spot, so scrolling with a thumb does not
   count. Not "click", which iOS keeps back on plain, unlinked areas. */
let down = null;
addEventListener('pointerdown', (e) => { down = e.isPrimary && e.button === 0 ? { x: e.clientX, y: e.clientY } : null; }, { passive: true });
addEventListener('pointercancel', () => { down = null; });
addEventListener('pointerup', (e) => {
  const tap = down && Math.hypot(e.clientX - down.x, e.clientY - down.y) < 8;
  down = null;
  if (e.pointerType === 'touch') ctx.pointer.x = ctx.pointer.y = -1e4;   // a lifted finger is nowhere
  if (!tap || !scene?.press || !showing() || e.target.closest?.('a, button, input, select, summary, .bg-picker')) return;
  const r = slot.getBoundingClientRect();
  if (e.clientX > r.left && e.clientX < r.right && e.clientY > r.top && e.clientY < r.bottom) return;   // that is the machine's
  scene.press(e.clientX, e.clientY);
});

/* Start again on a new width. Height alone changes all the time on a phone,
   as the browser's bars slide away, so only page-tall ideas care. */
let seenW = innerWidth, seenH = home.offsetHeight, timer = 0;
new ResizeObserver(() => {
  clearTimeout(timer);
  timer = setTimeout(() => {
    if (current < 0 || document.body.dataset.view !== 'home') return;
    const pinned = layer.classList.contains('bg-page');
    if (innerWidth === seenW && !(pinned && home.offsetHeight !== seenH)) return;
    seenW = innerWidth; seenH = home.offsetHeight;
    if (pinned) layer.style.height = `${home.offsetHeight + home.offsetTop}px`;
    measure();
    if (scene?.layout) scene.layout(); else show(current);
  }, 200);
}).observe(home);

// ----------------------------------------------------------------- picker
const picker = document.createElement('section');
picker.className = 'bg-picker';
picker.setAttribute('aria-label', 'Compare backgrounds');
const chevron = (d) => `<svg viewBox="0 0 20 20" width="20" height="20" aria-hidden="true"><path d="${d}" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/></svg>`;
picker.innerHTML = `
  <button type="button" data-step="-1" aria-label="Previous background">${chevron('M12 4.5 6.5 10l5.5 5.5')}</button>
  <div class="bg-now">
    <label class="sr-only" for="bg-select">Background</label>
    <select id="bg-select">${ideas.map((o, i) => `<option value="${i}">${i ? `${i}. ` : ''}${o.name}</option>`).join('')}</select>
    <p aria-live="polite"></p>
  </div>
  <button type="button" data-step="1" aria-label="Next background">${chevron('M8 4.5 13.5 10 8 15.5')}</button>`;
const select = picker.querySelector('select');
const note = picker.querySelector('p');

function syncPicker() {
  select.value = String(current);
  note.textContent = root.dataset.theme === 'dark' ? 'These are for light mode. Switch back to see them.' : ideas[current]?.note ?? '';
}
picker.addEventListener('click', (e) => {
  const step = Number(e.target.closest('[data-step]')?.dataset.step);
  if (step) show((Math.max(0, current) + step + ideas.length) % ideas.length);
});
select.addEventListener('change', () => show(Number(select.value)));
onThemeChange(syncPicker);

// ------------------------------------------------------------------- boot
/* The 2D machine hides #stage, so there the layer goes behind the body. */
function place() {
  const flat = document.body.dataset.engine === '2d';
  const host = flat ? document.body : document.querySelector('#stage');
  if (layer.parentNode !== host) host.prepend(layer);
}
place();
new MutationObserver(place).observe(document.body, { attributes: true, attributeFilter: ['data-engine'] });
document.body.append(picker);
const asked = Number(new URLSearchParams(location.search).get('bg'));
await document.fonts.ready;
show(Number.isInteger(asked) && asked >= 0 && asked < ideas.length ? asked : 1);
requestAnimationFrame(tick);
