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
  role: "Product Designer",
  employer: "Poligon",
  location: "Ireland / Remote Europe",
  bio: "Lead product designer at Poligon, previously at WA Technology and FIM. I design sportsbook, casino and fantasy iGaming products, using player psychology, strong visuals and commercial sense to grow revenue for operators.",
  previously: "Product Design Manager at WA Technology and at FIM",
  profiles: [
    ["X", "https://x.com/tiodu"],
    ["GitHub", "https://github.com/tiodu"],
    ["LinkedIn", "https://www.linkedin.com/in/eduardo-de-souza-74643231/"],
  ],
  topics: ["Product design", "iGaming", "Sportsbook UX", "Casino UX", "Fantasy sports", "Design systems"],
};

/* card: what the share image says. faces: what its reels show. */
export const pages = [
  {
    id: "home",
    file: "home.html",
    title: `${person.name}, product designer`,
    description: "Lead product designer at Poligon. I design sportsbook, casino and fantasy iGaming products, and grow revenue for operators.",
    card: { title: "I design sportsbook, casino and fantasy iGaming products", note: "Every pull lands a case study.", faces: ["01", "02", "03"] },
  },
  {
    id: "skills",
    file: "skills.html",
    title: `Skills, ${person.name}`,
    description: "Claude Code skills Eduardo de Souza has written, and the ones he uses: plain files that teach an agent how a project works.",
    card: { title: "Skills", note: "Claude Code skills: plain files that teach an agent how a project works.", faces: ["/"] },
  },
  {
    id: "resources",
    file: "resources.html",
    title: `Resources, ${person.name}`,
    description: "Links Eduardo de Souza keeps coming back to, in lists: agent skills, portfolios, tools and more.",
    card: { title: "Resources", note: "Links I keep coming back to, in lists.", faces: ["↗"] },
  },
];
