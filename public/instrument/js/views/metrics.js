/*
 * Metrics: the numbers of a case study, large enough to catch while
 * scrolling. Data in, HTML out; styled in css/show.css.
 *
 *   { value: '+12%', label: 'deposits' }                     a number
 *   { label, from: { name, n }, to: { name, n }, unit }      a before and after
 *
 * Concept: one component, two shapes. The data decides which: a before and
 * after needs its bars to scale, so their lengths come from the numbers.
 */
const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);

const number = ({ value, label }) => `<div class="metric"><dt>${esc(label)}</dt><dd>${esc(value)}</dd></div>`;

function versus({ label, from, to, unit }) {
  const max = Math.max(from.n, to.n);
  const row = ({ name, n }, now) => `
          <span class="vs-row${now ? ' is-now' : ''}"><span class="vs-name">${esc(name)}</span><span class="vs-track" aria-hidden="true"><span style="width:${((n / max) * 100).toFixed(1)}%"></span></span><span class="vs-n">${n}${esc(unit)}</span></span>`;
  return `<div class="metric metric-vs"><dt>${esc(label)}</dt><dd>${row(from)}${row(to, true)}
        </dd></div>`;
}

export const renderMetrics = (metrics) => `<dl class="metrics">
        ${metrics.map((m) => (m.from ? versus : number)(m)).join('\n        ')}
      </dl>`;

/** The same metric as one line of text, for the .md files. */
export const metricLine = (m) => (m.from
  ? `${m.label}: ${m.from.n}${m.unit} (${m.from.name}) to ${m.to.n}${m.unit} (${m.to.name})`
  : `${m.value} ${m.label}`);
