import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  serverExternalPackages: ["mongoose", "mongodb", "bson"],
  images: {
    // Only the portfolio's own image endpoints may be resized/re-encoded (WebP) by next/image
    localPatterns: [
      { pathname: "/api/assets/**", search: "" },
      { pathname: "/api/projects/*/image" },
      { pathname: "/api/certifications/*/image" },
      { pathname: "/api/profile/avatar" },
    ],
  },
};

export default nextConfig;
