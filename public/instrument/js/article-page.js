/*
 * articles/<slug>.html: plays the figures. The text and the last step of
 * every figure are already in the page (scripts/site/build.mjs).
 *
 * Concept: a timeline. Playing a figure is only moving its step number on
 * at set times; CSS transitions draw the change. Under reduced motion
 * nothing plays and each figure stays on its last step.
 */
import { betslip, formats, isOn } from './views/figures.js';
import { initHomeLink, initThemeToggle, markCurrentPage } from './icon-bar.js';

markCurrentPage();
initThemeToggle();
initHomeLink();

const calm = matchMedia('(prefers-reduced-motion: reduce)');
const running = new WeakMap();   // figure -> function that stops its run

const lastStep = (fig) => fig.dataset.at.split(',').length;

function setStep(fig, n) {
  fig.querySelectorAll('[data-on]').forEach((el) => el.classList.toggle('is-on', isOn(el.dataset.on, n)));
  fig.querySelectorAll('[data-text]').forEach((el) => { el.textContent = JSON.parse(el.dataset.text)[n]; });
}

function setCount(el, share) {
  el.textContent = formats[el.dataset.format](Number(el.dataset.count) * share);
}

function press(fig, n) {
  fig.querySelectorAll('[data-tap]').forEach((el) => {
    if (!el.dataset.tap.split(',').includes(String(n))) return;
    el.animate({ transform: ['none', 'scale(0.95)', 'none'] }, 250);
    const ring = document.createElement('i');
    ring.className = 'ripple';
    el.append(ring);
    ring.animate({ transform: ['scale(0.4)', 'scale(1.8)'], opacity: [1, 0] }, { duration: 500, easing: 'ease-out' }).finished
      .then(() => ring.remove(), () => ring.remove());
  });
}

/* Back to the first step, without animating the way there. */
function rewind(fig) {
  running.get(fig)?.();
  fig.classList.add('is-still');
  setStep(fig, 0);
  fig.querySelectorAll('[data-count]').forEach((el) => setCount(el, 0));
  void fig.offsetWidth;
  fig.classList.remove('is-still');
}

function finish(fig) {
  running.get(fig)?.();
  setStep(fig, lastStep(fig));
  fig.querySelectorAll('[data-count]').forEach((el) => setCount(el, 1));
}

function play(fig) {
  if (calm.matches) { finish(fig); return; }
  rewind(fig);
  const timers = fig.dataset.at.split(',').map((t, i) => setTimeout(() => {
    setStep(fig, i + 1);
    press(fig, i + 1);
  }, t * 1000));

  const counters = [...fig.querySelectorAll('[data-count]')];
  const start = performance.now();
  let raf = 0;
  const frame = (now) => {
    let busy = false;
    for (const el of counters) {
      const share = Math.min(1, Math.max(0, ((now - start) / 1000 - el.dataset.delay) / el.dataset.dur));
      setCount(el, 'linear' in el.dataset ? share : 1 - (1 - share) ** 3);
      if (share < 1) busy = true;
    }
    if (busy) raf = requestAnimationFrame(frame);
  };
  if (counters.length) raf = requestAnimationFrame(frame);
  running.set(fig, () => { timers.forEach(clearTimeout); cancelAnimationFrame(raf); });
}

/* The controls only exist for people who can use them. */
function showControls(fig) {
  fig.querySelectorAll('.kpi-switch').forEach((el) => { el.hidden = false; });
  fig.querySelectorAll('[data-replay]').forEach((el) => { el.hidden = calm.matches; });
}

const seen = new IntersectionObserver((entries) => entries.forEach(({ isIntersecting, target }) => {
  if (!isIntersecting) return;
  seen.unobserve(target);
  play(target);
}), { threshold: 0.35 });

document.querySelectorAll('.fig').forEach((fig) => {
  showControls(fig);
  if (calm.matches) return;
  rewind(fig);
  seen.observe(fig);
});

// Turned on halfway: everything goes to its last step.
calm.addEventListener('change', () => document.querySelectorAll('.fig').forEach((fig) => {
  showControls(fig);
  if (calm.matches) { seen.unobserve(fig); finish(fig); }
}));

document.addEventListener('click', (e) => {
  const button = e.target.closest('[data-replay], [data-set-flow]');
  if (!button) return;
  const fig = button.closest('.fig');
  seen.unobserve(fig);
  const flow = button.dataset.setFlow;
  if (!flow || flow === fig.dataset.flow) { play(fig); return; }
  // The other betslip flow is another figure: swap it in, keep the focus.
  running.get(fig)?.();
  const box = document.createElement('div');
  box.innerHTML = betslip(fig.querySelector('figcaption').textContent, flow);
  const next = box.firstElementChild;
  fig.replaceWith(next);
  showControls(next);
  next.querySelector(`[data-set-flow="${flow}"]`).focus({ preventScroll: true });
  play(next);
});
