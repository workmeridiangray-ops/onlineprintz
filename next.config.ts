import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Files read from disk at runtime must ship with the serverless functions:
  // the rate sheet (catalog seed / re-import) and the brand mark used on PDF invoices.
  outputFileTracingIncludes: {
    "/**": ["./src/lib/server/seed/**", "./src/lib/server/seed/images/**", "./public/brand/mark-white.png", "./public/brand/mark.png"],
  },
};

export default nextConfig;
