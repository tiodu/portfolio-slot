/*
 * WA Belloa Design System: case study copy and blocks.
 * Source: Eduardo's live case study (eduardodesouza.me, Dec 2026) and the
 * project doc case-study-content. Rewritten, not invented: every fact here
 * is one he has stated. Gaps are visible [TODO]s.
 * Eduardo owns this copy. Edit the strings; the layout follows.
 *
 * Concept: content as data, layout as a function of it. The page is a list
 * of typed blocks; the shared case template decides how each type looks.
 * The diagrams below are 'html' blocks styled by css/cases/belloa-design-system.css.
 */

const MEDIA = 'media/belloa-design-system';

/* ------------------------------------------------------------- diagrams */

const before = [
  { area: 'Sportsbook and casino', team: 'Betstudios team', stack: 'Own library, moving to React', state: 'Source files missing' },
  { area: 'Fantasy', team: 'Ukrainian front-end devs', stack: 'Legacy stack', state: 'No source files' },
  { area: 'Platform', team: 'Unknown team', stack: 'React? .NET?', state: 'No oversight' },
  { area: 'Lottery', team: 'Estonian front end', stack: 'Unclear stack', state: 'Discontinued' },
  { area: 'Affiliates', team: 'NETEC team', stack: 'Third party', state: 'Discontinued' },
];
const after = [
  { area: 'Sportsbook and casino', stack: 'Radix and semantic tokens, React' },
  { area: 'Fantasy', stack: 'Shared component library' },
  { area: 'Platform', stack: '44-token architecture' },
];

const beforeAfter = `
<figure class="bds bds-ba">
  <div class="bds-ba-grid">
    <div class="bds-ba-side" aria-labelledby="bds-before">
      <p id="bds-before" class="bds-tag mono">Before: five verticals, five islands</p>
      <ul class="bds-islands">
        ${before.map((v) => `
        <li class="bds-island${v.state === 'Discontinued' ? ' is-gone' : ''}">
          <strong>${v.area}</strong>
          <span>${v.team}</span>
          <span>${v.stack}</span>
          <span class="bds-flag mono">${v.state}</span>
        </li>`).join('')}
      </ul>
    </div>
    <div class="bds-ba-arrow" aria-hidden="true"><span>→</span></div>
    <div class="bds-ba-side is-after" aria-labelledby="bds-after">
      <p id="bds-after" class="bds-tag mono">After: one system</p>
      <div class="bds-system">
        <p class="bds-system-name">Belloa</p>
        <ul>
          ${after.map((v) => `<li><strong>${v.area}</strong><span>${v.stack}</span></li>`).join('')}
        </ul>
      </div>
    </div>
  </div>
  <figcaption class="mono">The front-end estate before Belloa, and the same products on one system.</figcaption>
</figure>`;

const libraries = [
  { name: 'Sportsbook library', items: ['WA template', 'Client 1', 'Client 2', 'Client 3'] },
  { name: 'Casino library', items: ['WA template', 'Client 1', 'Client 2', 'Client 3'] },
  { name: 'Platform library', items: ['Wireframes', 'Products'] },
  { name: 'Fantasy library', items: ["Pick'em", 'Free to Play', 'Client brands'] },
];

const radixTree = `
<figure class="bds bds-tree">
  <ol class="bds-tree-trunk" role="list">
    <li class="bds-node is-root"><strong>Radix UI</strong><span class="mono">Unstyled React, ARIA and W3C</span></li>
    <li class="bds-node is-core"><strong>WA Design System</strong><span class="mono">Belloa</span></li>
  </ol>
  <ul class="bds-tree-branches">
    ${libraries.map((l) => `
    <li class="bds-branch">
      <strong>${l.name}</strong>
      <ul>${l.items.map((i) => `<li>${i}</li>`).join('')}</ul>
    </li>`).join('')}
  </ul>
  <figcaption class="mono">Radix primitives feed one design system, which feeds a library per vertical and a theme per client.</figcaption>
</figure>`;

/* Operator sites shipped on the system while it was being built.
   Screenshots from Eduardo's live case study. They show operator brand
   marks: [TODO] Eduardo to confirm they can stay. */
const operators = [
  ['betizinho', 'Betizinho'], ['betmillion', 'Betmillion'], ['betpopular', 'BetPopular'],
  ['estacaobet', 'EstaçãoBet'], ['f12', 'F12.bet'], ['fazobetai', 'FazoBetAí'],
  ['greenbets', 'GreenBets'], ['headsbet', 'HeadsBet'], ['manat', 'Manat365'],
  ['pixsorte', 'Pix da Sorte'], ['querobetar', 'QueroBetar'], ['spinbet', 'SpinBet'],
  ['spinareel', 'Spinareel'], ['sportlocker', 'SportLocker'], ['vivelo24', 'Vivelo24'],
];
const shot = ([file, name], hidden) => `
  <li${hidden ? ' aria-hidden="true"' : ''}>
    <img src="${MEDIA}/operators/${file}.webp" width="960" height="508" loading="${hidden ? 'lazy' : 'eager'}" decoding="async"
      alt="${hidden ? '' : `${name} home page, a white-label site on WA templates`}">
    <span class="mono">${name}</span>
  </li>`;

const marquee = `
<figure class="bds bds-marquee">
  <div class="bds-marquee-bar">
    <p class="bds-tag mono">${operators.length} operator sites</p>
    <label class="bds-pause mono"><input type="checkbox"> <span class="bds-pause-off">Pause</span><span class="bds-pause-on">Play</span></label>
  </div>
  <div class="bds-marquee-window" tabindex="0" aria-label="Operator sites, scrollable">
    <ul class="bds-marquee-track">
      ${operators.map((o) => shot(o, false)).join('')}
      ${operators.map((o) => shot(o, true)).join('')}
    </ul>
  </div>
  <figcaption class="mono">White-label operator sites delivered while the library was being built. Each one tested how far the system could flex.</figcaption>
</figure>`;

const versions = [
  { v: 'V1.0', n: 84, note: 'It worked, but every new white label needed heavy manual rework.' },
  { v: 'V2.0', n: 68, note: "A first cut, prompted by Pick'em's complexity. Cleaner, still not scalable." },
  { v: 'V3.0', n: 44, note: 'A full semantic rebuild. Brand logic split from functional logic: operators onboard fast, nothing breaks.' },
];

const timeline = `
<figure class="bds bds-versions">
  <ol>
    ${versions.map((x) => `
    <li style="--n:${x.n}">
      <span class="bds-v mono">${x.v}</span>
      <span class="bds-count"><b>${x.n}</b> tokens</span>
      <span class="bds-bar" aria-hidden="true"><span></span></span>
      <p>${x.note}</p>
    </li>`).join('')}
  </ol>
  <figcaption class="mono">Tokens needed to style a white label, across three versions. Bars to scale.</figcaption>
</figure>`;

/* The V3 semantic layer, from Eduardo's token table. */
const tokens = [
  ['surface', 'surface/page', 'neutral-dark/100', 'Base surface, the primary background layer'],
  ['surface', 'surface/layer-1', 'neutral-dark/200', 'Slightly lighter: cards and containers'],
  ['surface', 'surface/layer-2', 'neutral-dark/300', 'Floating elements and modal backgrounds'],
  ['surface', 'surface/overlay', 'overlay-black/100', 'Scrims and backdrop overlays'],
  ['surface', 'surface/accent', 'main-dark/300', 'Brand accent surface'],
  ['surface', 'surface/inverse', 'neutral-dark/1100', 'High-contrast inverse background'],
  ['content', 'content/primary', 'neutral-dark/1200', 'Primary text and icons, highest contrast'],
  ['content', 'content/secondary', 'neutral-dark/1100', 'Secondary labels and metadata'],
  ['content', 'content/subtle', 'neutral-dark/1000', 'Subtle text: disabled and decorative'],
  ['content', 'content/on-action', 'neutral-dark/1200', 'Text and icons on action surfaces'],
  ['content', 'content/inverse', 'neutral-dark/100', 'Text on inverse or light backgrounds'],
  ['action', 'action/primary', 'main-dark/800', 'Primary CTA, the single most important action'],
  ['action', 'action/secondary', 'main-dark/alpha/300', 'Supporting action, lower visual weight'],
  ['action', 'action/neutral', 'overlay-white/300', 'Neutral actions on dark surfaces'],
  ['action', 'action/disabled', 'neutral-dark/800', 'Inactive and disabled actions'],
  ['state', 'state/layer-hover', 'overlay-white/200', 'Hover on dark surfaces'],
  ['state', 'state/layer-pressed', 'overlay-black/500', 'Pressed and active layer'],
  ['border', 'border/default', 'overlay-white/800', 'Standard structural border'],
  ['border', 'border/subtle', 'overlay-white/200', 'Quieter container border'],
  ['border', 'border/active', 'main-dark/800', 'Selected or active component'],
  ['border', 'border/focus', 'main-dark/alpha/400', 'Keyboard focus ring'],
  ['status', 'status/critical-fg', 'red-dark/800', 'Error and destructive text'],
  ['status', 'status/critical-bg', 'red-dark/400', 'Error container background'],
  ['status', 'status/success-fg', 'green-dark/1100', 'Success and confirmation text'],
  ['status', 'status/success-bg', 'green-dark/800', 'Success container background'],
  ['status', 'status/warning-fg', 'yellow-dark/1100', 'Warning and caution text'],
  ['status', 'status/warning-bg', 'yellow-dark/alpha/300', 'Warning container background'],
];
const groups = ['all', 'surface', 'content', 'action', 'state', 'border', 'status'];
const cap = (s) => s[0].toUpperCase() + s.slice(1);

/* Filters are plain radio buttons: arrow keys move between them, and CSS
   (:has) hides the rows. No script needed. */
const tokenTable = `
<figure class="bds bds-tokens">
  <fieldset class="bds-filters">
    <legend class="bds-tag mono">Filter the V3 semantic layer</legend>
    ${groups.map((g) => `
    <label><input type="radio" name="bds-group" value="${g}"${g === 'all' ? ' checked' : ''}><span>${cap(g)}${g === 'all' ? ` <i class="mono">${tokens.length}</i>` : ''}</span></label>`).join('')}
  </fieldset>
  <div class="bds-table-wrap" tabindex="0" aria-label="Semantic tokens table, scrollable">
    <table>
      <thead><tr><th scope="col" class="mono">Semantic token</th><th scope="col" class="mono">Maps to</th><th scope="col" class="mono">Used for</th></tr></thead>
      <tbody>
        ${tokens.map(([g, name, ref, use]) => `<tr data-g="${g}"><th scope="row"><code>${name}</code></th><td><code>${ref}</code></td><td>${use}</td></tr>`).join('')}
      </tbody>
    </table>
  </div>
  <figcaption class="mono">${tokens.length} semantic tokens in the V3 layer, each pointing at one primitive.</figcaption>
</figure>`;

/* One token traced from primitive to product: Eduardo's documented example. */
const tracer = `
<figure class="bds bds-trace">
  <ol>
    <li><span class="bds-tag mono">Radix scale</span><span class="bds-swatch" aria-hidden="true"></span><strong>Step 800</strong><code>Colors/Purple/8</code></li>
    <li><span class="bds-tag mono">Primitive</span><span class="bds-swatch" aria-hidden="true"></span><strong>Colors/Purple/8</strong><code>#7c3aed</code></li>
    <li class="is-semantic"><span class="bds-tag mono">Semantic token</span><span class="bds-swatch" aria-hidden="true"></span><strong>action/primary</strong><code>main-dark/800</code></li>
  </ol>
  <div class="bds-used">
    <span class="bds-tag mono">Used in</span>
    <ul><li>CTA buttons</li><li>Active nav item</li><li>Selected state</li><li>Toggle on</li></ul>
  </div>
  <figcaption class="mono">One token, traced. An operator swaps the primitive; every component that says action/primary follows.</figcaption>
</figure>`;

/* ---------------------------------------------------------------- page */

const belloa = {
  summary: "A multi-brand design system for WA Technology's sportsbook, casino and fantasy products. It started as an audit of a post-merger patchwork and now sits under white-label sites for 15+ operators.",
  role: 'Product Design Manager',
  year: 'Ongoing',
  team: '3 designers, 2 PMs, 3 engineers',
  platform: 'Design system, B2B iGaming',
  scope: 'Audit, Radix foundation, token architecture, and a Figma library that mirrors React 1:1',
  styles: 'css/cases/belloa-design-system.css',

  cover: {
    src: `${MEDIA}/components.webp`,
    alt: 'A spread of Belloa components: Radix colour scales, casino and sports navigation, a registration form, deposit and balance cards, bet slips and a casino lobby.',
    width: 1600,
    height: 900,
    caption: 'A slice of the library: colour scales, navigation, account, payments, casino and bet slip components.',
  },

  sections: [
    {
      type: 'stats',
      items: [
        { value: '84 → 44', label: 'Tokens to style a white label, V1 to V3' },
        { value: '15+', label: 'Operators onboarded on the system' },
        { value: '1:1', label: 'Figma components to React' },
      ],
    },
    {
      type: 'text',
      heading: 'Context',
      anchor: 'context',
      toc: 'Context',
      lead: 'WA Technology sells white-label iGaming: sportsbook, casino, lottery and fantasy templates that operators rebrand as their own.',
      body: [
        'A run of mergers had left the product as a patchwork. Each acquired platform arrived with its own stack and its own legacy components, and often with no design files at all.',
      ],
    },
    {
      type: 'list',
      heading: 'The problem',
      anchor: 'problem',
      toc: 'Problem',
      items: [
        { title: 'No source files', body: 'Our three designers were editing live screens scraped with plugins, because the originals did not exist.' },
        { title: 'Verticals in isolation', body: 'Each vertical had its own developers on its own legacy library, with no shared standards between them.' },
        { title: 'A structural fault', body: 'The visual mess was real, but it sat on a structural one. The foundation had to be fixed before anything built on it could last.' },
      ],
    },
    { type: 'html', wide: true, html: beforeAfter },
    {
      type: 'text',
      heading: 'Audit first',
      body: [
        'We began by mapping what existed. The audit covered every front end under the WA umbrella: components, headers, footers, interaction patterns, and the logic each team had duplicated. From it we rebuilt the live products as a base set of Figma components, so the system started from what was actually shipping rather than a blank file.',
        'We also traced where the verticals met, especially fantasy games embedded as iFrames inside the sportsbook and casino, so the new architecture would hold across the whole stack.',
      ],
    },
    {
      type: 'text',
      heading: 'Building on Radix',
      anchor: 'radix',
      toc: 'Radix',
      lead: 'We chose not to build primitives from scratch.',
      body: [
        'Radix UI gives unstyled, accessible React primitives that follow ARIA practice. We could put the iGaming styling on top without rebuilding accessibility or fighting the browser.',
        'That removed a whole class of problems. Every WA product and every white-label client inherited the same accessible base from the first release.',
      ],
    },
    { type: 'html', wide: true, html: radixTree },
    {
      type: 'text',
      heading: "Pick'em as the test bed",
      body: [
        "While the audit ran, the team was designing Pick'em, a fantasy product with no legacy to work around. That made it the right place to try the new library: every Belloa decision was tested in Pick'em as it was made.",
        "It worked well enough that Pick'em became the internal reference for how every other vertical should be built. <a href=\"#/work/pickem\">Read the Pick'em case study</a>.",
      ],
    },
    {
      type: 'text',
      heading: 'Shipping while building',
      body: [
        'The business could not pause while we fixed the foundation. We ran two tracks: new white-label projects went out alongside the library work, and every new operator became a live test of how far the system could flex.',
      ],
    },
    { type: 'html', wide: true, html: marquee },
    {
      type: 'text',
      heading: 'Three token architectures',
      anchor: 'tokens',
      toc: 'Tokens',
      lead: 'The token set went through three versions as the platform grew up and engineering moved to React.',
      body: [],
    },
    { type: 'html', wide: false, html: timeline },
    {
      type: 'text',
      heading: 'How V3 works',
      body: [
        'V3 runs in tiers. Radix primitives map to semantic tokens, and semantic tokens drive themed components. Brand decisions live apart from functional ones, so a new operator is onboarded without touching the foundations.',
      ],
    },
    { type: 'html', wide: false, html: tracer },
    { type: 'html', wide: false, html: tokenTable },
    {
      type: 'text',
      heading: 'Decoupling',
      anchor: 'decoupling',
      toc: 'Decoupling',
      body: [
        "Engineering's Decoupling project pulled every interface module out of the legacy architecture and rebuilt it in React. For design, it was the moment we had been waiting for.",
        'We rebuilt every Figma component from scratch to mirror the React architecture one to one. For the first time, complex modules such as headers, footers and navigation blocks could have proper variants, without legacy CSS fighting each change.',
      ],
    },
    {
      type: 'image',
      size: 'wide',
      src: `${MEDIA}/sportsbook-mobile.webp`,
      alt: 'The WA sportsbook template on a phone, showing Prematch, Live and Casino tabs, sport filters and a Popular Combinations bet card, next to the WA Technology and Belloa Design System wordmarks.',
      width: 1600,
      height: 900,
      caption: 'The WA sportsbook template on mobile.',
    },
    {
      type: 'list',
      heading: 'Impact',
      anchor: 'impact',
      toc: 'Impact',
      items: [
        { title: 'One language', body: 'A fragmented post-merger estate now shares one product design language.' },
        { title: '84 to 44 tokens', body: 'The leaner semantic layer sped up white-label onboarding across 15+ operators worldwide.' },
        { title: 'Figma mirrors React', body: 'Components match the React architecture one to one, which removed a whole class of QA errors.' },
        { title: 'A proactive team', body: 'Design moved from scraping screens to setting direction for the products.' },
      ],
    },
    {
      type: 'text',
      heading: "What's next",
      body: [
        'Belloa is still moving. Token documentation in Storybook and Supernova is under way. A system that began as an audit of broken screens now runs white-label platforms across Europe, Brazil and beyond.',
        '[TODO] One or two lines on what you learned, or what you would do differently.',
      ],
    },
  ],
};

export default belloa;
