/*
 * The struck-through "gambling" in the home intro.
 *
 * Concept: progressive enhancement. The markup is plain struck text. This
 * module upgrades it to an interactive control only when there is something
 * to show, so an empty list ships no dead button and no tab stop.
 *
 * Clips are self-hosted (media/reactions/). Hotlinking a gif site would
 * break the "no tracking" promise. Reduced motion: no reaction at all,
 * because an animated clip is exactly what the setting asks us to skip.
 */
export const REACTIONS = [
  // [TODO] Eduardo to supply clips, e.g. 'media/reactions/dollar-eyes.webp'.
];

export function initReactions() {
  const btn = document.getElementById('strike');
  const box = document.getElementById('reaction');
  if (!btn || !box) return;
  const reduce = matchMedia('(prefers-reduced-motion: reduce)');
  if (!REACTIONS.length || reduce.matches) {
    btn.removeAttribute('aria-describedby');
    document.getElementById('reaction-note')?.remove();
    return;
  }
  const img = box.querySelector('img');
  const host = box.parentElement;
  btn.classList.add('is-live');
  btn.setAttribute('aria-expanded', 'false');
  let last = -1;

  function show() {
    let i;
    do { i = Math.floor(Math.random() * REACTIONS.length); } while (REACTIONS.length > 1 && i === last);
    last = i;
    img.src = REACTIONS[i];
    // Centre over the word, clamped so it never leaves the column.
    const b = btn.getBoundingClientRect(), h = host.getBoundingClientRect();
    const half = box.offsetWidth / 2 || 72;
    const x = Math.min(Math.max(b.left - h.left + b.width / 2, half), h.width - half);
    box.style.left = `${x}px`;
    box.style.top = `${b.bottom - h.top}px`;
    box.hidden = false;
    btn.setAttribute('aria-expanded', 'true');
  }
  function hide() { box.hidden = true; btn.setAttribute('aria-expanded', 'false'); }

  btn.addEventListener('pointerenter', (e) => { if (e.pointerType === 'mouse') show(); });
  btn.addEventListener('pointerleave', (e) => { if (e.pointerType === 'mouse') hide(); });
  btn.addEventListener('focus', () => { if (btn.matches(':focus-visible')) show(); });
  btn.addEventListener('blur', hide);
  btn.addEventListener('click', () => (box.hidden ? show() : hide()));
  addEventListener('keydown', (e) => { if (e.key === 'Escape' && !box.hidden) hide(); });
  addEventListener('scroll', hide, { passive: true });
}
