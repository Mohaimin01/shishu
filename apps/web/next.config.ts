import type { NextConfig } from "next";
import withSerwist from "@serwist/next";
import { BASE_PATH } from "./lib/paths";

const nextConfig: NextConfig = {
  reactStrictMode: true,
  output: "export",
  trailingSlash: true,
  images: { unoptimized: true },
  // BASE_PATH itself reads NEXT_PUBLIC_GITHUB_PAGES, so the same env var now
  // drives both next.config (server side, build time) and the client bundle.
  basePath: BASE_PATH || undefined,
};

export default withSerwist({
  swSrc: "app/sw.ts",
  swDest: "public/sw.js",
  disable: process.env.NODE_ENV === "development",
})(nextConfig);
