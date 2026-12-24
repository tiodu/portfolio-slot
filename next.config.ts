import type { NextConfig } from "next";

// The previous portfolio, kept online as the fallback. The two articles still
// live there, because their interactive charts are not part of this site.
const OLD_SITE = "https://eduardodesouza-2026.vercel.app";

const HOME = "/instrument/home.html";
const WORK = "/instrument/work";

/* Addresses from the previous portfolio, so links people saved keep working.
   All temporary: a permanent redirect is remembered by browsers, and would
   get in the way of a rollback. */
const oldAddresses = Object.entries({
  "/info": "/instrument/about.html",
  "/about": "/instrument/about.html",
  "/articles": `${HOME}#writing`,
  "/articles/:slug": `${OLD_SITE}/articles/:slug`,
  "/projects/wa-fantasy-pickem": `${WORK}/pickem.html`,
  "/projects/free-to-play": `${WORK}/pickem.html`,
  "/projects/wa-belloa-design-system": `${WORK}/belloa-design-system.html`,
  "/projects/belloa-back-office-redesign": `${HOME}#more-belloa-back-office`,
  "/projects/road-ready": `${HOME}#more-road-ready`,
  "/projects/wa-fantasy-back-office": `${HOME}#work`,
  "/eduardo_de_souza_cv2026_designed.pdf": "/instrument/eduardo-de-souza-cv.pdf",
}).map(([source, destination]) => ({ source, destination, permanent: false }));

const noindex = [{ key: "X-Robots-Tag", value: "noindex, nofollow" }];

const nextConfig: NextConfig = {
  // The 404 page ships its own <html>, without the old app's header.
  experimental: { globalNotFound: true },

  // The site opens on the instrument home. Its files use relative paths, so
  // this redirects instead of rewriting. Temporary (307), so browsers do not
  // cache it for good. app/page.tsx, the old cabinet, stays as history.
  async redirects() {
    return [
      { source: "/", destination: "/instrument/home.html", permanent: false },
      // Free to Play is now part of the Pick'em page.
      { source: "/instrument/work/free-to-play.html", destination: "/instrument/work/pickem.html", permanent: false },
      // RoadReady moved off the machine, to More work on the home page.
      { source: "/instrument/work/road-ready.html", destination: "/instrument/home.html", permanent: false },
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
