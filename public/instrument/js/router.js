/*
 * Concept: hash routing.
 * The URL is the source of truth for "which page", so every case study
 * has a link you can share and load directly. Routes live after "#/";
 * plain anchors like "#work" stay ordinary in-page links.
 * push(..) is "silent": the app already animated the change itself, so
 * the hashchange it causes is swallowed. Only changes the app did not
 * make (back button, typed URL, a link) reach onRoute.
 */

const CASE = '#/work/';

export function parse(hash = location.hash) {
  if (hash.startsWith(CASE)) return { name: 'case', slug: decodeURIComponent(hash.slice(CASE.length)) };
  const anchor = hash.startsWith('#') && !hash.startsWith('#/') && hash.length > 1 ? hash.slice(1) : null;
  return { name: 'home', anchor };
}

export const caseHref = (slug) => CASE + slug;
export const homeHref = '#/';

/* A link within this page, as an href. The home page has a <base>, so a bare
   "#work" would point into /instrument/. At build time there is no address
   yet, and the hash alone is right. */
export const inPage = (hash) => (globalThis.location ? location.pathname + location.search : '') + hash;

export function createRouter(onRoute) {
  let expected = null;
  addEventListener('hashchange', () => {
    // Kept, not cleared: two quick pushes send two events, both for the last one.
    if (location.hash === expected) {
      // Home needs no hash: leave the bare address in the bar.
      if (expected === homeHref) { history.replaceState(history.state, '', location.pathname + location.search); expected = ''; }
      return;
    }
    expected = null;
    onRoute(parse());
  });
  addEventListener('pagehide', () => { history.scrollRestoration = 'auto'; });
  return {
    current: () => parse(),
    push(hash) {
      if (location.hash === hash) return;
      expected = hash;
      // The app places the scroll itself. Left on, Back would first jump the
      // page that is still leaving. Handed back to the browser on the way out.
      history.scrollRestoration = 'manual';
      location.hash = hash;
    },
  };
}
