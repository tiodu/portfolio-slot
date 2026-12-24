/*
 * GitHub activity on the home page, in two shapes made from the same days:
 * - row: the last 30 days, one line of squares under the intro links;
 * - grid: the last year, a column per week, the way GitHub draws it.
 * The page shows the row. ?activity=grid or ?activity=both is there to
 * compare them, until one is picked.
 *
 * Concept: one source, two views. Neither view keeps numbers of its own,
 * so the totals always match the squares.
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

function drawGrid(el, days) {
  const squares = el.querySelector('.activity-squares'), caption = el.querySelector('.activity-caption'), months = el.querySelector('.activity-months');
  const first = new Date(`${days[0].date}T00:00:00Z`).getUTCDay();      // 0 is Sunday, GitHub's top row
  squares.append(...days.map(square));
  squares.firstChild.style.gridRow = first + 1;
  // A month is named over the first week that starts in it, if the next name leaves room.
  const named = [];
  days.forEach((d, i) => {
    const week = Math.floor((i + first) / 7), month = d.date.slice(0, 7);
    if ((i + first) % 7 && i) return;
    if (named.at(-1)?.month !== month) named.push({ month, week, name: day(d.date, { month: 'short' }) });
  });
  const weeks = Math.ceil((days.length + first) / 7);
  el.style.setProperty('--weeks', weeks);
  named.forEach((m, i) => {
    if ((named[i + 1]?.week ?? weeks) - m.week < 3) return;
    const s = document.createElement('span');
    s.textContent = m.name; s.style.gridColumn = m.week + 1;
    months.append(s);
  });
  const total = `${many(sum(days))} in the last year`;
  squares.setAttribute('aria-label', `GitHub activity: ${total}.`);
  caption.textContent = total;
  readout(squares, caption, days, (d) => `${many(d.count)}, ${day(d.date, { day: 'numeric', month: 'short', year: 'numeric' })}`);
}

/** Call before the machine is built: it decides which view takes up room. */
export function initActivity() {
  const row = document.querySelector('#activity-row'), grid = document.querySelector('#activity-grid');
  const asked = new URLSearchParams(location.search).get('activity');
  row.hidden = asked === 'grid';
  grid.hidden = true;                    // below the machine, so it may appear late
  fetch('/activity.json').then((r) => (r.ok ? r.json() : null)).then((data) => {
    if (!data?.days?.length) return;
    if (!row.hidden) { drawRow(row, data.days); row.dataset.ready = ''; }
    if (asked !== 'grid' && asked !== 'both') return;
    drawGrid(grid, data.days);
    grid.hidden = false;
    const scroller = grid.querySelector('.activity-scroll');
    scroller.scrollLeft = scroller.scrollWidth;      // on a phone: start at today
  }).catch(() => { /* static server or offline: no squares */ });
}
