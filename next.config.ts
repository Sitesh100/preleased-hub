import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  images: {
    remotePatterns: [
      { protocol: "https", hostname: "images.unsplash.com" },
      { protocol: "http", hostname: "localhost", port: "4000", pathname: "/media/**" },
      { protocol: "https", hostname: "api.preleasehub.com", pathname: "/media/**" },
    ],
    // Dev backend serves images from localhost; Next 16 refuses local IPs unless allowed.
    dangerouslyAllowLocalIP: process.env.NODE_ENV !== "production",
  },
};

export default nextConfig;
