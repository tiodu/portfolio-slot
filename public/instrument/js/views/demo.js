/* PROTOTYPE, not for main: four ways to call out a study's demo. ?demo=1..4, or the switcher on the right. */
import { digitRows } from './demo-pixels.js';

const px = (rows) => `<svg class="dm-px" viewBox="0 0 ${rows[0].length} ${rows.length}" aria-hidden="true" fill="currentColor" shape-rendering="crispEdges">${rows.flatMap((r, y) => [...r].map((c, x) => (c === '#' ? `<path d="M${x} ${y}h1v1h-1z"/>` : ''))).join('')}</svg>`;
const out = '<span class="sr-only"> (opens in a new tab)</span>';
const to = (l) => `href="${l.href}" target="_blank" rel="noopener"`;
const name = (l) => (l.name === 'Documentation' ? 'docs' : 'play');

export const renderDemo = (l) => `<div class="demo">
        <a class="dm-cap" data-opt="1" ${to(l)}><span class="dm-lamp">${px(digitRows[name(l)])}</span><span class="dm-words"><b>${l.label}</b><small>${l.note}</small></span>${px(digitRows.out)}${out}</a>
        <a class="dm-card dm-${l.image.height > l.image.width ? 'tall' : 'wide'}" data-opt="2" ${to(l)}><span class="dm-words"><small>${l.note}</small><b>${l.label}</b><i class="dm-chip">Open ${px(digitRows.out)}</i></span><img src="${l.image.src}" alt="" width="${l.image.width}" height="${l.image.height}">${out}</a>
        <a class="dm-pill" data-opt="4" ${to(l)}>${px(digitRows[name(l)])}<b>${l.label}</b>${out}</a>
      </div>`;

export const renderDemoBadge = (l) => `<a class="dm-badge" data-opt="3" ${to(l)} aria-label="${l.label} (opens in a new tab)">${px(digitRows[name(l)])}<b>${l.badge}</b></a>
      <a class="dm-pill dm-float" data-opt="4" ${to(l)} tabindex="-1" aria-hidden="true">${px(digitRows[name(l)])}<b>${l.label}</b></a>`;

let seen;
export function wireDemo(root) {
  const html = document.documentElement;
  const set = (n) => {
    html.dataset.demo = n;
    try { sessionStorage.setItem('demo', n); } catch { /* private window */ }
    document.querySelectorAll('.dm-switch button').forEach((b) => b.setAttribute('aria-pressed', String(b.textContent === n)));
  };
  if (!document.querySelector('.dm-switch')) {
    const bar = document.createElement('div');
    bar.className = 'dm-switch';
    bar.setAttribute('role', 'group');
    bar.setAttribute('aria-label', 'Prototype: demo button options');
    bar.innerHTML = [1, 2, 3, 4].map((n) => `<button type="button">${n}</button>`).join('');
    bar.addEventListener('click', (e) => { if (e.target.matches('button')) set(e.target.textContent); });
    document.body.append(bar);
  }
  let saved;
  try { saved = sessionStorage.getItem('demo'); } catch { /* private window */ }
  set(new URLSearchParams(location.search).get('demo') ?? saved ?? '1');

  // Option 4: once the button has left the top of the screen, a copy floats above the menu, until the foot.
  seen?.disconnect();
  const pill = root.querySelector('.demo .dm-pill');
  const float = root.querySelector('.dm-float');
  const foot = root.querySelector('.cs-foot');
  if (!pill) return;
  const state = new Map();
  seen = new IntersectionObserver((entries) => {
    entries.forEach((e) => state.set(e.target, e.isIntersecting || (e.target === foot && e.boundingClientRect.top < 0)));
    const on = !state.get(pill) && !state.get(foot) && html.dataset.demo === '4';
    float.classList.toggle('is-on', on);
    float.tabIndex = on ? 0 : -1;
    float.toggleAttribute('aria-hidden', !on);
  });
  seen.observe(pill);
  seen.observe(foot);
}
