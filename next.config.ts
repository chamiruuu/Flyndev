import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Not a static export on this branch: the page is still prerendered, but /api/geo runs as a tiny
  // Vercel function so the hero can show the visitor's city from Vercel's location headers.
  // Brand images are pre-sized in /public, so the image optimiser stays off.
  images: { unoptimized: true },
  reactStrictMode: true,
};

export default nextConfig;
