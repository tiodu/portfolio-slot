/*
 * All site copy for the case studies, as plain data.
 * Rule: only facts Eduardo has stated. Anything else is a visible [TODO].
 * Source: Eduardo's live-site copy, 25 Nov 2026 (project doc case-study-content).
 *
 * One list, two uses. Every study gets a case page and a row in All work.
 * Studies marked `machine: true` also go on the reels, up to MAX_REELS.
 * The reel count is derived from this list, never hard-coded.
 *
 * Media: `cover` is the work-list thumbnail and the case hero; `images` are
 * the slots on the case page (the first three also form the strip near the
 * top). Paths are relative to index.html, e.g. 'media/<slug>/01.webp'. Null
 * renders a placeholder. See media/README.md for sizes and ffmpeg commands.
 */

export const TODO = '[TODO]';

const list = [
  {
    machine: true,
    slug: 'pickem',
    title: "WA Fantasy Pick'em",
    reelLabel: "PICK'EM",
    summary: 'Designed the end-to-end UX for a real-money fantasy sports platform serving B2B operators globally.',
    role: 'Product Design Manager',
    year: '2024',
    team: '3 designers, 1 PM, 6 engineers, over 9 months',
    platform: 'Fantasy product',
    scope: 'Full product lifecycle, from UX direction and design system architecture to internal playtesting and iteration',
    known: null,
    awards: true,
    cover: { poster: null, clip: null, alt: null },
    images: [
      { src: null, clip: null, alt: null, caption: "Pick'em general navigation" },
      { src: null, clip: null, alt: null, caption: 'Competitive benchmarking: DraftKings and PrizePicks references' },
      { src: null, clip: null, alt: null, caption: 'Default and operator-themed views, side by side' },
    ],
  },
  {
    machine: true,
    slug: 'belloa-design-system',
    title: 'WA Belloa Design System',
    reelLabel: 'DESIGN SYSTEM',
    summary: "Built and scaled a multi-brand design system powering sportsbook, casino, and fantasy products across WA Technology's operator portfolio.",
    role: 'Product Design Manager',
    year: 'Ongoing',
    team: '3 designers, 2 PMs, 3 engineers',
    platform: 'Design system',
    scope: 'Audit, token architecture and component library across sportsbook, casino, lottery and fantasy',
    known: null,
    cover: { poster: null, clip: null, alt: null },
    images: [
      { src: null, clip: null, alt: null, caption: 'Before and after: isolated verticals to one system' },
      { src: null, clip: null, alt: null, caption: 'Radix primitives to semantic tokens to components' },
      { src: null, clip: null, alt: null, caption: 'Token explorer' },
    ],
  },
  {
    machine: true,
    slug: 'free-to-play',
    title: 'Free to Play Fantasy Games Library',
    reelLabel: 'FREE TO PLAY',
    summary: 'Designed a library of free-to-play fantasy formats for B2B operators, including Player Reveals and Predict 6, enabling rapid deployment of retention-focused game experiences across sportsbook platforms globally.',
    role: 'Product Design Manager',
    year: '2024',
    team: '2 designers, 1 PM, 4 engineers, over 6 months',
    platform: 'Fantasy product',
    scope: 'Two game formats, Player Reveals and Predict 6, and the shared components behind them',
    known: null,
    cover: { poster: null, clip: null, alt: null },
    images: [
      { src: null, clip: null, alt: null, caption: 'Player Reveals, card selection' },
      { src: null, clip: null, alt: null, caption: 'Design language: dark surfaces and athlete photography' },
      { src: null, clip: null, alt: null, caption: 'Predict 6, fixtures and leaderboard' },
    ],
  },
  {
    machine: true,
    slug: 'road-ready',
    title: 'RoadReady',
    reelLabel: 'ROADREADY',
    summary: 'End-to-end brand identity and product design for a driving test preparation app, from naming and visual identity through to UX and launch.',
    role: 'Branding and Product Design Lead',
    year: '2024',
    team: '1 designer, 1 engineer, 2 stakeholders, over 3 months',
    platform: 'Brand and product',
    scope: 'Brand identity, information architecture, a lean design system and handoff to a Vue.js build',
    known: null,
    cover: { poster: null, clip: null, alt: null },
    images: [
      { src: null, clip: null, alt: null, caption: 'RoadReady brand and logo' },
      { src: null, clip: null, alt: null, caption: 'Brand guidelines, 17 pages' },
      { src: null, clip: null, alt: null, caption: 'Search-to-book flow' },
    ],
  },
];

export const studies = list.map((s, i) => ({ ...s, n: String(i + 1).padStart(2, '0') }));

/* The machine: 4 to 6 studies reads best (fewer feels empty, more and the
   lamps crowd). The reels have 8 cells, so 8 is the hard limit. */
export const MAX_REELS = 6;
const onMachine = studies.map((s, i) => (s.machine ? i : -1)).filter((i) => i >= 0).slice(0, MAX_REELS);
export const reelStudies = onMachine.map((i) => studies[i]);
export const slotOf = (studyIndex) => onMachine.indexOf(studyIndex);
export const studyAtSlot = (slot) => onMachine[slot];
/* The next study a pull lands after this one. From a study that is not on
   the machine, the first one. */
export const nextOnMachine = (studyIndex) => onMachine[(slotOf(studyIndex) + 1) % onMachine.length];

if (/^(localhost|127\.0\.0\.1)$/.test(location.hostname) && (reelStudies.length < 4 || reelStudies.length > 6)) {
  console.warn(`The machine has ${reelStudies.length} studies. It reads best with 4 to 6.`);
}

export const awards = [
  { title: 'Sports Provider of the Year', by: 'AffPapa', year: '2024' },
];

export const bySlug = (slug) => studies.findIndex((s) => s.slug === slug);
