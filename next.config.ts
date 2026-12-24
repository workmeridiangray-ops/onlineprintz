import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Files read from disk at runtime must ship with the serverless functions:
  // the rate sheet (catalog seed / re-import) and the brand mark used on PDF invoices.
  outputFileTracingIncludes: {
    "/**": ["./src/content/blog/**", "./src/content/blog-hubs.json", "./src/lib/server/seed/**", "./src/lib/server/seed/images/**", "./public/brand/mark-white.png", "./public/brand/mark.png"],
  },
  // The Hostinger build host has tight process/memory limits. Static-page generation
  // spawning worker processes was hitting EAGAIN there once the seed image bundle grew.
  // Keep page generation single-threaded so the build stays within those limits.
  async redirects() {
    return [
      { source: "/blog/qr-codes-on-packaging-size-placement-and-what-to-link-to", destination: "/blog/qr-codes-on-packaging-size-placement-and-what-to-link", permanent: true },
      { source: "/guides", destination: "/blog", permanent: true },
      { source: "/guides/:slug", destination: "/blog/:slug", permanent: true },
      { source: "/sitemap_index.xml", destination: "/sitemap.xml", permanent: true },
    ];
  },
  poweredByHeader: false,
  // Send titles, descriptions and canonicals in <head> to every visitor. By default Next.js streams them
  // after the page body for any crawler it doesn't recognise, which includes GPTBot, ClaudeBot and PerplexityBot.
  htmlLimitedBots: /.*/,
  images: {
    minimumCacheTTL: 31536000, // media keys never change content
    deviceSizes: [640, 828, 1200],
    imageSizes: [96, 256, 384],
    remotePatterns: process.env.NEXT_PUBLIC_MEDIA_BASE ? [new URL(`${process.env.NEXT_PUBLIC_MEDIA_BASE.replace(/\/$/, "")}/**`)] : [],
  },
  experimental: {
    cpus: 1,
    workerThreads: false,
  },
};

export default nextConfig;
