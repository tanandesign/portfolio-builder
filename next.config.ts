import { networkInterfaces } from "node:os";
import type { NextConfig } from "next";

// Lets other devices on the network open the dev server through this machine's
// own IP. Read at startup because the router can hand out a new address.
const lanAddresses = Object.values(networkInterfaces())
  .flatMap((addresses) => addresses ?? [])
  .filter((address) => address.family === "IPv4" && !address.internal)
  .map((address) => address.address);

const nextConfig: NextConfig = {
  allowedDevOrigins: lanAddresses,
  cacheComponents: true,
  // Builder saves the whole site as one JSON payload; images are sent separately.
  experimental: { serverActions: { bodySizeLimit: "5mb" } },
  // Links shared before Version 2 became the official site.
  redirects: async () => [
    { source: "/v2", destination: "/", permanent: false },
    { source: "/v2/:path*", destination: "/:path*", permanent: false },
  ],
  partialPrefetching: true,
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
