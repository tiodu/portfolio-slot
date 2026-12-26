import type { NextConfig } from "next";

/* The file behind /. Visitors only ever see /. */
const HOME_FILE = "/instrument/home.html";
const WORK = "/instrument/work";

/* Addresses from the previous portfolio, so links people saved keep working.
   All temporary: a permanent redirect is remembered by browsers, and would
   get in the way of a rollback. */
const oldAddresses = Object.entries({
  "/info": "/instrument/about.html",
  "/about": "/instrument/about.html",
  "/articles": `/#writing`,
  "/articles/:slug": "/instrument/articles/:slug.html",
  "/projects/wa-fantasy-pickem": `${WORK}/pickem.html`,
  "/projects/free-to-play": `${WORK}/pickem.html`,
  "/projects/wa-belloa-design-system": `${WORK}/belloa-design-system.html`,
  "/projects/belloa-back-office-redesign": `/#more-belloa-back-office`,
  "/projects/road-ready": `/#more-road-ready`,
  "/projects/wa-fantasy-back-office": `/#work`,
  "/eduardo_de_souza_cv2026_designed.pdf": "/instrument/eduardo-de-souza-cv.pdf",
}).map(([source, destination]) => ({ source, destination, permanent: false }));

const noindex = [{ key: "X-Robots-Tag", value: "noindex, nofollow" }];

const nextConfig: NextConfig = {
  // The 404 page ships its own <html>, without the old app's header.
  experimental: { globalNotFound: true },

  // The instrument home is served at / and the address bar stays clean. Its
  // relative paths still resolve because of the <base> in its head.
  // beforeFiles, because app/page.tsx (the old cabinet, kept as history)
  // would answer / first.
  async rewrites() {
    return { beforeFiles: [{ source: "/", destination: HOME_FILE }], afterFiles: [], fallback: [] };
  },

  async redirects() {
    return [
      // The home page's address until 26 Dec 2026. Browsers carry any #part over.
      { source: HOME_FILE, destination: "/", permanent: false },
      // Free to Play is now part of the Pick'em page.
      { source: "/instrument/work/free-to-play.html", destination: "/instrument/work/pickem.html", permanent: false },
      // RoadReady moved off the machine, to More work on the home page.
      { source: "/instrument/work/road-ready.html", destination: "/#more-road-ready", permanent: false },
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
      { source: "/work/:path*", headers: noindex },
      { source: "/instrument/:page(index|poc).html", headers: noindex },
    ];
  },
};

export default nextConfig;
