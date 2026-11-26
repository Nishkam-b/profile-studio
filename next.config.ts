import type { NextConfig } from "next";

/**
 * Profile Studio is fully client-side, so it builds to a static site (`out/`).
 * BASE_PATH: set when hosting under a sub-path, e.g. BASE_PATH=/profile-studio
 * for https://nishtek.in/profile-studio (GitHub Pages project site).
 */
const basePath = (process.env.BASE_PATH ?? "").replace(/\/$/, "");

const nextConfig: NextConfig = {
  output: "export",
  basePath: basePath || undefined,
  env: { NEXT_PUBLIC_BASE_PATH: basePath },
  trailingSlash: false,
  images: { unoptimized: true },
  poweredByHeader: false,
  webpack: (config) => {
    // transformers.js ships Node-only optional backends; they're never used in the browser build.
    config.resolve.alias = {
      ...config.resolve.alias,
      sharp$: false,
      "onnxruntime-node$": false,
    };
    return config;
  },
};

export default nextConfig;
