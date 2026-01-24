import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  /* config options here */
  reactCompiler: true,
  // allowedDevOrigins is currently not supported in this Next.js version's experimental config
  // experimental: {
  //   allowedDevOrigins: [
  //       "localhost:3000",
  //       "172.29.64.1:3000",
  //       "192.168.10.85:3000"
  //   ]
  // }
};

export default nextConfig;
