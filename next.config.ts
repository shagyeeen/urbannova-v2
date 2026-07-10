import type { NextConfig } from "next";
import path from "path";

const nextConfig: NextConfig = {
  // Fix "multiple lockfiles" warning on Vercel / monorepo setups
  outputFileTracingRoot: path.join(__dirname),

  // Allow images from external domains used across all products
  images: {
    remotePatterns: [
      { protocol: "https", hostname: "**" },
    ],
  },
};

export default nextConfig;
