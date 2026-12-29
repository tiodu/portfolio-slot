/*
 * PROTOTYPE, not for main: three ways the lever can answer the cursor,
 * with a switcher to compare them (?hover=1, 2 or 3 opens on one).
 */
const ARROW = '<svg viewBox="0 0 16 16" width="16" height="16" aria-hidden="true"><path d="M8 2.5v10.5M3.5 8.5 8 13l4.5-4.5" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round"/></svg>';
const styles = [['react', 'Lever reacts'], ['badge', 'Pull badge'], ['label', 'Pull label']];

export function initLeverHover(machine, stage) {
  const add = (cls, html) => {
    const el = Object.assign(document.createElement('div'), { className: cls, innerHTML: html });
    el.setAttribute('aria-hidden', 'true');
    document.body.append(el);
    return el;
  };
  const badge = add('lever-badge', `<span>Pull${ARROW}</span>`);
  const label = add('lever-label', `<span>Pull${ARROW}</span>`);
  stage.addEventListener('pointermove', (e) => { badge.style.translate = `${e.clientX}px ${e.clientY}px`; }, { passive: true });

  const bar = document.createElement('div');
  bar.className = 'hover-lab';
  bar.setAttribute('role', 'group');
  bar.setAttribute('aria-label', 'Lever hover, options to compare');
  bar.innerHTML = styles.map(([id, name], i) => `<button type="button" data-hover="${id}">${i + 1}. ${name}</button>`).join('');
  document.body.append(bar);

  const pick = (style) => {
    badge.classList.remove('on'); label.classList.remove('on');
    bar.querySelectorAll('button').forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.hover === style)));
    machine.setLeverHover(style, (on, at) => {
      badge.classList.toggle('on', on && style === 'badge');
      label.classList.toggle('on', on && style === 'label');
      if (on) label.style.translate = `${at.x}px ${at.y}px`;
    });
  };
  bar.addEventListener('click', (e) => { const b = e.target.closest('button'); if (b) pick(b.dataset.hover); });
  const n = Number(new URLSearchParams(location.search).get('hover'));
  pick((styles[n - 1] ?? styles[0])[0]);
}
