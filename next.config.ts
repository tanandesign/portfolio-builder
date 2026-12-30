import { networkInterfaces } from "node:os";
import type { NextConfig } from "next";

// Lets other devices on the network open the dev server through this machine's
// own IP. Read at startup because the router can hand out a new address.
const lanAddresses = Object.values(networkInterfaces())
  .flatMap((addresses) => addresses ?? [])
  .filter((address) => address.family === "IPv4" && !address.internal)
  .map((address) => address.address);

const nextConfig: NextConfig = {
  output: "export", images: {unoptimized:true}, trailingSlash:true,
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

export default nextConfig;
