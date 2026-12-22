import type { NextConfig } from "next";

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
    ];
  },

  // Keep search engines out of previews and portfolio-slot.vercel.app.
  // On the main domain the header is not sent, so nothing blocks indexing.
  async headers() {
    return [
      {
        source: "/:path*",
        missing: [{ type: "host", value: "(www\\.)?eduardodesouza\\.me" }],
        headers: [{ key: "X-Robots-Tag", value: "noindex, nofollow" }],
      },
    ];
  },
};

export default nextConfig;
