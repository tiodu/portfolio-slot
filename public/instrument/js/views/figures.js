/*
 * The figures inside the articles, as HTML strings. Ported from the React
 * charts on the previous site, without a framework.
 *
 * Concept: a figure is a function of its step. Each one has a list of
 * times (data-at), and every moving part says at which steps it is on
 * (data-on="2-5" is on from step 2 until step 5). The build writes the last
 * step into the page, so it reads without JavaScript. js/article-page.js
 * plays the steps, and css/article.css animates from one to the next.
 *
 * All flows, names and rates in the KPI replays are made up, as the
 * article says.
 */
const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);

/** Is a part on at step n? "3" is from 3 onwards, "0-2,5" is 0, 1, and 5 onwards. */
export const isOn = (spec, n) => spec.split(',').some((range) => {
  const [from, to = Infinity] = range.split('-').map(Number);
  return n >= from && n < to;
});

export const clock = (s) => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, '0')}`;

const tick = '<svg viewBox="0 0 12 12" width="12" height="12"><path d="M2 6.5 4.8 9 10 3" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"/></svg>';
const cross = '<svg viewBox="0 0 10 10" width="10" height="10"><path d="M2 2l6 6M8 2 2 8" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"/></svg>';
const times = (n, fn) => Array.from({ length: n }, (_, i) => fn(i)).join('');

/* The helpers a figure draws with. `last` is its final step. */
function parts(last) {
  return {
    // class and data-on for a part that switches on and off
    on: (cls, spec) => `class="${cls}${isOn(spec, last) ? ' is-on' : ''}" data-on="${spec}"`,
    // text that changes with the step, one entry per step from 0
    text: (list) => `<span data-text="${esc(JSON.stringify(list))}">${esc(list[last])}</span>`,
  };
}

/* A number that counts up. Screen readers get the final value once. */
function count(to, { delay = 0.2, dur = 1.2, format = 'int', linear = false } = {}) {
  return `<span data-count="${to}" data-delay="${delay}" data-dur="${dur}" data-format="${format}"${linear ? ' data-linear' : ''}>${formats[format](to)}</span>`;
}
export const formats = { int: (n) => n.toFixed(0), one: (n) => n.toFixed(1), clock };

function readout({ label, value, unit = '', plain, sub, extra = '' }) {
  return `
    <div class="kpi-read">
      <p class="kpi-label">${label}</p>
      <p class="kpi-value"><span class="sr-only">${plain}</span><span aria-hidden="true">${value}<span class="kpi-unit">${unit}</span></span></p>
      <p class="kpi-sub">${sub}</p>${extra}
    </div>`;
}

const replay = '<button type="button" class="kpi-replay" data-replay hidden>Replay</button>';
const captionRow = (caption) => `<div class="kpi-foot"><figcaption>${esc(caption)}</figcaption>${replay}</div>`;

/* A KPI: the replay on the left, the number on the right. */
const kpi = (at, build) => (caption) => {
  const { stage, ...read } = build(parts(at.length));
  return `<figure class="fig kpi" data-at="${at.join(',')}">
    <div class="kpi-panel"><div class="kpi-stage" aria-hidden="true">${stage}</div>${readout(read)}</div>
    ${captionRow(caption)}
  </figure>`;
};
const percent = (rate, opts) => ({ value: count(rate, opts), unit: '%', plain: `${rate}%` });

// ------------------------------------------------- Nobody hires a solid 7
const crowd = (groups) => (caption) => {
  const at = groups.map((_, i) => i * 0.15);
  const { on } = parts(at.length);
  return `<figure class="fig crowd" data-at="${at.join(',')}">
    <div class="crowd-groups">${groups.map((g, i) => `
      <div ${on('rise', `${i + 1}`)}>
        <p class="crowd-label" aria-hidden="true">"${g.label}"</p>
        <svg class="${g.strong ? 'is-strong' : ''}" width="${g.count * 17}" height="30" viewBox="0 0 ${g.count * 17} 30" role="img" aria-label="${g.count} people saying ${g.label}">
          ${times(g.count, (x) => `<g transform="translate(${x * 17} 0)"><circle cx="7" cy="5" r="4.5"/><rect x="1" y="11" width="12" height="19" rx="5"/></g>`)}
        </svg>
      </div>`).join('')}
    </div>${caption ? `<figcaption>${esc(caption)}</figcaption>` : ''}
  </figure>`;
};

const votes = (profiles) => (caption) => {
  const { on } = parts(1);
  return `<figure class="fig votes" data-at="0">
    <div class="votes-pair">${profiles.map((p, k) => `
      <div>
        <div class="votes-bars" role="img" aria-label="${p.name}. Approximate votes from 1 star to 5 stars: ${p.votes.join(', ')}.">
          ${p.votes.map((v, i) => `<span ${on(`bar-up${i % 4 ? '' : ' is-strong'}`, '1')} style="height:${(v / Math.max(...p.votes)) * 100}%;--delay:${k * 200 + i * 60}ms"></span>`).join('')}
        </div>
        <p class="votes-axis" aria-hidden="true"><span>1 star</span><span>5 stars</span></p>
        <p class="votes-name">${p.name}</p>
        <p class="votes-stat">${p.stat}</p>
      </div>`).join('')}
    </div><figcaption>${esc(caption)}</figcaption>
  </figure>`;
};

// ------------------------------------------------- Design KPIs for iGaming
const STAGES = [['Sign up', 70], ['Verify ID', 180], ['First deposit', 95], ['First bet', 55]];
const stagesTotal = STAGES.reduce((sum, [, s]) => sum + s, 0);
const STAGES_PLAY = 3.6;   // real seconds for the whole run
const stagesAt = STAGES.reduce((at, [, s]) => [...at, at.at(-1) + (s / stagesTotal) * STAGES_PLAY], [0.3]).map((t) => +t.toFixed(2));

const firstBet = kpi(stagesAt, ({ on }) => ({
  label: 'Time to first bet', plain: clock(stagesTotal),
  value: count(stagesTotal, { delay: 0.3, dur: STAGES_PLAY, format: 'clock', linear: true }),
  sub: 'Median time from opening sign-up to the first accepted bet.',
  stage: `<div class="ui ui-stack">${STAGES.map(([label, s], i) => `
    <div>
      <p class="ui-row"><span>${label}</span><span ${on('fade dim num', `${i + 2}`)}>${clock(s)}</span></p>
      <div class="track"><span ${on('fill is-linear', `${i + 1}`)} style="width:${(s / 180) * 100}%;--dur:${(s / stagesTotal) * STAGES_PLAY * 1000}ms"></span></div>
    </div>`).join('')}</div>`,
}));

// 1 tap, 2 vague decline | 3 the clear version, 4 tap, 5 clear decline, 6 tap the fix, 7 paid
const METHODS = [['Card', 81], ['Apple Pay', 96], ['Bank transfer', 72]];
const pay = 'Deposit €50', busy = 'Processing…';
const deposit = kpi([0.6, 1.4, 3.4, 4, 4.8, 6, 6.8], ({ on, text }) => ({
  label: 'Deposit success rate', ...percent(85, { delay: 6.8, dur: 1 }),
  sub: "Deposit attempts that go through on the first try. A decline isn't the end if the player knows what to do next.",
  stage: `<div class="ui">
    <div class="ui-row"><span>Deposit</span><span class="swap"><span ${on('pill', '0-3')}>Vague error</span><span ${on('pill is-dark', '3')}>Clear error</span></span></div>
    <p class="ui-field"><span class="dim">Amount</span><span class="num">€50</span></p>
    <div class="swap swap-msg">
      <div ${on('', '0-2,3-5,6-7')}><span class="ui-btn" data-tap="1,4">${text([pay, busy, pay, pay, busy, busy, busy, busy])}</span></div>
      <p ${on('ui-msg dim', '2-3')}>Something went wrong. Please try again.</p>
      <div ${on('ui-msg is-strong', '5-6')}><p>Your bank declined this card. Pay with Apple Pay instead?</p><span class="ui-btn is-small" data-tap="6">Use Apple Pay</span></div>
      <p ${on('ui-msg is-strong is-ok', '7')}>${tick} €50 added with Apple Pay</p>
    </div>
    <div class="ui-foot"><p class="dim small">First-try success by method</p>${METHODS.map(([label, v], i) => `
      <p class="method"><span>${label}</span><span class="track"><span ${on(`fill${v === 72 ? '' : ' is-muted'}`, '1')} style="width:${v}%;--delay:${i * 150}ms"></span></span><span class="dim small num">${v}%</span></p>`).join('')}
    </div>
  </div>`,
}));

// 1 tap place, 2 the price moves, 3 the choice, 4 the last twenty bets
const acceptance = kpi([0.6, 1.3, 1.8, 2.8], ({ on, text }) => ({
  label: 'Bet acceptance rate', ...percent(94, { delay: 2.9 }),
  sub: 'Bets accepted on the first try. The rest hit a price change or a suspended market.',
  stage: `<div class="ui">
    <p class="ui-row"><span>Bet slip</span><span class="dim small">In-play · 63'</span></p>
    <p class="ui-row ui-line"><span>Harbour City <span class="dim">· Next goal</span></span><span class="swap num"><span ${on('', '0-2')}>2.10</span><span ${on('', '2')}><s class="dim">2.10</s> 1.95</span></span></p>
    <div class="swap swap-msg">
      <div ${on('', '0-3')}><span class="ui-btn" data-tap="1">${text(['Place bet · €10', 'Placing…', 'Placing…', 'Placing…', 'Placing…'])}</span></div>
      <div ${on('ui-msg is-strong', '3')}><p>Price changed to 1.95</p><div class="ui-pair"><span class="ui-key">Remove</span><span class="ui-key is-dark">Accept</span></div></div>
    </div>
    <div class="ui-foot"><p class="dim small">Last 20 bets</p><div class="dots">${times(20, (i) => `<span ${on(`dot${i < 19 ? '' : ' is-muted'}`, '4')} style="--delay:${i * 50}ms"></span>`)}</div></div>
  </div>`,
}));

const SLIPS = ['Harbour City to win', 'Over 2.5 goals', 'Northvale +1.5', 'Both teams to score', 'Rivermouth to win', 'Draw at half-time', 'Under 9.5 corners', 'Eastport to win', "First goal before 30'", 'Westbridge or draw'];
const LEFT = new Set([1, 3, 6, 8]);
const settled = SLIPS.length + 1;
const abandon = kpi([...SLIPS.map((_, i) => +(0.3 + i * 0.12).toFixed(2)), 2], ({ on }) => ({
  label: 'Betslip abandonment', ...percent(LEFT.size * 10, { delay: 2 }),
  sub: 'Slips with at least one selection that never become a bet.',
  stage: `<div class="ui ui-list">${SLIPS.map((s, i) => `
    <p ${on('slide', `${i + 1}`)}><span ${on(LEFT.has(i) ? 'ui-row is-left' : 'ui-row', `${settled}`)}><span>${s}</span><span ${on('fade', `${settled}`)}>${LEFT.has(i) ? cross : tick}</span></span></p>`).join('')}</div>`,
}));

const FIXTURES = [['Harbour City', 'Northvale', 0], ['Rivermouth', 'Eastport', 2], ['Westbridge', 'Kingsford', 1], ['Ashdown', 'Millbrook', 0], ['Southgate', 'Fairhaven', 2], ['Oakridge', 'Lowmoor', 0]];
const picks = kpi(times(7, (i) => `${(0.4 + i * 0.45).toFixed(2)} `).trim().split(' ').map(Number), ({ on, text }) => ({
  label: 'Pick completion', ...percent(72, { delay: 3.1 }),
  sub: 'Of players who make a first pick, submit a full card.',
  stage: `<div class="ui">
    <p class="ui-row"><span>Matchday picks</span><span class="dim small num">${text([0, 1, 2, 3, 4, 5, 6, 6].map((n) => `${n}/6`))}</span></p>
    ${FIXTURES.map(([home, away, pick], i) => `<p class="fixture"><span>${home} <span class="dim">v</span> ${away}</span>${['1', 'X', '2'].map((k, j) => j === pick
      ? `<span ${on('ui-key', `${i + 1}`)} data-tap="${i + 1}">${k}</span>` : `<span class="ui-key">${k}</span>`).join('')}</p>`).join('')}
    <span ${on('ui-btn is-waiting', '6')} data-tap="7"><span class="swap"><span ${on('', '0-7')}>Submit picks</span><span ${on('', '7')}>${tick} Picks submitted</span></span></span>
  </div>`,
}));

// 1 switch on, 2 weekly, 3 the amount, 4 saved
const limits = kpi([0.6, 1.4, 2.1, 2.9], ({ on, text }) => ({
  label: 'Limit-setting rate', ...percent(23, { delay: 2.9 }),
  sub: 'New players who set a deposit limit in their first week.',
  stage: `<div class="ui">
    <div class="ui-row"><span>Deposit limit</span><span ${on('switch', '1')} data-tap="1"></span></div>
    <div ${on('limit', '1')}>
      <div class="ui-keys">${['Daily', 'Weekly', 'Monthly'].map((p) => p === 'Weekly' ? `<span ${on('ui-key is-round', '2')} data-tap="2">${p}</span>` : `<span class="ui-key is-round">${p}</span>`).join('')}</div>
      <p class="ui-row"><span class="dim">Amount</span><span class="num">${text(['€250', '€250', '€250', '€100', '€100'])}</span></p>
      <div class="slider"><span ${on('slider-fill', '3')}></span></div>
      <span class="ui-btn" data-tap="4"><span class="swap"><span ${on('', '0-4')}>Save limit</span><span ${on('', '4')}>${tick} Limit saved · €100 a week</span></span></span>
    </div>
  </div>`,
}));

/* Time to place a bet: two ways through the same slip. Times are the
   simulated seconds on the stopwatch; the run plays a little faster. */
const SPEED = 0.6;
const FLOWS = {
  standard: {
    label: 'Typed stake', note: 'Stake typed on a keypad, then confirmed.',
    // odds, stake field, 1, 0, done, place, accepted
    at: [1.6, 3.2, 4.4, 5, 6, 7.4, 8.6], taps: [0, 1, 2, 3, 4, 5, 6, 6],
    stake: ['', '', '', '1', '10', '10', '10', '10'],
    key: '2-5', enter: 5, place: 6, done: 7, tap: { 1: 3, 0: 4, Done: 5 },
  },
  quick: {
    label: 'Quick stakes', note: 'One-tap stake buttons inside the slip.',
    // odds, the 10 chip, place, accepted
    at: [1.6, 2.8, 3.8, 4.6], taps: [0, 1, 2, 3, 3],
    stake: ['', '', '10', '10', '10'],
    key: null, enter: 2, place: 3, done: 4, tap: {},
  },
};
const STEPS = ['Pick a selection', 'Enter a stake', 'Place the bet', 'Bet accepted'];

export function betslip(caption, name = 'standard') {
  const f = FLOWS[name];
  const { on, text } = parts(f.at.length);
  const total = f.at.at(-1);
  const ends = [1, f.enter, f.place, f.done];   // the step that completes each line of the list
  const keypad = f.key ? `<div ${on('fold', f.key)}><div><div class="keypad">${['1', '2', '3', '4', '5', '6', '7', '8', '9', '0', '.', 'Done'].map((k) =>
    `<span class="ui-key${k === 'Done' ? ' is-dark' : ''}"${f.tap[k] ? ` data-tap="${f.tap[k]}"` : ''}>${k}</span>`).join('')}</div></div></div>` : '';
  const chips = f.key ? '' : `<div class="ui-keys">${['5', '10', '25'].map((s) => s === '10'
    ? `<span ${on('ui-key is-round', '2')} data-tap="2">€10</span>` : `<span class="ui-key is-round">€${s}</span>`).join('')}</div>`;
  return `<figure class="fig kpi kpi-betslip" data-at="${f.at.map((t) => +(t * SPEED).toFixed(2)).join(',')}" data-flow="${name}">
    <div class="kpi-switch" role="group" aria-label="Betslip flow" hidden>${Object.entries(FLOWS).map(([k, v]) =>
      `<button type="button" data-set-flow="${k}" aria-pressed="${k === name}">${v.label}</button>`).join('')}</div>
    <div class="kpi-panel">
      <div class="kpi-stage" aria-hidden="true"><div class="ui slip">
        <p class="dim small">Premier Division · 20:00</p>
        <p>Harbour City v Northvale</p>
        <div class="ui-keys">${[['1', '2.10'], ['X', '3.40'], ['2', '3.25']].map(([k, v], i) => i
          ? `<span class="ui-key is-odds"><small>${k}</small>${v}</span>` : `<span ${on('ui-key is-odds', '1')} data-tap="1"><small>${k}</small>${v}</span>`).join('')}</div>
        <i class="ghost"></i><i class="ghost is-short"></i>
        <div ${on('sheet', '1')}>
          <p class="ui-row"><span>Bet slip</span><span class="dim small">1 selection</span></p>
          <p class="ui-row ui-line"><span>Harbour City <span class="dim">· Match result</span></span><span class="num">2.10</span></p>
          <p ${on('ui-field is-stake', f.key ?? '99')}${f.key ? ' data-tap="2"' : ''}><span class="dim">Stake</span><span class="num">€${text(f.stake.map((s) => s || '0'))}</span></p>
          ${chips}${keypad}
          <div ${on('fold', f.key ? '0-2,5' : '0')}><div><span ${on('ui-btn is-waiting', `${f.enter}`)} data-tap="${f.place}">${text(f.stake.map((s, n) =>
            n >= f.done ? 'Bet placed' : n >= f.place ? 'Placing…' : `Place bet · returns €${(Number(s) * 2.1).toFixed(2)}`))}</span></div></div>
        </div>
      </div></div>
      ${readout({
        label: 'Time to place a bet', plain: `${total.toFixed(1)} seconds`,
        value: count(total, { delay: 0, dur: total * SPEED, format: 'one', linear: true }), unit: 's',
        sub: `<span class="sr-only">${f.taps.at(-1)} taps. </span><span class="num" aria-hidden="true">${text(f.taps.map((n) => `${n} ${n === 1 ? 'tap' : 'taps'}`))} · </span>${f.note}`,
        extra: `<ol class="kpi-steps">${STEPS.map((s, i) => `<li ${on('', `${i ? ends[i - 1] : 0}`)}><span>${s}</span><span ${on('fade', `${ends[i]}`)} aria-hidden="true">${tick}</span></li>`).join('')}</ol>`,
      })}
    </div>
    ${captionRow(caption)}
  </figure>`;
}

export const figures = {
  'crowd-same': crowd([{ label: '7', count: 10 }]),
  'crowd-split': crowd([{ label: '10', count: 7, strong: true }, { label: '0', count: 3 }]),
  votes: votes([
    { name: 'Consensus', votes: [20, 20, 37, 70, 30], stat: 'Rated 3.4 · 0.8× average messages' },
    { name: 'Split opinion', votes: [50, 20, 20, 35, 55], stat: 'Rated 3.3 · 2.3× average messages' },
  ]),
  'first-bet': firstBet, deposit, betslip, acceptance, abandon, picks, limits,
};
