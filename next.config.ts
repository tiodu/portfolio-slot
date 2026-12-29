import { readdirSync } from "node:fs";
import type { NextConfig } from "next";

/* The address visitors see, and the file behind it. */
const pages = Object.entries({
  "/": "/instrument/home.html",
  "/about": "/instrument/about.html",
  "/skills": "/instrument/skills.html",
  "/links": "/instrument/resources.html",
  "/cv": "/instrument/eduardo-de-souza-cv.pdf",
});

/* The case studies, from the pages scripts/site/build.mjs has just written.
   Named one by one because the old Next.js pages also live under /work.
   Each has a .md twin for AI assistants, at the same address plus .md. */
const cases = readdirSync("public/instrument/work").filter((f) => f.endsWith(".html")).map((f) => f.replace(".html", "")).join("|");

/* Addresses from the previous portfolio, so links people saved keep working.
   Permanent since 29 Dec 2026: a temporary redirect tells search engines to
   keep listing the old address. Browsers remember these, so if the previous
   portfolio ever comes back, some visitors will still be sent on. */
const oldAddresses = Object.entries({
  "/info": "/about",
  "/projects/wa-fantasy-pickem": "/work/pickem",
  "/projects/free-to-play": "/work/pickem",
  "/projects/wa-belloa-design-system": "/work/igaming-design-system",
  "/projects/belloa-back-office-redesign": `/#more-belloa-back-office`,
  "/projects/road-ready": `/#more-road-ready`,
  "/projects/wa-fantasy-back-office": `/#work`,
  "/eduardo_de_souza_cv2026_designed.pdf": "/cv",
}).map(([source, destination]) => ({ source, destination, permanent: true }));

/* Pages of this site that are gone: the prototypes and the old Next.js case
   studies. The files stay in the repo as history. */
const retired = Object.entries({
  "/instrument": "/",
  "/instrument/index.html": "/",
  "/instrument/poc.html": "/",
  "/work/belloa-ds": "/work/igaming-design-system",
  "/work/f2p-library": "/work/pickem",
  "/work/roadready": "/#more-road-ready",
  "/work/back-office": "/#more-belloa-back-office",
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
        { source: `/work/:slug(${cases}).md`, destination: "/instrument/work/:slug.md" },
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
      ...retired,
      // Renamed 28 Dec 2026, to match its title: the page, its .md and its images.
      { source: "/:dir(work|instrument/work)/belloa-design-system{.html}?", destination: "/work/igaming-design-system", permanent: true },
      { source: "/:dir(work|instrument/work)/belloa-design-system.md", destination: "/work/igaming-design-system.md", permanent: true },
      { source: "/instrument/media/belloa-design-system/:file", destination: "/instrument/media/igaming-design-system/:file", permanent: true },
      // The addresses until 26 Dec 2026 (the CV and .md files: 28 Dec).
      // Browsers carry any #part over. Permanent: these pages have moved for
      // good, and the previous portfolio never used /instrument.
      ...pages.map(([destination, source]) => ({ source, destination, permanent: true })),
      { source: "/instrument/work/:slug.html", destination: "/work/:slug", permanent: true },
      { source: "/instrument/work/:slug.md", destination: "/work/:slug.md", permanent: true },
      { source: "/instrument/articles/the-numbers-i-design-for.html", destination: "/articles/igaming-design-kpis", permanent: true },
      { source: "/instrument/articles/:slug.html", destination: "/articles/:slug", permanent: true },
      // Renamed 28 Dec 2026, to match its title.
      { source: "/articles/the-numbers-i-design-for", destination: "/articles/igaming-design-kpis", permanent: true },
      // No page of their own: the lists are on the home page. Temporary,
      // because either could become a real page later.
      { source: "/work", destination: "/#work", permanent: false },
      { source: "/articles", destination: "/#writing", permanent: false },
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
    ];
  },
};

export default nextConfig;
