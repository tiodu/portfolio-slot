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

Colour: every case study has its own, light and dark, in `css/rooms.css`.
A new study needs an entry there (the notes at the top of the file say what else).

Media: `media/<slug>/`, WebP, 1600 px wide at most, 200 KB or less each.
Give `width` and `height` so the page does not jump while images load.
Clips: MP4 or WebM, no audio, 8 s or less, 1.5 MB or less, with a poster.

## The show layout

The structure for every case study from 22 Dec 2026: the reel number, one
business line, up to five key facts, a carousel of real screens, up to five
insights, and a hand-off for a recruiter's AI assistant. Little text, on the
home page's column. `pickem.js` is the reference. Set `layout: 'show'` and fill in:

```js
const study = {
  layout: 'show',
  title,                                    // short: "Pick'em"
  summary,                                  // plain text, about the business, two lines at most
  role, company, team, when,                // for the .md only; when is optional
  link: { href, label, note, sign, name },  // optional, the big button under the summary. sign: play (default) or docs; name is its label in the .md, "Demo" without one
  facts: [{ icon, label, value }],          // up to 5; icon: goal | live | role | brand | result
  shots: [                                  // the carousel, in order, strongest first
    { kind: 'image', src, width, height, alt, caption },
    { kind: 'video', src, poster, width, height, alt, caption },
    { kind: 'placeholder', width, height, alt, caption },   // caption holds [TODO]
  ],
  operator: { heading, text, widgets: [{ name, src, width, height }] },   // optional: up to 6 widgets to reorder, above the insights (js/views/operator.js)
  brand: { heading, text, start },          // optional: a match card in the Radix colour and neutral the visitor picks (js/views/brand-colour.js)
  results: { heading, metrics, note, items: [{ title, text }] },   // optional, above the insights: measured only
                                            // metrics: { value, label } or { label, from: { name, n }, to: { name, n }, unit } (js/views/metrics.js)
  insights: [{ title, text, link }],              // optional, up to 5: why it went this way. No full stop on title. link: { slug, label } points to another case study
  decision: { title, why, cost },           // optional, below the insights: one choice and its trade-off, taken from the story. Don't repeat an insight. No full stop on title
};
```

- Every shot is shown whole, at its own shape, with nothing around it. So
  export the full screen: no margins, no half screens, no close-ups. Twice
  the size it is shown, no placeholder text, and sums that add up.
- `phone: { src, width, height }` on an `image` is a version composed for
  narrow windows (about 3:4). Use it when a wide shot is too small to read.
- `stack: true` puts a wide shot under the one before it on a phone.
- Pages without a clip have no Pause button.
- Captions: 60 characters at most (two lines under a phone screen), the build fails over that.
- `alt` says what is on screen in full: the .md uses it as the description.
- The full story goes in `content/stories/<slug>.md`, at the repo's root:
  sections from `##` down, no title or key facts. The .md then carries it in
  place of the results, insights and decision. The page stays short.
- `npm run site` writes `work/<slug>.html` and `work/<slug>.md`. Never
  edit those two by hand.
- A fact, shot or insight with `[TODO]` in it, and every `placeholder`, stays
  in the content file as a reminder but is left out of the page and the .md.
  Replace the text or add the media and it appears.
- No code needed for a new study: one content file and its media.
