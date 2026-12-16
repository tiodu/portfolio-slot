import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // The site is the static machine in public/instrument/. The Next.js app
  // (the Googie cabinet) stays in the repo as history, off the front door.
  // Straight to index.html: Next strips the trailing slash from
  // /instrument/, and the bare folder path 404s. Temporary (307), so the
  // route can change before launch without browsers caching it.
  async redirects() {
    return [
      { source: "/", destination: "/instrument/index.html", permanent: false },
    ];
  },
};

export default nextConfig;
