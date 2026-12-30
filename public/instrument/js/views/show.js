/*
 * The show-first case page: number, business line, key facts, then one
 * carousel of real screens. For any study whose content/<slug>.js says
 * layout: 'show'. Its .md twin is written by scripts/site/markdown.mjs.
 *
 * Concept: the browser is the carousel. It is a row that scrolls
 * sideways, with CSS scroll snapping: swipe, trackpad and touch come for
 * free. JavaScript only adds the arrows, the progress line and playback.
 */
import { pixelSign, pixelSvg } from '../pixel-digits.js';
import { caseHref } from '../router.js';

import { renderMetrics } from './metrics.js';
import { renderBrand, wireBrand } from './brand-colour.js';
import { renderOperator, wireOperator } from './operator.js';

const TODO = '[TODO]';
const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
const rich = (s) => esc(s).replaceAll(TODO, `<span class="todo">${TODO}</span>`);
/* A gap waits in the content file: visitors only see what is finished. */
const ready = (...text) => !text.some((t) => t.includes(TODO));
const size = ({ width, height }) => `width="${width}" height="${height}"`;

const svg = (d, px = 20) => `<svg viewBox="0 0 20 20" width="${px}" height="${px}" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round">${d}</svg>`;
const icon = {
  goal: '<circle cx="8" cy="6.5" r="3"/><path d="M2.5 16.5c0-3 2.3-5 5.5-5 1.2 0 2.3.3 3.2.8M15 11.5v5M12.5 14h5"/>',
  live: '<circle cx="10" cy="10" r="1.75"/><path d="M6.5 13.5a5 5 0 0 1 0-7M13.5 6.5a5 5 0 0 1 0 7M4 16A8.5 8.5 0 0 1 4 4M16 4a8.5 8.5 0 0 1 0 12"/>',
  role: '<path d="m3.5 16.5.8-3.7L13.5 3.6a1.6 1.6 0 0 1 2.3 0l.6.6a1.6 1.6 0 0 1 0 2.3l-9.2 9.2zM11.75 5.35l2.9 2.9"/>',
  brand: '<path d="M10 3 2.75 6.75 10 10.5l7.25-3.75zM2.75 10.25 10 14l7.25-3.75M2.75 13.5 10 17.25l7.25-3.75"/>',
  result: '<path d="M3 16.5h14M5.5 13.5v-3M10 13.5V7M14.5 13.5v-10"/>',
};

const shot = {
  // `phone` is the same screen composed for a narrow window: the browser loads only one.
  image: (it) => {
    const img = `<img src="${esc(it.src)}" alt="${esc(it.alt)}" ${size(it)} loading="lazy" decoding="async">`;
    return it.phone ? `<picture><source media="(max-width: 600px)" srcset="${esc(it.phone.src)}" ${size(it.phone)}>${img}</picture>` : img;
  },
  video: (it) => `<video src="${esc(it.src)}" poster="${esc(it.poster)}" aria-label="${esc(it.alt)}" ${size(it)} muted loop playsinline preload="none"></video>`,
};

const ratio = ({ width, height }) => (width / height).toFixed(4);

const slide = (it) => `
        <figure class="shot" style="--r:${ratio(it)}${it.phone ? `;--r-phone:${ratio(it.phone)}` : ''}">
          <div class="shot-media">${shot[it.kind](it)}</div>
          <figcaption>${rich(it.caption)}</figcaption>
        </figure>`;

/* `stack` puts a wide shot under the one before it on a phone, so two
   landscape screens fill the height of one portrait screen. */
const slides = (shots) => shots.map((it, i) => {
  if (it.stack && i) return '';
  return shots[i + 1]?.stack ? `<div class="shot-stack">${slide(it)}${slide(shots[i + 1])}</div>` : slide(it);
}).join('');

/* The way out to the real thing: a key from the machine, under the summary. */
const demoButton = (l) => `<p class="demo" data-reveal><a class="demo-key" href="${esc(l.href)}" rel="noopener" target="_blank">
        <span class="demo-sign" aria-hidden="true">${pixelSign(l.sign ?? 'play')}</span>
        <span class="demo-words"><strong>${rich(l.label)}</strong> <span>${rich(l.note)}</span></span>
        <span class="demo-out" aria-hidden="true">${pixelSign('out')}</span><span class="sr-only"> (opens in a new tab)</span>
      </a></p>`;

/* What "Copy for your AI" puts above the case study on the clipboard. */
const PROMPT = "Below is a case study from Eduardo de Souza's design portfolio. In six short bullets, tell me what was built, who it was for, Eduardo's role, the strongest design decision and the trade-off behind it, the results, and what I should ask about in an interview. Use only what is written here.";

export function renderShow(d, studies, index) {
  const s = studies[index];
  const next = studies[(index + 1) % studies.length];
  const prev = studies.at(index - 1);          // 01 goes back to 04, as 04 rolls on to 01
  const prevHref = caseHref(prev.slug);
  const facts = d.facts.filter((it) => ready(it.value));
  const shots = d.shots.filter((it) => it.kind !== 'placeholder' && ready(it.caption));
  const points = (id, heading, items = [], { metrics, note } = {}) => {
    const done = items.filter((it) => ready(it.title, it.text));
    return done.length || metrics ? `<section class="insights" aria-labelledby="${id}" data-reveal>
      <h2 id="${id}">${rich(heading)}</h2>
      ${metrics ? renderMetrics(metrics) : ''}${note ? `\n      <p class="metrics-note">${rich(note)}</p>` : ''}
      ${done.length ? `<ul role="list">
        ${done.map((it) => `<li><strong>${rich(it.title)}.</strong> ${rich(it.text)}${it.link ? ` <a href="${caseHref(it.link.slug)}">${esc(it.link.label)}</a>` : ''}</li>`).join('\n        ')}
      </ul>` : ''}
    </section>` : '';
  };
  const decision = (it) => (it && ready(it.title, it.why, it.cost) ? `<section class="insights decision" aria-labelledby="decision-h" data-reveal>
      <h2 id="decision-h">Why this, not that</h2>
      <p><strong>${rich(it.title)}.</strong></p>
      <dl>
        <div><dt>Why</dt><dd>${rich(it.why)}</dd></div>
        <div><dt>The cost</dt><dd>${rich(it.cost)}</dd></div>
      </dl>
    </section>` : '');
  return `
  <article class="cs show" data-case="${esc(s.slug)}" aria-labelledby="cs-title">
    <a class="back show-prev" href="${prevHref}">Previous: ${prev.n}<span class="show-prev-title">, ${esc(prev.title)}</span></a>
    <header class="cs-hero show-hero">
      <span class="cs-numeral" data-flip aria-hidden="true">${pixelSvg(s.n)}</span>
      <h1 id="cs-title" class="cs-title" tabindex="-1" data-reveal>${rich(d.title)}<span class="sr-only">, case study ${s.n} of 0${studies.length}</span></h1>
      <p class="cs-summary" data-reveal>${rich(d.summary)}</p>
      ${d.link ? demoButton(d.link) : ''}
    </header>

    <dl class="show-facts" data-reveal>
      ${facts.map((it) => `<div>${svg(icon[it.icon])}<dt>${rich(it.label)}</dt><dd>${rich(it.value)}</dd></div>`).join('\n      ')}
    </dl>

    <section class="reel" aria-label="Screens" data-reveal>
      <div class="reel-bar" hidden>
        <div class="reel-progress" aria-hidden="true"><span></span></div>
        ${shots.some((it) => it.kind === 'video') ? '<button type="button" class="reel-btn reel-play" data-clips>Pause</button>' : ''}
        <button type="button" class="reel-btn" data-step="-1" aria-label="Previous screen">${svg('<path d="M12 4.5 6.5 10l5.5 5.5"/>')}</button>
        <button type="button" class="reel-btn" data-step="1" aria-label="Next screen">${svg('<path d="M8 4.5 13.5 10 8 15.5"/>')}</button>
      </div>
      <div class="reel-track" tabindex="0" role="group" aria-label="${shots.length} screens, scroll sideways">${slides(shots)}
      </div>
    </section>

    ${[points('results-h', d.results?.heading, d.results?.items, d.results), d.operator ? renderOperator(d.operator).trim() : '', d.brand ? renderBrand(d.brand).trim() : '', points('insights-h', 'What shaped it', d.insights), decision(d.decision)].filter(Boolean).join('\n\n    ')}

    <section class="handoff" aria-labelledby="handoff-h" data-reveal>
      <h2 id="handoff-h">Hiring and short on time?</h2>
      <p>Give this case study to your AI assistant. It comes with a prompt that asks for a short summary, the strongest design decision and interview questions.</p>
      <div class="handoff-actions">
        <button type="button" class="handoff-copy" data-copy="${esc(PROMPT)}" hidden>${svg('<rect x="7" y="7" width="9.5" height="9.5" rx="2"/><path d="M13 7V5.5a2 2 0 0 0-2-2H5.5a2 2 0 0 0-2 2V11a2 2 0 0 0 2 2H7"/>', 18)}Copy for your AI</button>
        <a href="/work/${esc(s.slug)}.md" download="eduardo-de-souza-${esc(s.slug)}.md">Download the file (.md)</a>
      </div>
      <p class="handoff-note" role="status"></p>
    </section>

    <footer class="cs-foot">
      <button type="button" class="pull-again" data-action="pull-again">
        <span class="pa-label">Pull again</span>
        <span class="pa-next mono">Lands ${next.n}, ${next.title}</span>
      </button>
      <a class="mono cs-all" href="/#work" data-action="all-work">Or see all work</a>
      <a class="mono cs-prev" href="${prevHref}">Previous: ${prev.n}, ${esc(prev.title)}</a>
    </footer>
  </article>`;
}

let io = null;
export function wireShow(root) {
  io?.disconnect();
  const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const track = root.querySelector('.reel-track');
  const slides = [...track.querySelectorAll('.shot')];
  const steps = [...root.querySelectorAll('[data-step]')];
  const line = root.querySelector('.reel-progress span');
  root.querySelector('.reel-bar').hidden = false;
  const operator = root.querySelector('.operator');
  if (operator) wireOperator(operator);
  const brand = root.querySelector('.brand');
  if (brand) wireBrand(brand);

  /* ---------------------------------------------------------- carousel */
  const max = () => track.scrollWidth - track.clientWidth;
  // Where each slide sits when it is snapped to the left edge of the grid.
  const stops = () => slides.map((el) => Math.min(el.offsetLeft - slides[0].offsetLeft, max()));
  function go(dir) {
    const x = track.scrollLeft;
    const all = stops();
    const to = dir > 0 ? all.find((s) => s > x + 4) : all.findLast((s) => s < x - 4);
    if (to !== undefined) track.scrollTo({ left: to, behavior: calm ? 'auto' : 'smooth' });
  }
  function sync() {
    const m = max();
    const x = track.scrollLeft;
    line.style.transform = `scaleX(${m > 0 ? (track.clientWidth + x) / track.scrollWidth : 1})`;
    steps.forEach((b) => b.setAttribute('aria-disabled', String(Number(b.dataset.step) < 0 ? x <= 4 : x >= m - 4)));
  }
  steps.forEach((b) => b.addEventListener('click', () => go(Number(b.dataset.step))));
  track.addEventListener('scroll', sync, { passive: true });
  track.addEventListener('keydown', (e) => {
    if (e.target !== track || !['ArrowLeft', 'ArrowRight'].includes(e.key)) return;
    e.preventDefault();
    go(e.key === 'ArrowRight' ? 1 : -1);
  });
  new ResizeObserver(sync).observe(track);

  /* ----------------------------------------------------------- hand-off
     The .md is fetched up front: Safari only allows a copy that happens
     straight inside the click, not after a wait. */
  const copy = root.querySelector('[data-copy]');
  const note = root.querySelector('.handoff-note');
  const file = root.querySelector('.handoff a[download]');
  const slug = file.href.match(/([\w-]+)\.md$/)[1];
  // js/analytics.js listens for this, so the view does not know who counts.
  const tell = (how) => dispatchEvent(new CustomEvent('handoff', { detail: { how, slug } }));
  file.addEventListener('click', () => tell('downloaded'));
  fetch(file.href).then((r) => (r.ok ? r.text() : Promise.reject())).then((md) => {
    copy.hidden = false;
    copy.addEventListener('click', () => navigator.clipboard.writeText(`${copy.dataset.copy}\n\n---\n\n${md}`).then(
      () => { note.textContent = 'Copied. Paste it into Claude, ChatGPT or any other assistant.'; tell('copied'); },
      () => { note.textContent = 'Your browser blocked the copy. Download the file instead.'; },
    ));
  }).catch(() => { /* no file, no button: the download link stays */ });

  /* -------------------------------------------------------------- clips
     They play only while on screen. Under reduced motion they start
     paused, and the button is the way to ask for them. */
  const clips = [...track.querySelectorAll('video')];
  if (!clips.length) return;
  const button = root.querySelector('[data-clips]');
  const visible = new Set();
  let playing = !calm;
  /* Autoplay refused: hand over the controls. Any other rejection is only
     a clip that left the screen before it had loaded. */
  const start = (v) => v.play().catch((e) => { if (e.name === 'NotAllowedError') v.controls = true; });
  function play() {
    clips.forEach((v) => (playing && visible.has(v) ? start(v) : v.pause()));
    button.textContent = playing ? 'Pause' : 'Play';
    button.setAttribute('aria-label', `${button.textContent} all clips`);
  }
  clips.forEach((v) => { v.controls = false; });
  io = new IntersectionObserver((entries) => {
    entries.forEach(({ target, isIntersecting }) => visible[isIntersecting ? 'add' : 'delete'](target));
    play();
  }, { threshold: 0.35 });
  clips.forEach((v) => io.observe(v));
  button.addEventListener('click', () => { playing = !playing; play(); });
  play();
}
