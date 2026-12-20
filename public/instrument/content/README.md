# Case study detail files

One file per case: `content/<slug>.js`. The case page loads it on start and
renders its blocks; a case without a file keeps the skeleton template with
visible `[TODO]`s. Summary data for the machine and the work list (number,
slug, reel label) stays in `js/content.js`.

```js
const study = {
  // Optional overrides of js/content.js
  title, summary, role, year, team, platform, scope,
  links: [{ href, label }],                 // optional, under the hero
  styles: 'css/cases/<slug>.css',          // optional, injected once
  cover: { src, alt, caption?, width?, height? },
  sections: [
    { type: 'text', heading, lead?, body: ['paragraph', ...] },
    { type: 'image', src, alt, caption?, size: 'full' | 'wide' | 'column', frame?: 'phone' },
    { type: 'pair', items: [{ src, alt, caption? }, { ... }] },
    { type: 'video', src, poster, alt, caption?, size },  // muted loop, on-screen only, never under reduced motion
    { type: 'gallery', heading?, items: [{ src, alt, caption? }], cols: 2 | 3 | 4 }, // 2 cols on phones
    { type: 'list', heading, lead?, items: [{ title, body }] },
    { type: 'stats', heading?, items: [{ value, label }] }, // stated facts only
    { type: 'quote', text, by? },
    { type: 'html', html, wide? },                         // raw block for diagrams
  ],
};
export default study;   // named first: lint flags anonymous default exports
```

Rules: copy may hold inline HTML. Any literal `[TODO]` renders as the badge.
Never invent facts, metrics or results. Media paths are relative to
`/instrument/` (for example `media/pickem/cover.webp`). Cross-link a case
with `#/work/<slug>`.

Media: `media/<slug>/`, WebP, 1600 px wide at most, 200 KB or less each.
Give `width` and `height` so the page does not jump while images load.
Clips: MP4 or WebM, no audio, 8 s or less, 1.5 MB or less, with a poster.
