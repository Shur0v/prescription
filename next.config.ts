import type { NextConfig } from "next";

const config: NextConfig = {
  poweredByHeader: false,
  reactStrictMode: true,
  distDir: process.env.PRESCRIBE_BUILD_DIR || ".next",
};
export default config;
