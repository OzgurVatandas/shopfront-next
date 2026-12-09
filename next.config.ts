import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Emit a fully static site into ./out so it can be hosted on GitHub Pages.
  output: "export",
  // The site is served from https://<user>.github.io/shopfront-next/,
  // so every route and asset needs this prefix.
  basePath: "/shopfront-next",
  // Emit /cart/index.html instead of /cart.html; plays nicely with static hosts.
  trailingSlash: true,
  // The Image Optimization API needs a server, which a static export doesn't have.
  images: { unoptimized: true },
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

export default nextConfig;
