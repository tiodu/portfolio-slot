/*
 * One place for everything a machine reads about the site: page titles,
 * descriptions, share images, and who Eduardo is. build.mjs turns this
 * into head tags, JSON-LD, llms.txt and the sitemap.
 *
 * Rule: only facts already on the site. Case study copy is not repeated
 * here, it comes from public/instrument/js/content.js and content/<slug>.js.
 */

/* Where the site lives. Share images and canonical links must be absolute,
   so this is the one line to change at launch (or set SITE_URL in Vercel). */
export const ORIGIN = (process.env.SITE_URL ?? "https://portfolio-slot.vercel.app").replace(/\/$/, "");
export const BASE = `${ORIGIN}/instrument`;

export const person = {
  name: "Eduardo de Souza",
  role: "Senior Product Designer",
  employer: "Poligon",
  location: "Ireland / Remote Europe",
  // The home page intro, minus its struck-through "gambling": change both.
  bio: "I design and code real-time interfaces and API-driven design systems, mostly in iGaming. I build AI agent skills for Claude Code and Figma to take work straight from concept to working code.",
  previously: "Product Design Manager at WA Technology and at FIM",
  profiles: [
    ["X", "https://x.com/tiodu"],
    ["GitHub", "https://github.com/tiodu"],
    ["LinkedIn", "https://www.linkedin.com/in/eduardo-freire-de-souza-74643231/"],
  ],
  topics: ["Product design", "iGaming", "Sportsbook UX", "Casino UX", "Fantasy sports", "Design systems"],
};

/* card: what the share image says. faces: what its reels show. */
export const pages = [
  {
    id: "home",
    file: "home.html",
    title: `${person.name}, senior product designer`,
    imageAlt: "I design and code real-time interfaces and API-driven design systems. Eduardo de Souza, Senior Product Designer.",
    description: person.bio,
    card: { title: "Turning fragmented interfaces into coded, API-driven design systems", note: "Every pull lands a case study.", faces: ["01", "02", "03"] },
  },
  {
    id: "about",
    file: "about.html",
    schema: "AboutPage",
    title: `About ${person.name}, Senior Product Designer`,
    description: "Product designer in iGaming across sportsbook, casino and fantasy. Now at Poligon, previously Product Design Manager at WA Technology.",
    card: { title: "About me", note: "Product designer in iGaming, across sportsbook, casino and fantasy.", faces: ["E", "D", "S"] },
  },
  {
    id: "skills",
    file: "skills.html",
    title: `Skills, ${person.name}`,
    description: "Claude Code skills written and used by Eduardo de Souza. Plain files that teach an agent how a project works.",
    card: { title: "Skills", note: "Claude Code skills: plain files that teach an agent how a project works.", faces: ["/"] },
  },
  {
    id: "resources",
    file: "resources.html",
    title: `Resources, ${person.name}`,
    description: "Links Eduardo de Souza keeps coming back to: agent skills, portfolios and tools.",
    card: { title: "Resources", note: "Links I keep coming back to, in lists.", faces: ["↗"] },
  },
];
