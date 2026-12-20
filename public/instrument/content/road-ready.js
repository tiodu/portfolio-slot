/*
 * RoadReady case study.
 * Eduardo owns this copy: edit freely. Facts come from his live case study
 * (eduardodesouza.me/projects/road-ready). Anything not stated there is [TODO].
 * Media lives in media/road-ready/ (WebP, compressed from the live site).
 */

const M = 'media/road-ready/';

const roadReady = {
  summary: 'A trust-first marketplace for Irish learner drivers and their instructors. I led the brand and the product design, from the first logo sketch to a Vue.js build that went live in three months.',
  role: 'Branding and Product Design Lead',
  year: '2024',
  team: '1 designer, 1 engineer, 2 stakeholders, over 3 months',
  platform: 'Web marketplace, mobile first',
  scope: 'Brand identity, research, information architecture, a lean component library and handoff to a Vue.js build',
  links: [{ href: 'https://getmeroadready.ie/', label: 'View live: getmeroadready.ie' }],

  cover: {
    src: `${M}cover.webp`, width: 1400, height: 936,
    alt: 'RoadReady on desktop and phone: the learner landing page, with a hero, a search bar and the three steps of how it works.',
    caption: 'The learner side of RoadReady, desktop and mobile.',
  },

  sections: [
    {
      type: 'stats',
      items: [
        { value: '3', label: 'Months from blank page to launch' },
        { value: '17', label: 'Pages of brand guidelines' },
        { value: '1', label: 'Engineer, building in Vue.js from my Figma library' },
        { value: 'Live', label: 'Still running at getmeroadready.ie' },
      ],
    },
    {
      type: 'text',
      heading: 'Context',
      anchor: 'context',
      toc: 'Context',
      lead: 'Learning to drive in Ireland still ran on word of mouth and phone calls.',
      body: [
        'There was no transparent pricing, no verified reviews and no easy way for a learner to find and book an instructor. The gap was obvious, and nobody had built a modern, trust-first product for it.',
        'The brief was a peer-to-peer marketplace where learners and instructors deal with each other directly. No school in the middle, no friction, and both sides own the relationship.',
      ],
    },
    {
      type: 'image',
      src: `${M}market-landscape.webp`, width: 700, height: 468,
      alt: 'A board of similar businesses: Driving-Tests.org, Superprof and GoRoadie, with screenshots of their home pages.',
      caption: 'Similar businesses we looked at before drawing anything: Driving-Tests.org, Superprof and GoRoadie.',
      size: 'column',
    },
    {
      type: 'list',
      heading: 'Research',
      anchor: 'research',
      toc: 'Research',
      lead: 'A marketplace only works when both sides do, so we ran discovery interviews with both and mapped how they behave before drawing a single wireframe.',
      items: [
        { title: 'The learner', body: 'A digital native. Wants a mobile-first experience, clear prices and reviews they can believe. Trust decides the booking.' },
        { title: 'The instructor', body: 'An independent sole trader. Needs a light tool for schedule, payments and students, without the admin.' },
      ],
    },
    {
      type: 'text',
      heading: 'Brand identity',
      anchor: 'brand',
      toc: 'Brand',
      lead: 'The first logo had to go.',
      body: [
        'My first concept was a Roundabout R. It had energy and it fitted the subject, but it sat too close to Revolut\u2019s redesigned mark. For a product whose whole pitch is trust, looking like someone else was a risk we could not take, so I went back to research.',
        'The answer came from abstraction. I studied European road infrastructure and satnav interfaces, then turned the geometry of road mesh grids into a modular brand system. The mark, the patterns and the red, yellow and teal palette all come from the same pieces. Clean, distinctive and entirely ownable.',
        '[TODO] A sketch or two of the Roundabout R next to the final mark would make this section land.',
      ],
    },
    {
      type: 'pair',
      items: [
        { src: `${M}guide-wordmark.webp`, width: 1400, height: 787, alt: 'The roadReady wordmark set in Anro, with the font\u2019s alphabet below.', caption: 'Wordmark, set in Anro.' },
        { src: `${M}guide-logo-colours.webp`, width: 1400, height: 787, alt: 'The logo in primary and secondary colour variations: red, yellow and teal, on light backgrounds.', caption: 'Logo colour variations.' },
      ],
    },
    {
      type: 'image',
      src: `${M}guide-brand-patterns.webp`, width: 1400, height: 787,
      alt: 'Brand patterns: rounded road segments, a stacked R, stripes and a dotted grid, in teal, red and yellow.',
      caption: 'Patterns cut from the same road geometry as the mark.',
      size: 'column',
    },
    {
      type: 'text',
      heading: 'The guidelines',
      body: [
        'The full guidelines ran to 17 pages: logo, typography, colour, patterns and applications. Everything the engineer needed to build with confidence from day one.',
      ],
    },
    {
      type: 'gallery',
      cols: 3,
      items: [
        { src: `${M}guide-logo-protection.webp`, width: 1400, height: 787, alt: 'The logo with its protection area, in red, yellow and teal.', caption: 'Logo with protection' },
        { src: `${M}guide-primary-font.webp`, width: 1400, height: 787, alt: 'Gilroy, the primary typeface, with a sample alphabet.', caption: 'Primary font, Gilroy' },
        { src: `${M}guide-primary-colours.webp`, width: 1400, height: 787, alt: 'Three primary colour swatches: tomato red, sunflower yellow and verdigris teal.', caption: 'Primary colours' },
        { src: `${M}guide-support-colours.webp`, width: 1400, height: 787, alt: 'Support colours: two gradients from red and teal to yellow, plus off-white, charcoal and white.', caption: 'Support colours' },
        { src: `${M}guide-billboard.webp`, width: 1400, height: 787, alt: 'A street billboard reading \u201cThe safest way to get road Ready\u201d with the large R pattern.', caption: 'Billboard' },
        { src: `${M}guide-app-icon.webp`, width: 1400, height: 787, alt: 'Posters on a wall and the RoadReady app icon on a phone home screen.', caption: 'Posters and app icon' },
        { src: `${M}guide-social-phones.webp`, width: 1400, height: 787, alt: 'Two phones held in open hands showing social posts reading \u201cyou, ready for the road\u201d.', caption: 'Social' },
        { src: `${M}guide-merchandise.webp`, width: 1400, height: 787, alt: 'A T-shirt, notebook, cup, business cards and a folder in the RoadReady brand.', caption: 'Merchandise and stationery' },
      ],
    },
    {
      type: 'text',
      heading: 'Information architecture',
      anchor: 'ia',
      toc: 'Search to book',
      lead: 'One flow mattered most: search to book.',
      body: [
        'I drew the site map and low-fidelity wireframes alongside the brand work, and fixed the line between public and member-only content early so scope could not creep.',
        'A location-based suggestion dropdown lets a learner find an instructor without friction. With three months on the clock we skipped formal usability testing. Instead we leaned on heuristic review and patterns people already know, such as Calendly-style booking.',
      ],
    },
    {
      type: 'image',
      src: `${M}instructor-cards.webp`, width: 1062, height: 483,
      alt: 'Four instructor cards with a portrait, name, school or independent, car details, price per lesson, availability and a star rating.',
      caption: 'Instructor cards: everything a learner needs to trust someone before booking.',
      size: 'wide',
    },
    {
      type: 'gallery',
      heading: 'Search to book, on a phone',
      cols: 4,
      items: [
        { src: `${M}screen-instructor.webp`, width: 360, height: 980, alt: 'Instructor profile on mobile: photo, rating, bio, tags and a price per lesson with a Book lessons button.', caption: '1. Instructor profile' },
        { src: `${M}screen-booking.webp`, width: 360, height: 980, alt: 'Booking screen: pick a date and a time slot, then Continue.', caption: '2. Pick a time' },
        { src: `${M}screen-learner-panel.webp`, width: 360, height: 980, alt: 'Learner panel with a progress tracker, completed lessons and an upcoming lesson with pick-up address.', caption: '3. Learner panel' },
        { src: `${M}screen-requests.webp`, width: 360, height: 980, alt: 'Instructor view of new lesson requests, each with accept and confirmed states.', caption: '4. Instructor requests' },
      ],
    },
    {
      type: 'text',
      heading: 'Design system and handoff',
      anchor: 'handoff',
      toc: 'Handoff',
      body: [
        'I built a lean Figma component library shaped around the engineer\u2019s Vue.js build. Handoff fidelity came first: every component had a clear state, documented behaviour and a named token.',
        'Happy paths were annotated in high fidelity, covering the main actions and the key edge cases. Weekly sessions with the stakeholders kept the build honest, and the launch matched the spec.',
      ],
    },
    {
      type: 'list',
      heading: 'Outcome',
      anchor: 'outcome',
      toc: 'Outcome',
      items: [
        { title: 'Zero to one in three months', body: 'Brand, product and build shipped on time.' },
        { title: 'Live and running', body: 'At <a href="https://getmeroadready.ie/" rel="noopener">getmeroadready.ie</a>, connecting learner drivers with certified instructors across Ireland.' },
        { title: 'A full brand system', body: '17 pages of guidelines covering logo, typography, colour and patterns, plus the component library.' },
        { title: 'Handoff that held', body: 'Figma components mapped 1:1 to the Vue.js build, with no design review cycles needed after launch.' },
        { title: 'Usage since launch', body: '[TODO] Instructors signed up, lessons booked or any number you can share.' },
      ],
    },
    {
      type: 'quote',
      text: 'Constraints produce clarity.',
      by: 'What RoadReady taught me',
    },
    {
      type: 'text',
      body: [
        'Three months, one engineer, two stakeholders, and a product that launched on time, on spec, and is still running. Sometimes the best design process is a focused one.',
      ],
    },
  ],
};

export default roadReady;
