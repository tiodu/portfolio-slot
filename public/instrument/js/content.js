/*
 * All site copy for the case studies, as plain data.
 * Rule: only facts Eduardo has stated. Anything else is a visible [TODO].
 * Source: Eduardo's live-site copy, 25 Nov 2026 (project doc case-study-content).
 * The machine has four studies: the reels are built from eight cells, the
 * four studies twice. Changing the count means changing the reel geometry.
 * cover: the still under the live cover in the grid view (js/covers/), its last frame
 * (16:10, 1120 x 700, webp). square: one simple detail for the list view,
 * shown at 44 px (176 x 176, webp). Optional: without them the list shows
 * the study's numeral instead.
 * searchTitle: the page's name in search results and the browser tab, where
 * nobody has seen the site yet. It says what the thing is.
 */

export const TODO = '[TODO]';

export const studies = [
  {
    n: '01',
    slug: 'pickem',
    cover: 'media/covers/pickem.webp',
    square: 'media/covers/pickem-square.webp',
    title: "Pick'em",
    searchTitle: "Pick'em fantasy sports game",
    reelLabel: "PICK'EM",
    summary: 'Designed the end-to-end UX for a real-money fantasy sports platform serving B2B operators globally.',
    role: 'Product Design Manager',
    year: '2024 to 2026',
    team: '3 designers, 1 PM, 6 engineers, over 9 months',
    platform: 'Fantasy acquisition game',
    scope: 'Full product lifecycle, from UX direction and design system architecture to internal playtesting and iteration',
    known: null,
    awards: true,
    images: ["Pick'em general navigation", 'Competitive benchmarking: DraftKings and PrizePicks references', 'Default and operator-themed views, side by side'],
  },
  {
    n: '02',
    slug: 'igaming-design-system',
    cover: 'media/covers/igaming-design-system.webp',
    square: 'media/covers/igaming-design-system-square.webp',
    title: 'iGaming Design System',
    searchTitle: 'iGaming design system',
    reelLabel: 'DESIGN SYSTEM',
    summary: "One design system for sportsbook, casino and fantasy. A screen is designed once, then takes on any operator's brand.",
    role: 'Product Design Manager',
    year: 'Ongoing',
    team: '3 designers, 2 PMs, 3 engineers',
    platform: 'Multi-brand tokens and components',
    scope: 'Colour tokens and shared component patterns',
    known: null,
    images: ['Before and after: isolated verticals to one system', 'Radix primitives to semantic tokens to components', 'Token explorer'],
  },
  {
    n: '03',
    slug: 'sportsbook',
    cover: 'media/covers/sportsbook.webp',
    square: 'media/covers/sportsbook-square.webp',
    title: 'Sportsbook redesign',
    searchTitle: 'Mobile sportsbook redesign',
    reelLabel: 'SPORTSBOOK',
    summary: 'A sportsbook template for betting operators, built around live betting on a phone.',
    role: 'Product Design Manager',
    year: '2026',
    team: TODO,
    platform: 'Mobile-first live betting template',
    scope: 'Home, in-play, match page, betslip and My Bets',
    known: null,
    images: [],
  },
  {
    n: '04',
    slug: 'casino',
    cover: 'media/covers/casino.webp',
    square: 'media/covers/casino-square.webp',
    title: 'Casino redesign',
    searchTitle: 'Casino lobby redesign',
    reelLabel: 'CASINO',
    summary: 'A casino lobby made of widgets. Operators can rearrange it in a back office our team built, without waiting for a developer.',
    role: 'Product Design Manager',
    year: '2026',
    team: '2 designers, 1 product owner, 1 developer',
    platform: 'Widget-based operator lobby',
    scope: "Lobby widgets, search and filters, themed for each operator's brand",
    known: null,
    images: ['Lobby widgets', 'The lobby in two brand themes', 'Casino and sportsbook search'],
  },
];

export const awards = [
  { title: 'Sports Provider of the Year', by: 'AffPapa', year: '2024' },
];

/* A case study's <title>. The build and the home page both use it. */
export const pageTitle = (s) => `${s.searchTitle ?? s.title}: UX case study, Eduardo de Souza`;

export const bySlug = (slug) => studies.findIndex((s) => s.slug === slug);
