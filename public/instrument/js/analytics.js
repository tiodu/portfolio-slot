/*
 * Page views for Vercel Web Analytics. No cookies, no custom events.
 * The build adds this file to every page listed in scripts/site/ (see head()
 * in build.mjs). The Next.js pages use the @vercel/analytics package instead.
 *
 * Concept: a virtual page view. A case study opened by the machine only
 * changes the hash, which Vercel's script ignores, so this file sends the
 * views itself. They are filed under work/<slug>.html, the address of the
 * plain page, so each case study has one number however it was opened.
 *
 * Three more are actions filed as pages, because custom events need a paid plan:
 *   /copied/<slug>      "Copy for your AI" was pressed
 *   /downloaded/<slug>  the .md was downloaded
 *   /from-ai/<page>     someone followed a link inside a .md (they end in ?from=ai)
 * They add to the total view count. What happens in the assistant stays private.
 */
function currentPath() {
  const page = location.pathname;
  const slug = page.endsWith('/home.html') && location.hash.match(/^#\/work\/([\w-]+)$/)?.[1];
  return slug ? new URL(`work/${slug}.html`, location.origin + page).pathname : page;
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
  addEventListener('hashchange', view);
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
    action(`/from-ai/${here.pathname.match(/([\w-]+)\.html$/)?.[1] ?? 'home'}`);
    // Drop the tag, so a link shared from here is not counted as an assistant's.
    here.searchParams.delete('from');
    history.replaceState(history.state, '', here);
  }

  const script = document.createElement('script');
  script.src = '/_vercel/insights/script.js';
  script.dataset.disableAutoTrack = '1';   // view() above does the counting
  document.head.append(script);
}
