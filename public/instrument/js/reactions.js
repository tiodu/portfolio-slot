/*
 * The struck-through "gambling" in the home intro.
 *
 * Concept: progressive enhancement and lazy third-party loading. The markup
 * is plain struck text. This module upgrades it to a control only when
 * there is something to show, and the clip is requested on the first hover,
 * focus or tap, never on page load, so the page itself makes no third-party
 * request. Clips are hotlinked from Giphy by Eduardo's choice for this one
 * interaction. Reduced motion: no clip at all, because an animated clip is
 * exactly what that setting asks us to skip.
 *
 * To change the set, edit GIPHY_IDS (the id is the last part of a giphy.com/gifs/... URL).
 */
const GIPHY_IDS = [
  'rfqZyGGilNv20',       // Mr Krabs showers in money
  'LdOyjZ7io5Msw',       // Mr Krabs, make it rain
  'xEp3raFQkgpgY',       // Mr Krabs, bills
  'yYrYPXatpCMiA',       // Mr Krabs swipes a dollar bill
  'be8N0Mv6S1Il4fZ9ym',  // Casino Royale, Daniel Craig
  'x6w1EwPNDcss5NH49c',  // Casino Royale, crane jump
  '3oKIPbnhOJJVSGAbKM',  // money signs
];
export const REACTIONS = GIPHY_IDS.map((id) => `https://media.giphy.com/media/${id}/200w.gif`);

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
  img.referrerPolicy = 'no-referrer';
  img.addEventListener('error', () => { box.hidden = true; });
  const host = box.parentElement;
  btn.classList.add('is-live');
  btn.setAttribute('aria-expanded', 'false');
  let last = -1;
  let pinned = false;          // a click keeps the clip up when the pointer leaves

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
  function hide() { pinned = false; box.hidden = true; btn.setAttribute('aria-expanded', 'false'); }

  btn.addEventListener('pointerenter', (e) => { if (e.pointerType === 'mouse' && !pinned) show(); });
  btn.addEventListener('pointerleave', (e) => { if (e.pointerType === 'mouse' && !pinned) hide(); });
  btn.addEventListener('focus', () => { if (btn.matches(':focus-visible')) show(); });
  btn.addEventListener('blur', hide);
  /* Hover or focus has already shown the clip, so the first click pins that
     same one instead of closing it. A second click lets it go. */
  btn.addEventListener('click', () => {
    if (pinned) { hide(); return; }
    if (box.hidden) show();
    pinned = true;
  });
  // Safari does not focus a clicked button, so blur alone would leave it up.
  addEventListener('pointerdown', (e) => { if (pinned && !btn.contains(e.target)) hide(); });
  addEventListener('keydown', (e) => { if (e.key === 'Escape' && !box.hidden) hide(); });
  addEventListener('scroll', hide, { passive: true });
}
