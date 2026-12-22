/*
 * work/<slug>.html, show-first variant. The page is complete without this
 * file: it adds clips that play on screen, one button that pauses them
 * all, the theme wipe, and the saved light or dark theme.
 */
import { initThemeToggle } from './icon-bar.js';

initThemeToggle();   // no toggle here: it only follows the saved theme

/* Clips play only while on screen. Under reduced motion they start
   paused, and the button is the way to ask for them. */
const clips = [...document.querySelectorAll('.show video')];
const button = document.querySelector('[data-clips]');
const visible = new Set();
let playing = !matchMedia('(prefers-reduced-motion: reduce)').matches;

/* Autoplay refused: hand over the controls. Any other rejection is only a
   clip that left the screen before it had loaded. */
const start = (v) => v.play().catch((e) => { if (e.name === 'NotAllowedError') v.controls = true; });
function sync() {
  clips.forEach((v) => (playing && visible.has(v) ? start(v) : v.pause()));
  button.textContent = playing ? 'Pause' : 'Play';
  button.setAttribute('aria-label', `${button.textContent} all clips`);
}
if (clips.length && 'IntersectionObserver' in window) {
  clips.forEach((v) => { v.controls = false; });
  const io = new IntersectionObserver((entries) => {
    entries.forEach(({ target, isIntersecting }) => visible[isIntersecting ? 'add' : 'delete'](target));
    sync();
  }, { threshold: 0.35 });
  clips.forEach((v) => io.observe(v));
  button.hidden = false;
  button.addEventListener('click', () => { playing = !playing; sync(); });
}

document.querySelectorAll('.wipe-input').forEach((range) => range.addEventListener('input', () => {
  range.parentElement.style.setProperty('--pos', `${range.value}%`);
  range.setAttribute('aria-valuetext', `${range.value}% ${range.dataset.after}`);
}));
