/*
 * The icon bar: marks the page you are on, and runs the light/dark switch.
 *
 * Concept: a theme is a token swap. Dark mode is one attribute on <html>
 * (data-theme="dark") that re-points a handful of colour tokens in
 * css/pages.css. Nothing else in the CSS knows dark mode exists: every
 * rule already reads --paper, --ink and --rule, so it all follows.
 */
const KEY = 'site.theme';
const root = document.documentElement;
const listeners = new Set();

export function markCurrentPage() {
  const page = document.body.dataset.page;
  document.querySelectorAll('.icon-bar [data-page]').forEach((a) => {
    if (a.dataset.page === page) a.setAttribute('aria-current', 'page');
  });
}

/** Going home by a click on the name: tell js/name-reel.js to roll it there.
    The page changes at once, so the roll never holds up the link. */
export function initHomeLink() {
  document.querySelector('.home-link')?.addEventListener('click', (e) => {
    if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;   // a new tab or window: this page stays
    try { sessionStorage.setItem('site.nameReel.fromName', '1'); } catch { /* private mode: a plain link */ }
  });
}

/** Call fn(theme) after every switch (the 3D machine re-reads its colours). */
export function onThemeChange(fn) { listeners.add(fn); }

/** Run fn as if the page were in `theme`, and put the page back before it
    paints. For reading the other mode's tokens. data-reading holds CSS
    transitions still, or every colour would start to fade. */
export function underTheme(theme, fn) {
  const was = root.dataset.theme;
  root.dataset.reading = '';
  root.dataset.theme = theme;
  try { return fn(); } finally {
    if (was === undefined) delete root.dataset.theme; else root.dataset.theme = was;
    void getComputedStyle(document.body).color;   // settle the styles before transitions are back on
    delete root.dataset.reading;
  }
}

function syncMeta() {
  const meta = document.querySelector('meta[name="theme-color"]');
  if (meta) meta.content = getComputedStyle(root).getPropertyValue('--paper').trim();
}

function apply(theme) {
  root.dataset.theme = theme;
  document.querySelectorAll('[data-theme-toggle]').forEach((b) => {
    b.setAttribute('aria-pressed', String(theme === 'dark'));
    b.dataset.tip = theme === 'dark' ? 'Light mode' : 'Dark mode';
  });
  syncMeta();
  listeners.forEach((fn) => fn(theme));
}

export function initThemeToggle() {
  apply(root.dataset.theme === 'dark' ? 'dark' : 'light');
  document.querySelectorAll('[data-theme-toggle]').forEach((b) => b.addEventListener('click', () => {
    const next = root.dataset.theme === 'dark' ? 'light' : 'dark';
    try { localStorage.setItem(KEY, next); } catch { /* private mode */ }
    // Crossfade the whole page where the browser can; instant elsewhere
    // and under reduced motion.
    const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (document.startViewTransition && !calm) document.startViewTransition(() => apply(next));
    else apply(next);
  }));
  // Follow the system while the reader has not chosen.
  matchMedia('(prefers-color-scheme: dark)').addEventListener('change', (e) => {
    let saved = null;
    try { saved = localStorage.getItem(KEY); } catch { /* private mode */ }
    if (!saved) apply(e.matches ? 'dark' : 'light');
  });
}
