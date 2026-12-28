/*
 * Concept: the History API.
 * The URL is the source of truth for "which page". A case study opened by
 * the machine gets the same address as its plain page, /work/<slug>, so a
 * copied link, a reload and a shared preview all show that case study.
 * history.pushState changes the address without loading anything and without
 * an event, so only changes the app did not make itself (back, forward, an
 * in-page anchor) arrive as popstate and reach onRoute.
 */

export const homeHref = '/';
export const caseHref = (slug) => `/work/${slug}`;

/* Case studies whose address changed. next.config.ts forwards the pages, but a
   server never sees what follows a #, so old # links are handled here. */
const renamed = { 'belloa-design-system': 'igaming-design-system' };

/* Where an address leads: a case study, home (perhaps at an #anchor), or
   null for a page this app does not draw. */
export function parse({ pathname, hash } = location) {
  // #/work/<slug> was the address until 28 Dec 2026. Saved links keep working.
  const slug = (pathname.match(/^\/work\/([\w-]+)$/) ?? (pathname === '/' && hash.match(/^#\/work\/([\w-]+)$/)) ?? null)?.[1];
  if (slug) return { name: 'case', slug: renamed[slug] ?? slug };
  if (pathname !== '/') return null;
  return { name: 'home', anchor: /^#[^/]/.test(hash) ? hash.slice(1) : null };
}

/* A link within this page, as an href. Every page has a <base>, so a bare
   "#x" would point into /instrument/. */
export const inPage = (hash) => location.pathname + location.search + hash;

export function createRouter(onRoute) {
  const current = () => {
    const route = parse() ?? { name: 'home', anchor: null };
    // An old hash link: show the real address.
    if (route.name === 'case' && location.pathname === '/') history.replaceState(history.state, '', caseHref(route.slug));
    return route;
  };
  const changed = () => dispatchEvent(new Event('addresschange'));   // js/analytics.js counts these
  const push = (href) => {
    const to = new URL(href, location.origin);
    if (to.pathname + to.hash === location.pathname + location.hash) return;
    // The app places the scroll itself. Left on, Back would first jump the
    // page that is still leaving. Handed back to the browser on the way out.
    history.scrollRestoration = 'manual';
    history.pushState(null, '', to);
    changed();
  };
  addEventListener('popstate', () => { const route = current(); changed(); onRoute(route); });
  addEventListener('pagehide', () => { history.scrollRestoration = 'auto'; });
  return {
    current,
    push,                                        // the app is already animating the change
    go(href) { push(href); onRoute(current()); },   // a link was followed: change the page too
  };
}
