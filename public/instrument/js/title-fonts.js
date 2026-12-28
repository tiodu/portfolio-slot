/*
 * Title font trial: a small bar that steps through the faces in
 * css/title-fonts.css. Never on the live site, only previews and localhost.
 * ?title=<id> opens a page in that face, &all sets all its text in it, not
 * only the titles. The choice is kept between pages.
 *
 * A blocking script in <head>, so a page never shows the old face first.
 * To end the trial: move the winner's tokens into css/home.css, then delete
 * this file, css/title-fonts.css, their two tags in each page and the fonts
 * that lost.
 */
(function () {
  if (/(^|\.)eduardodesouza\.me$|^portfolio-slot\.vercel\.app$/.test(location.hostname)) return;
  const KEY = 'site.titleFont';
  const ALL = 'site.titleFont.all';
  const FOCUS = 'site.titleFont.focus';
  const faces = [
    ['', 'Helvetica (now)'],
    ['geist-pixel', 'Geist Pixel', 'geist-pixel-latin-400-normal'],
    ['libre-caslon-condensed', 'Libre Caslon Condensed', 'libre-caslon-condensed-latin-500-normal', 'libre-caslon-condensed-latin-400-normal'],
    ['big-shoulders', 'Big Shoulders', 'big-shoulders-latin-700-normal', 'big-shoulders-latin-400-normal'],
    ['special-gothic-expanded-one', 'Special Gothic Expanded', 'special-gothic-expanded-one-latin-400-normal'],
    ['bricolage-grotesque', 'Bricolage Grotesque', 'bricolage-grotesque-latin-600-normal', 'bricolage-grotesque-latin-400-normal'],
  ];
  const root = document.documentElement;
  const find = (id) => faces.findIndex((f) => f[0] === id);
  const params = new URLSearchParams(location.search);
  let saved = null;
  let all = params.has('all');
  try { saved = localStorage.getItem(KEY); all ||= !params.has('title') && localStorage.getItem(ALL) === '1'; } catch { /* private mode */ }
  let at = Math.max(0, find(params.get('title') ?? saved ?? ''));

  function apply() {
    const [id] = faces[at];
    if (id) root.dataset.title = id; else delete root.dataset.title;
    root.toggleAttribute('data-title-all', all);
    try { localStorage.setItem(KEY, id); localStorage.setItem(ALL, all ? '1' : ''); } catch { /* private mode */ }
  }
  apply();
  faces[at].slice(2, all ? 4 : 3).forEach((file) => document.head.append(Object.assign(document.createElement('link'), {
    rel: 'preload', as: 'font', type: 'font/woff2', crossOrigin: '', href: `fonts/${file}.woff2`,
  })));

  addEventListener('DOMContentLoaded', () => {
    const bar = document.createElement('div');
    bar.className = 'title-trial';
    bar.setAttribute('role', 'group');
    bar.setAttribute('aria-label', 'Title font');
    bar.innerHTML = '<button type="button" aria-label="Previous title font">←</button><output></output><button type="button" aria-label="Next title font">→</button><button type="button" class="title-all">All text</button>';
    const [prev, next, whole] = bar.querySelectorAll('button');
    const out = bar.querySelector('output');
    const say = () => {
      out.innerHTML = `${faces[at][1]} <small>${at + 1}/${faces.length}</small>`;
      whole.setAttribute('aria-pressed', String(all));
    };
    /* The 3D reels are painted once, so on the home page a change to all text
       needs a reload. Focus comes back to the button that was pressed. */
    const change = (button, fn) => button.addEventListener('click', () => {
      const wasAll = all;
      fn();
      apply();
      say();
      // The address must not bring the old face back on a reload.
      const url = new URL(location.href);
      ['title', 'all'].forEach((k) => url.searchParams.delete(k));
      if (url.href !== location.href) history.replaceState(history.state, '', url);
      if ((all || wasAll) && document.getElementById('machine-slot')) {
        try { sessionStorage.setItem(FOCUS, [...bar.children].indexOf(button)); } catch { /* private mode */ }
        location.reload();
      }
    });
    change(prev, () => { at = (at + faces.length - 1) % faces.length; });
    change(next, () => { at = (at + 1) % faces.length; });
    change(whole, () => { all = !all; });
    say();
    document.body.append(bar);
    try {
      const was = sessionStorage.getItem(FOCUS);
      sessionStorage.removeItem(FOCUS);
      if (was) bar.children[was]?.focus({ preventScroll: true });
    } catch { /* private mode */ }
  });
})();
