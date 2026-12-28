/*
 * /work/<slug>: the plain page for one case study, written by
 * scripts/site/build.mjs. The copy is already in the HTML, so this only
 * adds what the case view adds on the home page: clips that play on
 * screen, "On this page" jumps, the theme, and the roll to the next page.
 *
 * Concept: progressive enhancement. The page reads fine without this file.
 */
import { wireCase } from './views/case.js';
import { initThemeToggle } from './icon-bar.js';
import { studies, bySlug } from './content.js';
import { createReelFlip } from './reel-flip.js';
import { setRoom } from './room.js';

const root = document.querySelector('.view-case');
const wire = () => {
  root.querySelectorAll('video[controls]').forEach((v) => { v.controls = false; });
  wireCase(root);
};
wire();
initThemeToggle();

let shown = document.documentElement.dataset.path;   // set in the head, before anyone can press Back

/* Back and forward: load whichever page the address now names. Without a roll
   too: a case study the home page opened, once reloaded, is this page, and
   Back then only changes the address. Checked once now as well, for a Back
   pressed while this file was still loading. */
const follow = () => { if (location.pathname !== shown) location.reload(); };
addEventListener('popstate', follow);
follow();

/* Scrolling on past the foot, or the link there, rolls to the next page.
   The next page is fetched and shown here, under its own address. */
if (!matchMedia('(prefers-reduced-motion: reduce)').matches) {
  const nextLink = () => root.querySelector('a.pull-again');
  let doc = null;            // the page waiting on the next face
  let href = '';
  const reelFlip = createReelFlip({
    page: root,
    canPull: () => Boolean(nextLink()),
    next: () => nextLink().href,
    label() {
      const slug = (url) => url.match(/\/work\/([\w-]+)/)[1];
      const { n, title } = studies[bySlug(slug(nextLink().href))];
      return { from: studies[bySlug(slug(shown))].n, n, title };
    },
    async fill(face) {
      href = nextLink().href;
      const res = await fetch(href);
      if (!res.ok) return false;
      doc = new DOMParser().parseFromString(await res.text(), 'text/html');
      const view = doc.querySelector('.view-case');
      if (!view) return false;
      face.dataset.room = view.dataset.room;
      face.append(...view.childNodes);
      return true;
    },
    onFlip: () => new AbortController().signal,   // nothing else on this page can interrupt it
    onLand() {
      history.pushState(null, '', href);
      shown = location.pathname;
      document.title = doc.title;
      setRoom(doc.documentElement.dataset.room, root);
      for (const [sel, name] of [['link[rel="canonical"]', 'href'], ['link[type="text/markdown"]', 'href'], ['meta[name="description"]', 'content'], ['.skip-link', 'href']]) {
        const now = document.querySelector(sel), then = doc.querySelector(sel);
        if (now && then) now.setAttribute(name, then.getAttribute(name));
      }
      dispatchEvent(new Event('caseflip'));
      wire();
      root.querySelector('#cs-title')?.focus({ preventScroll: true });
    },
  });
  reelFlip.watch();

  root.addEventListener('click', async (e) => {
    const a = e.target.closest('a.pull-again');
    if (!a || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    e.preventDefault();
    if (!(await reelFlip.flip()) && !reelFlip.turning) location.href = a.href;   // no next face: an ordinary link
  });
}
