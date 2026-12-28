/*
 * Page views for Vercel Web Analytics. No cookies, no custom events.
 * The build adds this file to every page listed in scripts/site/ (see head()
 * in build.mjs). The Next.js pages use the @vercel/analytics package instead.
 *
 * Concept: a virtual page view. A case study opened by the machine
 * changes the address without loading a page, so this file sends the views
 * itself. Its address is that of the plain page, /work/<slug>, so each case
 * study has one number however it was opened.
 *
 * Three more are actions filed as pages, because custom events need a paid plan:
 *   /copied/<slug>      "Copy for your AI" was pressed
 *   /downloaded/<slug>  the .md was downloaded
 *   /from-ai/<page>     someone followed a link inside a .md (they end in ?from=ai)
 * They add to the total view count. What happens in the assistant stays private.
 */
function currentPath() {
  const page = location.pathname;
  // An old #/work/<slug> link, before js/router.js has put the real address in the bar.
  const slug = page === '/' && location.hash.match(/^#\/work\/([\w-]+)$/)?.[1];
  return slug ? `/work/${slug}` : page;
}

// Vercel serves the script, so there is nothing to load on a local server.
if (!['localhost', '127.0.0.1', '[::1]'].includes(location.hostname)) {
  // Calls wait in this queue until the script has loaded.
  window.va ??= (...args) => { (window.vaq ??= []).push(args); };

  let last = null;
  const view = () => {
    const path = currentPath();
    if (path === last) return;   // in-page anchors and resource lists are not new pages
    last = path;
    window.va('pageview', { path });
  };

  window.va('beforeSend', (event) => ({ ...event, url: event.url.split('#')[0] }));
  view();
  addEventListener('addresschange', view);   // home.html opened or left a case study (js/router.js)
  addEventListener('caseflip', view);   // a plain case page rolled to the next one (js/case-page.js)

  // One count per action and page load, however often it is pressed.
  const counted = new Set();
  const action = (path) => {
    if (counted.has(path)) return;
    counted.add(path);
    window.va('pageview', { path });
  };
  addEventListener('handoff', ({ detail }) => action(`/${detail.how}/${detail.slug}`));

  const here = new URL(location.href);
  if (here.searchParams.get('from') === 'ai') {
    action(`/from-ai/${here.pathname.match(/([\w-]+)$/)?.[1] ?? 'home'}`);
    // Drop the tag, so a link shared from here is not counted as an assistant's.
    here.searchParams.delete('from');
    history.replaceState(history.state, '', here);
  }

  const script = document.createElement('script');
  script.src = '/_vercel/insights/script.js';
  script.dataset.disableAutoTrack = '1';   // view() above does the counting
  document.head.append(script);
}
