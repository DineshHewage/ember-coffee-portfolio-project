import type { NextConfig } from "next";

// GitHub Pages build: the workflow sets STATIC_EXPORT=true and
// NEXT_PUBLIC_BASE_PATH=/<repository-name>. Locally both are empty.
const isStaticExport = process.env.STATIC_EXPORT === "true";
const basePath = process.env.NEXT_PUBLIC_BASE_PATH ?? "";

const nextConfig: NextConfig = {
  /* config options here */

  // These two cannot be used together with a static export,
  // so they stay on for local work and are off for the GitHub build.
  ...(isStaticExport
    ? {}
    : { cacheComponents: true, partialPrefetching: true }),

  // Static export for GitHub Pages
  ...(isStaticExport
    ? { output: "export" as const, images: { unoptimized: true } }
    : {}),
  ...(basePath ? { basePath } : {}),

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
