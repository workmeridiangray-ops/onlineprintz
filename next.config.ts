import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Files read from disk at runtime must ship with the serverless functions:
  // the rate sheet (catalog seed / re-import) and the brand mark used on PDF invoices.
  outputFileTracingIncludes: {
    "/**": ["./src/content/blog/**", "./src/lib/server/seed/**", "./src/lib/server/seed/images/**", "./public/brand/mark-white.png", "./public/brand/mark.png"],
  },
  // The Hostinger build host has tight process/memory limits. Static-page generation
  // spawning worker processes was hitting EAGAIN there once the seed image bundle grew.
  // Keep page generation single-threaded so the build stays within those limits.
  experimental: {
    cpus: 1,
    workerThreads: false,
  },
};

export default nextConfig;
