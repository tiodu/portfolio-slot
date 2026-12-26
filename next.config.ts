import { readdirSync } from "node:fs";
import type { NextConfig } from "next";

/* The address visitors see, and the file behind it. */
const pages = Object.entries({
  "/": "/instrument/home.html",
  "/about": "/instrument/about.html",
  "/skills": "/instrument/skills.html",
  "/links": "/instrument/resources.html",
});

/* The case studies, from the pages scripts/site/build.mjs has just written.
   Named one by one because the old Next.js pages also live under /work. */
const cases = readdirSync("public/instrument/work").filter((f) => f.endsWith(".html")).map((f) => f.replace(".html", "")).join("|");

/* Addresses from the previous portfolio, so links people saved keep working.
   All temporary: a permanent redirect is remembered by browsers, and would
   get in the way of a rollback. */
const oldAddresses = Object.entries({
  "/info": "/about",
  "/articles": `/#writing`,
  "/projects/wa-fantasy-pickem": "/work/pickem",
  "/projects/free-to-play": "/work/pickem",
  "/projects/wa-belloa-design-system": "/work/belloa-design-system",
  "/projects/belloa-back-office-redesign": `/#more-belloa-back-office`,
  "/projects/road-ready": `/#more-road-ready`,
  "/projects/wa-fantasy-back-office": `/#work`,
  "/eduardo_de_souza_cv2026_designed.pdf": "/instrument/eduardo-de-souza-cv.pdf",
}).map(([source, destination]) => ({ source, destination, permanent: false }));

const noindex = [{ key: "X-Robots-Tag", value: "noindex, nofollow" }];

const nextConfig: NextConfig = {
  // The 404 page ships its own <html>, without the old app's header.
  experimental: { globalNotFound: true },

  // The pages in public/instrument/ are served at short addresses and the
  // address bar stays clean. Their relative paths still resolve because of
  // the <base> in each head. beforeFiles, because the old Next.js app, kept
  // as history, would answer / and /work/pickem first.
  async rewrites() {
    return {
      beforeFiles: [
        ...pages.map(([source, destination]) => ({ source, destination })),
        { source: `/work/:slug(${cases})`, destination: "/instrument/work/:slug.html" },
        { source: "/articles/:slug", destination: "/instrument/articles/:slug.html" },
      ],
      afterFiles: [],
      fallback: [],
    };
  },

  async redirects() {
    return [
      // Free to Play is now part of the Pick'em page.
      { source: "/instrument/work/free-to-play.html", destination: "/work/pickem", permanent: false },
      // RoadReady moved off the machine, to More work on the home page.
      { source: "/instrument/work/road-ready.html", destination: "/#more-road-ready", permanent: false },
      // The addresses until 26 Dec 2026. Browsers carry any #part over.
      ...pages.map(([destination, source]) => ({ source, destination, permanent: false })),
      { source: "/instrument/work/:slug.html", destination: "/work/:slug", permanent: false },
      { source: "/instrument/articles/:slug.html", destination: "/articles/:slug", permanent: false },
      ...oldAddresses,
    ];
  },

  // Keep search engines out of previews and portfolio-slot.vercel.app.
  // On the main domain the header is not sent, so nothing blocks indexing.
  async headers() {
    return [
      {
        source: "/:path*",
        missing: [{ type: "host", value: "(www\\.)?eduardodesouza\\.me" }],
        headers: noindex,
      },
      // Prototypes and the old Next.js case pages stay out of search everywhere.
      { source: `/work/:slug((?!(?:${cases})$).*)`, headers: noindex },
      { source: "/instrument/:page(index|poc).html", headers: noindex },
    ];
  },
};

export default nextConfig;
