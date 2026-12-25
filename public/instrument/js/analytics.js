/*
 * Page views for Vercel Web Analytics. No cookies, no custom events.
 * The build adds this file to every page listed in scripts/site/ (see head()
 * in build.mjs). The Next.js pages use the @vercel/analytics package instead.
 *
 * Concept: a virtual page view. A case study opened by the machine only
 * changes the hash, which Vercel's script ignores, so this file sends the
 * views itself. They are filed under work/<slug>.html, the address of the
 * plain page, so each case study has one number however it was opened.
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

  const script = document.createElement('script');
  script.src = '/_vercel/insights/script.js';
  script.dataset.disableAutoTrack = '1';   // view() above does the counting
  document.head.append(script);
}
