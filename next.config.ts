import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // The 404 page ships its own <html>, without the old app's header.
  experimental: { globalNotFound: true },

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
