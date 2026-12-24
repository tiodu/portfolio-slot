/*
 * GitHub activity on the home page: the last 30 days, one line of squares
 * under the intro links.
 *
 * The days come from /activity.json (app/activity.json/route.ts). Without
 * them nothing shows. The row keeps its height either way, because the 3D
 * machine below measures its place once.
 */
const ROW_DAYS = 30;
const day = (iso, options) => new Date(`${iso}T00:00:00Z`).toLocaleDateString('en-GB', { timeZone: 'UTC', ...options });
const many = (n) => `${n.toLocaleString('en-GB')} contribution${n === 1 ? '' : 's'}`;
const sum = (days) => days.reduce((n, d) => n + d.count, 0);
const square = (d) => { const i = document.createElement('i'); i.dataset.level = d.level; return i; };

/* Point at a square, or tap it, and the caption reads that day. */
function readout(squares, caption, days, format) {
  const rest = caption.textContent;
  const show = (e) => {
    const i = [...squares.querySelectorAll('i')].indexOf(e.target);
    if (i >= 0) caption.textContent = format(days[i]);
  };
  squares.addEventListener('pointerover', show);
  squares.addEventListener('pointerdown', show);
  squares.addEventListener('pointerleave', (e) => { if (e.pointerType === 'mouse') caption.textContent = rest; });
  document.addEventListener('pointerdown', (e) => { if (!squares.contains(e.target)) caption.textContent = rest; });
}

function drawRow(el, all) {
  const days = all.slice(-ROW_DAYS), squares = el.querySelector('.activity-squares'), caption = el.querySelector('.activity-caption');
  const year = days.at(-1).date.slice(0, 4);
  squares.append(...days.map(square));
  squares.setAttribute('aria-label', `GitHub activity: ${many(sum(days))} in the last ${ROW_DAYS} days, ${many(sum(all.filter((d) => d.date.startsWith(year))))} so far in ${year}.`);
  caption.textContent = `${sum(days).toLocaleString('en-GB')} on GitHub, last ${ROW_DAYS} days`;
  readout(squares, caption, days, (d) => `${many(d.count)}, ${day(d.date, { day: 'numeric', month: 'short' })}`);
}

export function initActivity() {
  fetch('/activity.json').then((r) => (r.ok ? r.json() : null)).then((data) => {
    if (!data?.days?.length) return;
    const row = document.querySelector('#activity-row');
    drawRow(row, data.days);
    row.dataset.ready = '';
  }).catch(() => { /* static server or offline: no squares */ });
}
