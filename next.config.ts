import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Fully static output, same as the coming-soon site, so the Vercel project builds it unchanged.
  output: "export",
  // The export target has no image optimiser; brand images are pre-sized in /public.
  images: { unoptimized: true },
  reactStrictMode: true,
};

export default nextConfig;
