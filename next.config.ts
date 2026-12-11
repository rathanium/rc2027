import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Pin the project root so a stray package-lock.json in a parent folder is ignored.
  turbopack: { root: import.meta.dirname },
};

export default nextConfig;
