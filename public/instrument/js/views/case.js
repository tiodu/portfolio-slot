/*
 * Concept: one template, four fillings.
 * A case study is a function of its data. Everything that is not a
 * stated fact renders as a visible [TODO] so gaps are impossible to miss.
 * Elements marked data-reveal enter in a stagger; the element marked
 * data-flip is the numeral that arrives from the reel.
 */
import { studies, awards, TODO } from '../content.js';
import { dur, cssEase } from '../tokens.js';
import { animate } from '../motion.js';
import { caseHref } from '../router.js';
import { renderShow, wireShow } from './show.js';

/* Per-study detail files: content/<slug>.js, one per case, owned by that
   case. Loaded once at start (top-level await), so the template stays
   synchronous. A missing file is fine: that case keeps the skeleton
   template below with its visible [TODO]s. */
const details = Object.fromEntries(await Promise.all(studies.map((s) =>
  import(`../../content/${s.slug}.js`).then((m) => [s.slug, m.default], () => [s.slug, null]))));

const reduced = matchMedia('(prefers-reduced-motion: reduce)');

const todo = (text = '') => `<span class="todo">${TODO}${text ? ` ${text}` : ''}</span>`;
const val = (v) => (v === TODO ? todo() : v);

function placeholder(label, kind = '') {
  return `<figure class="ph ${kind}" data-reveal>
    <div class="ph-box" role="img" aria-label="Image placeholder: ${label}"><span class="mono">Image placeholder</span></div>
    <figcaption class="mono">${label} ${todo()}</figcaption>
  </figure>`;
}

/* Copy may carry inline HTML; any literal [TODO] becomes the badge. */
const rich = (text = '') => String(text).replaceAll(TODO, todo());
const attr = (text = '') => String(text).replaceAll('&', '&amp;').replaceAll('"', '&quot;').replaceAll('<', '&lt;');

const ratio = (w, h) => (w && h ? ` style="--phone-ratio:${(w / h).toFixed(3)}"` : '');

function figure({ src, alt = '', caption, width, height, frame }, cls = '') {
  const size = width && height ? ` width="${width}" height="${height}"` : '';
  return `<figure class="cs-fig ${cls}${frame ? ` is-${frame}` : ''}"${ratio(width, height)} data-reveal>
    <div class="cs-media"><img src="${attr(src)}" alt="${attr(alt)}"${size} loading="lazy" decoding="async"></div>
    ${caption ? `<figcaption>${rich(caption)}</figcaption>` : ''}
  </figure>`;
}

function video({ src, poster, alt = '', caption, size = 'wide', width, height, frame }, cls = `cs-${size}`) {
  const dims = width && height ? ` width="${width}" height="${height}"` : '';
  return `<figure class="cs-fig ${cls}${frame ? ` is-${frame}` : ''}"${ratio(width, height)} data-reveal>
    <div class="cs-media"><video src="${attr(src)}" poster="${attr(poster)}" aria-label="${attr(alt)}"${dims}
      muted loop playsinline preload="none" data-autoplay></video></div>
    ${caption ? `<figcaption>${rich(caption)}</figcaption>` : ''}
  </figure>`;
}

let headingId = 0;
const heading = (text) => {
  const id = `cs-h-${++headingId}`;
  return { id, html: `<h2 id="${id}" class="cs-h mono">${rich(text)}</h2>` };
};

/* Anything with a poster is a clip, the rest are stills. */
const media = (it, cls = '') => (it.poster ? video(it, cls) : figure(it, cls));

const block = {
  text({ heading: h, lead, body = [] }) {
    const hd = h ? heading(h) : null;
    return `<section class="cs-section"${hd ? ` aria-labelledby="${hd.id}"` : ''} data-reveal>
      ${hd ? hd.html : ''}
      ${lead ? `<p class="cs-lead">${rich(lead)}</p>` : ''}
      ${body.map((p) => `<p>${rich(p)}</p>`).join('')}
    </section>`;
  },
  image: (b) => figure(b, `cs-${b.size ?? 'wide'}`),
  pair: ({ items }) => `<div class="cs-pair">${items.map((it) => media(it)).join('')}</div>`,
  video: (b) => video(b),
  gallery({ heading: h, items, cols = 3 }) {
    const hd = h ? heading(h) : null;
    return `<section class="cs-gallery cs-wide" style="--cols:${Number(cols) || 3}"${hd ? ` aria-labelledby="${hd.id}"` : ''} data-reveal>
      ${hd ? hd.html : ''}
      <div class="cs-grid">${items.map((it) => media(it, 'cs-cell').replace(' data-reveal', '')).join('')}</div>
    </section>`;
  },
  list({ heading: h, lead, items }) {
    const hd = heading(h);
    return `<section class="cs-section" aria-labelledby="${hd.id}" data-reveal>
      ${hd.html}
      ${lead ? `<p class="cs-lead">${rich(lead)}</p>` : ''}
      <ol class="decisions">${items.map((it, i) => `<li><span class="mono">${String.fromCharCode(65 + i)}</span>
        <div><h3 class="cs-item">${rich(it.title)}</h3><p>${rich(it.body)}</p></div></li>`).join('')}</ol>
    </section>`;
  },
  stats({ heading: h, items }) {
    const hd = h ? heading(h) : null;
    return `<section class="cs-stats"${hd ? ` aria-labelledby="${hd.id}"` : ''} data-reveal>
      ${hd ? hd.html : ''}
      <dl>${items.map((it) => `<div><dt>${rich(it.label)}</dt><dd>${rich(it.value)}</dd></div>`).join('')}</dl>
    </section>`;
  },
  quote: ({ text, by }) => `<blockquote class="pull" data-reveal><p>${rich(text)}</p>${by ? `<footer class="mono">${rich(by)}</footer>` : ''}</blockquote>`,
  html: ({ html, wide }) => `<div class="cs-raw${wide ? ' cs-wide' : ''}" data-reveal>${html}</div>`,
};

/* A block with an anchor gets an id, and a place in the "On this page"
   list. Those links scroll inside the case page instead of routing. */
const anchorId = (a) => `cs-${a}`;
function renderBlock(b) {
  const html = block[b.type] ? block[b.type](b) : '';
  return b.anchor ? html.replace(/^\s*<\w+/, (tag) => `${tag} id="${anchorId(b.anchor)}"`) : html;
}
function toc(sections, slug) {
  const marks = sections.filter((b) => b.anchor);
  if (marks.length < 3) return '';
  return `<nav class="cs-toc" aria-label="On this page" data-reveal><ol>${marks.map((b) =>
    `<li><a href="${caseHref(slug)}#${anchorId(b.anchor)}" data-jump>${rich(b.toc ?? b.heading)}</a></li>`).join('')}</ol></nav>`;
}
function wireJumps(root) {
  if (root.dataset.jumps) return;
  root.dataset.jumps = '1';
  root.addEventListener('click', (e) => {
    const a = e.target.closest('a[data-jump]');
    if (!a) return;
    const target = root.querySelector(a.hash);
    if (!target) return;
    e.preventDefault();
    target.scrollIntoView({ behavior: reduced.matches ? 'auto' : 'smooth', block: 'start' });
    const h = target.querySelector('h2') ?? target;
    if (!h.hasAttribute('tabindex')) h.setAttribute('tabindex', '-1');
    h.focus({ preventScroll: true });
  });
}

function loadStyles(href) {
  if (!href || document.querySelector(`link[data-case-css="${attr(href)}"]`)) return;
  const link = Object.assign(document.createElement('link'), { rel: 'stylesheet', href });
  link.dataset.caseCss = href;
  document.head.append(link);
}

/* A study with a detail file: its own sections, the shared hero, facts
   and footer. */
function renderDetail(s, d, index) {
  const next = studies[(index + 1) % studies.length];
  const f = { ...s, ...d };
  headingId = 0;
  loadStyles(d.styles);
  /* The caller puts this HTML in the page right after we return, in every
     mode (calm swaps skip enterCase), so wire clips and jumps just after. */
  queueMicrotask(() => {
    const root = document.querySelector(`[data-case="${s.slug}"]`)?.parentElement;
    if (root) wireCase(root);
  });
  const facts = [['Role', f.role], ['Year', f.year], ['Team', f.team], ['Platform', f.platform], ['Scope', f.scope]];
  return `
  <article class="cs cs-detail" data-case="${s.slug}" aria-labelledby="cs-title">
    <header class="cs-hero">
      <p class="cs-kicker mono" data-reveal>Case study ${s.n} of 0${studies.length}</p>
      <span class="cs-numeral" data-flip aria-hidden="true">${s.n}</span>
      <h1 id="cs-title" class="cs-title" tabindex="-1" data-reveal>${rich(f.title)}</h1>
      <p class="cs-summary" data-reveal>${rich(f.summary ?? TODO)}</p>
    </header>
    ${d.links?.length ? `<ul class="cs-links" data-reveal>${d.links.map((l) =>
      `<li><a href="${attr(l.href)}"${/^https?:/.test(l.href) ? ' rel="noopener" target="_blank"' : ''}>${rich(l.label)} ${/^https?:/.test(l.href) ? '<span class="arrow-out" aria-hidden="true"></span>' : '<span aria-hidden="true">→</span>'}</a></li>`).join('')}</ul>` : ''}

    <dl class="facts" data-reveal>
      ${facts.map(([k, v]) => `<div><dt class="mono">${k}</dt><dd>${rich(v ?? TODO)}</dd></div>`).join('')}
    </dl>

    ${d.cover ? media(d.cover, `cs-cover cs-${d.cover.size ?? 'full'}`) : ''}

    ${toc(d.sections ?? [], s.slug)}

    ${(d.sections ?? []).map(renderBlock).join('\n')}

    <footer class="cs-foot">
      <button type="button" class="pull-again" data-action="pull-again">
        <span class="pa-label">Pull again</span>
        <span class="pa-next mono">Lands ${next.n}, ${next.title}</span>
      </button>
      <a class="mono cs-all" href="/#work" data-action="all-work">Or see all work</a>
    </footer>
  </article>`;
}

/* Clips play only while on screen, and never under reduced motion: then
   the poster stays and native controls let the reader start it. */
let io = null;
function wireMedia(root) {
  io?.disconnect();
  const clips = [...root.querySelectorAll('video[data-autoplay]')];
  if (!clips.length) return;
  if (reduced.matches || !('IntersectionObserver' in window)) {
    clips.forEach((v) => { v.controls = true; v.preload = 'metadata'; });
    return;
  }
  io = new IntersectionObserver((entries) => entries.forEach(({ target, isIntersecting }) => {
    if (isIntersecting) target.play().catch(() => { target.controls = true; });
    else target.pause();
  }), { threshold: 0.35 });
  clips.forEach((v) => io.observe(v));
}

export function wireCase(root) {
  const show = root.querySelector('.show');
  if (show) { wireShow(show); return; }
  wireMedia(root);
  wireJumps(root);
}

/* wire: false when the HTML is not going on screen yet; call wireCase() then. */
export function renderCase(index, { wire = true } = {}) {
  const s = studies[index];
  if (details[s.slug]?.layout === 'show') {
    // The caller puts this in the page right after we return: wire it then.
    if (wire) queueMicrotask(() => { const el = document.querySelector('.show'); if (el) wireShow(el); });
    return renderShow(details[s.slug], studies, index);
  }
  if (details[s.slug]) return renderDetail(s, details[s.slug], index);
  const next = studies[(index + 1) % studies.length];
  const awardsBlock = s.awards ? `
    <section class="cs-section cs-awards" aria-labelledby="cs-awards" data-reveal>
      <h2 id="cs-awards" class="cs-h mono">Recognition</h2>
      <ul class="awards">
        ${awards.map((a) => `<li><span class="award-title">${a.title}</span><span class="mono">${a.by}, ${a.year}</span></li>`).join('')}
      </ul>
      <p class="cs-note">Won with Pick'em.</p>
    </section>` : '';

  return `
  <article class="cs" aria-labelledby="cs-title">
    <header class="cs-hero">
      <p class="cs-kicker mono" data-reveal>Case study ${s.n} of 0${studies.length}</p>
      <span class="cs-numeral" data-flip aria-hidden="true">${s.n}</span>
      <h1 id="cs-title" class="cs-title" tabindex="-1" data-reveal>${s.title}</h1>
      <p class="cs-summary" data-reveal>${val(s.summary ?? TODO)}</p>
    </header>

    <dl class="facts" data-reveal>
      <div><dt class="mono">Role</dt><dd>${val(s.role ?? TODO)}</dd></div>
      <div><dt class="mono">Year</dt><dd>${val(s.year ?? TODO)}</dd></div>
      <div><dt class="mono">Team</dt><dd>${val(s.team ?? TODO)}</dd></div>
      <div><dt class="mono">Platform</dt><dd>${val(s.platform)}</dd></div>
      <div><dt class="mono">Scope</dt><dd>${val(s.scope)}</dd></div>
    </dl>

    ${placeholder(s.images[0], 'full')}

    <section class="cs-section" aria-labelledby="cs-problem" data-reveal>
      <h2 id="cs-problem" class="cs-h mono">The problem</h2>
      <p class="cs-lead">${todo('What was broken, for whom, and how you knew.')}</p>
    </section>

    <section class="cs-section" aria-labelledby="cs-did" data-reveal>
      <h2 id="cs-did" class="cs-h mono">What I did</h2>
      ${s.known ? `<p class="cs-lead">${s.known}</p>` : ''}
      <p>${todo('Your role, the team around you, and the work in order.')}</p>
    </section>

    <div class="two-up">
      ${placeholder(s.images[1])}
      ${placeholder(`${s.images[1]}, second view`)}
    </div>

    <section class="cs-section" aria-labelledby="cs-decisions" data-reveal>
      <h2 id="cs-decisions" class="cs-h mono">Key decisions</h2>
      <ol class="decisions">
        <li><span class="mono">A</span><p>${todo('Decision, the option you rejected, and why.')}</p></li>
        <li><span class="mono">B</span><p>${todo('Decision, the option you rejected, and why.')}</p></li>
        <li><span class="mono">C</span><p>${todo('Decision, the option you rejected, and why.')}</p></li>
      </ol>
    </section>

    <div class="annotated" data-reveal>
      ${placeholder(s.images[2], 'tall')}
      <ol class="notes">
        <li><span class="mono">1</span>${todo('Annotation')}</li>
        <li><span class="mono">2</span>${todo('Annotation')}</li>
        <li><span class="mono">3</span>${todo('Annotation')}</li>
      </ol>
    </div>

    <blockquote class="pull" data-reveal>
      <p>${todo('Pull quote, from a stakeholder or your own notes.')}</p>
      <footer class="mono">${todo('Name, role')}</footer>
    </blockquote>

    <section class="cs-section" aria-labelledby="cs-outcome" data-reveal>
      <h2 id="cs-outcome" class="cs-h mono">Outcome</h2>
      <p class="cs-lead">${todo('What shipped and what changed. Real numbers only.')}</p>
    </section>

    ${awardsBlock}

    <footer class="cs-foot">
      <button type="button" class="pull-again" data-action="pull-again">
        <span class="pa-label">Pull again</span>
        <span class="pa-next mono">Lands ${next.n}, ${next.title}</span>
      </button>
      <a class="mono cs-all" href="/#work" data-action="all-work">Or see all work</a>
    </footer>
  </article>`;
}

/* Entrance. fromRect is where the reel numeral was on screen. */
export async function enterCase(root, { fromRect, mode, signal }) {
  const numeral = root.querySelector('[data-flip]');
  const items = [...root.querySelectorAll('.cs-hero [data-reveal], .cs > [data-reveal]')].slice(0, 6);
  if (mode === 'calm') return true;
  const jobs = [];
  let base = 0;
  if (mode === 'machine' && fromRect && numeral) {
    const to = numeral.getBoundingClientRect();
    const s = fromRect.height / to.height;
    const dx = fromRect.left + fromRect.width / 2 - (to.left + to.width / 2);
    const dy = fromRect.top + fromRect.height / 2 - (to.top + to.height / 2);
    jobs.push(animate(numeral, [
      { transform: `translate(${dx}px, ${dy}px) scale(${s})` },
      { transform: 'none' },
    ], { duration: dur.flip, easing: cssEase('flip') }, signal));
    base = dur.flip * 0.45;
  } else if (numeral) {
    jobs.push(animate(numeral, [{ opacity: 0, transform: 'translateY(24px)' }, { opacity: 1, transform: 'none' }],
      { duration: dur.shortEntrance, easing: cssEase('settle'), fill: 'backwards' }, signal));
    base = 60;
  }
  items.forEach((el, i) => jobs.push(animate(el,
    [{ opacity: 0, transform: 'translateY(16px)' }, { opacity: 1, transform: 'none' }],
    { duration: dur.reveal, delay: base + i * dur.stagger, easing: cssEase('settle'), fill: 'backwards' }, signal)));
  await Promise.all(jobs);
  return !signal?.aborted;
}

/* Exit. If the hero is on screen the numeral flies back into the reel. */
export async function leaveCase(root, { toRect, signal }) {
  const numeral = root.querySelector('[data-flip]');
  const r = numeral?.getBoundingClientRect();
  const heroVisible = r && r.bottom > 0 && r.top < innerHeight;
  const rest = [...root.querySelectorAll('.cs > *')].filter((el) => !el.contains(numeral));
  const heroBits = [...root.querySelectorAll('.cs-hero > *')].filter((el) => el !== numeral);
  const fadeOut = [{ opacity: 1 }, { opacity: 0 }];
  const opts = { duration: dur.pageOut, easing: cssEase('exit'), fill: 'forwards' };
  if (toRect && heroVisible) {
    const s = toRect.height / r.height;
    const dx = toRect.left + toRect.width / 2 - (r.left + r.width / 2);
    const dy = toRect.top + toRect.height / 2 - (r.top + r.height / 2);
    await Promise.all([
      ...[...rest, ...heroBits].map((el) => animate(el, fadeOut, opts, signal)),
      animate(numeral, [{ transform: 'none' }, { transform: `translate(${dx}px, ${dy}px) scale(${s})` }],
        { duration: dur.flip * 0.75, easing: cssEase('push'), fill: 'forwards' }, signal),
    ]);
  } else {
    await animate(root, [{ opacity: 1, transform: 'none' }, { opacity: 0, transform: 'scale(0.985)' }], opts, signal);
  }
  return !signal?.aborted;
}
