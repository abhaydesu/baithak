import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  /* config options here */
  reactCompiler: true,
  experimental: {
    agentUpgrade: "security",
    optimizePackageImports: ["framer-motion"],
  },
};

export default nextConfig;
