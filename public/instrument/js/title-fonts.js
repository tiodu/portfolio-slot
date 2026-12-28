/*
 * Title font trial: a small bar that steps through the faces in
 * css/title-fonts.css. Never on the live site, only previews and localhost.
 * ?title=<id> opens a page in that face; the choice is kept between pages.
 *
 * A blocking script in <head>, so a page never shows the old face first.
 * To end the trial: move the winner's tokens into css/home.css, then delete
 * this file, css/title-fonts.css, their two tags in each page and the fonts
 * that lost.
 */
(function () {
  if (/(^|\.)eduardodesouza\.me$|^portfolio-slot\.vercel\.app$/.test(location.hostname)) return;
  const KEY = 'site.titleFont';
  const faces = [
    ['', 'Helvetica (now)'],
    ['geist-pixel', 'Geist Pixel', 'geist-pixel-latin-400-normal'],
    ['libre-caslon-condensed', 'Libre Caslon Condensed', 'libre-caslon-condensed-latin-500-normal'],
    ['big-shoulders', 'Big Shoulders', 'big-shoulders-latin-700-normal'],
    ['special-gothic-expanded-one', 'Special Gothic Expanded', 'special-gothic-expanded-one-latin-400-normal'],
    ['bricolage-grotesque', 'Bricolage Grotesque', 'bricolage-grotesque-latin-600-normal'],
  ];
  const root = document.documentElement;
  const find = (id) => faces.findIndex((f) => f[0] === id);
  const params = new URLSearchParams(location.search);
  let saved = null;
  try { saved = localStorage.getItem(KEY); } catch { /* private mode */ }
  let at = Math.max(0, find(params.get('title') ?? saved ?? ''));

  function apply() {
    const [id] = faces[at];
    if (id) root.dataset.title = id; else delete root.dataset.title;
    try { localStorage.setItem(KEY, id); } catch { /* private mode */ }
  }
  apply();
  if (at) document.head.append(Object.assign(document.createElement('link'), {
    rel: 'preload', as: 'font', type: 'font/woff2', crossOrigin: '', href: `fonts/${faces[at][2]}.woff2`,
  }));

  addEventListener('DOMContentLoaded', () => {
    const bar = document.createElement('div');
    bar.className = 'title-trial';
    bar.setAttribute('role', 'group');
    bar.setAttribute('aria-label', 'Title font');
    bar.innerHTML = '<button type="button" aria-label="Previous title font">←</button><output></output><button type="button" aria-label="Next title font">→</button>';
    const [prev, next] = bar.querySelectorAll('button');
    const out = bar.querySelector('output');
    const say = () => { out.innerHTML = `${faces[at][1]} <small>${at + 1}/${faces.length}</small>`; };
    const step = (by) => {
      at = (at + by + faces.length) % faces.length;
      apply();
      say();
      // The address must not bring the old face back on a reload.
      const url = new URL(location.href);
      if (url.searchParams.has('title')) { url.searchParams.delete('title'); history.replaceState(history.state, '', url); }
    };
    prev.addEventListener('click', () => step(-1));
    next.addEventListener('click', () => step(1));
    say();
    document.body.append(bar);
  });
})();
