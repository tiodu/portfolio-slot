/*
 * One place for everything a machine reads about the site: page titles,
 * descriptions, share images, and who Eduardo is. build.mjs turns this
 * into head tags, JSON-LD, llms.txt and the sitemap.
 *
 * Rule: only facts already on the site. Case study copy is not repeated
 * here, it comes from public/instrument/js/content.js and content/<slug>.js.
 */

/* Where the site lives. Share images and canonical links must be absolute,
   so previews point at the real site too. SITE_URL overrides it. */
export const ORIGIN = (process.env.SITE_URL ?? "https://www.eduardodesouza.me").replace(/\/$/, "");
export const BASE = `${ORIGIN}/instrument`;
/* The address a file is served at. next.config.ts holds the matching rewrites. */
const named = { "home.html": "/", "resources.html": "/links" };
export const pathOf = (file) => named[file] ?? `/${file.replace(/\.html$/, "")}`;
export const urlOf = (file) => ORIGIN + pathOf(file);
export const HOME = urlOf("home.html");

export const person = {
  name: "Eduardo de Souza",
  role: "Senior Product Designer",
  employer: "Poligon",
  location: "Ireland / Remote Europe",
  // Career figures, for the case study .md files. The same ones are typed in home.html and about.html: change all three.
  proof: "Across all his work at WA Technology, not this project alone: launched with 20+ operator brands, 7M+ players reached.",
  // The home page intro (home.html): change both.
  bio: "I design and code real-time interfaces and API-driven design systems, mostly in iGaming. I build AI agent skills for Claude Code and Figma to take work straight from concept to working code.",
  previously: "Product Design Manager at WA Technology and at FIM",
  profiles: [
    ["X", "https://x.com/tiodu"],
    ["GitHub", "https://github.com/tiodu"],
    ["LinkedIn", "https://www.linkedin.com/in/eduardo-freire-de-souza-74643231/"],
  ],
  topics: ["Product design", "iGaming", "Sportsbook UX", "Casino UX", "Fantasy sports", "Design systems"],
};

/* card: what the share image says, and which cabinet it shows (day or night).
   Case studies get theirs from content.js: their title and their cover. */
export const pages = [
  {
    id: "home",
    file: "home.html",
    title: `${person.name}, senior product designer`,
    description: person.bio,
    // Proves to Google Search Console that the site is Eduardo's. Keep it: removing it ends his access.
    googleVerification: "yR6K1RszDyuwgBb2xGXTbqvDhU_t5O0HFy6uHYzvNbI",
    card: { title: person.name, note: "Senior Product Designer in iGaming", look: "day" },
  },
  {
    id: "about",
    file: "about.html",
    schema: "AboutPage",
    title: `About ${person.name}, Senior Product Designer`,
    description: "Product designer in iGaming across sportsbook, casino and fantasy. Now at Poligon, previously Product Design Manager at WA Technology.",
    card: { title: "About me", note: "Senior Product Designer in iGaming, across sportsbook, casino and fantasy", look: "day" },
  },
  {
    id: "skills",
    file: "skills.html",
    title: `Skills, ${person.name}`,
    description: "Claude Code skills written and used by Eduardo de Souza. Plain files that teach an agent how a project works.",
    card: { title: "Skills", note: "Plain files that teach an agent how a project works", look: "night" },
  },
  {
    id: "resources",
    file: "resources.html",
    title: `Links, ${person.name}`,
    description: "Links Eduardo de Souza keeps coming back to: design engineering articles, design systems, inspiration, tools, portfolios and agent skills.",
    card: { title: "Links", note: "The ones I keep coming back to", look: "night" },
  },
];
