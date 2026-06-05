import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  /* config options here */

  // This is the correct, modern root-level property TypeScript wants
  allowedDevOrigins: ['192.168.11.8', 'localhost:3000'],
};

export default nextConfig;