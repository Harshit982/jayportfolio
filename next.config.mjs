import path from "node:path";
import { fileURLToPath } from "node:url";

/** @type {import('next').NextConfig} */
const nextConfig = {
  // Build the site as plain static files in ./out so it can be hosted anywhere (e.g. Netlify Drop).
  output: "export",
  // Static hosting has no image-resizing server, so serve images as they are.
  images: { unoptimized: true },
  // Pin the project root so a stray lockfile in a parent folder is not picked up.
  turbopack: { root: path.dirname(fileURLToPath(import.meta.url)) },
};

export default nextConfig;
