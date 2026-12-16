/*
 * Concept: one renderer for every picture on the site.
 * An item is { src, clip, alt, caption } (a cover uses poster instead of src).
 * It becomes an image, a clip with its poster, or a labelled placeholder when
 * there is nothing yet. Space is reserved with aspect-ratio, so loading never
 * shifts the page. Sizes and encoding rules live in media/README.md.
 */
import { TODO } from '../content.js';

const todo = (text = '') => `<span class="todo">${TODO}${text ? ` ${text}` : ''}</span>`;
const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;');

/* opts.kind: extra class (full, tall, thumb). opts.reveal: stagger in with
   siblings. opts.decorative: no caption, alt="", hidden from assistive tech
   (a thumbnail next to a link that already says what it is). */
export function media(item, { kind = '', reveal = true, decorative = false } = {}) {
  const poster = item.src ?? item.poster ?? null;
  const caption = item.caption ?? '';
  const attr = reveal ? ' data-reveal' : '';
  if (!poster && !item.clip) {
    if (decorative) return `<span class="ph-box ${kind}" aria-hidden="true"></span>`;
    return `<figure class="ph ${kind}"${attr}>
    <div class="ph-box" role="img" aria-label="Image placeholder: ${esc(caption)}"><span class="mono">Image placeholder</span></div>
    <figcaption class="mono">${caption} ${todo()}</figcaption>
  </figure>`;
  }
  const alt = decorative ? '' : esc(item.alt ?? '');
  const visual = item.clip
    ? `<video class="media-el" src="${esc(item.clip)}" ${poster ? `poster="${esc(poster)}"` : ''} muted loop playsinline preload="none" data-clip${decorative ? ' aria-hidden="true" tabindex="-1"' : ` aria-label="${alt}"`}></video>`
    : `<img class="media-el" src="${esc(poster)}" alt="${alt}" loading="lazy" decoding="async">`;
  if (decorative) return `<span class="media-box ${kind}">${visual}</span>`;
  const gap = item.alt ? '' : ` ${todo('alt text')}`;
  return `<figure class="ph ${kind}"${attr}>
    <div class="media-box">${visual}</div>
    <figcaption class="mono">${caption}${gap}</figcaption>
  </figure>`;
}

/* Clips play only while on screen, and never under reduced motion (the
   poster stays). Returns a cleanup function. */
export function wireClips(root) {
  const clips = [...root.querySelectorAll('video[data-clip]')];
  if (!clips.length || matchMedia('(prefers-reduced-motion: reduce)').matches || !('IntersectionObserver' in window)) return () => {};
  const io = new IntersectionObserver((entries) => {
    for (const e of entries) {
      if (e.isIntersecting) e.target.play().catch(() => {});
      else e.target.pause();
    }
  }, { threshold: 0.25 });
  clips.forEach((v) => io.observe(v));
  return () => { io.disconnect(); clips.forEach((v) => v.pause()); };
}
