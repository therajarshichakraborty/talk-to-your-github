import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  poweredByHeader: false,
  experimental: {
    viewTransition: true,
    optimizePackageImports: [
      "lucide-react",
      "date-fns",
      "radix-ui",
      "@base-ui/react",
      "motion",
      "framer-motion",
      "recharts",
    ],
    // Keep visited dynamic pages in the client router cache so back/forward
    // and sidebar hops are instant instead of re-rendering on the server.
    staleTimes: {
      dynamic: 30,
      static: 300,
    },
  },
  images: {
    formats: ["image/avif", "image/webp"],
    remotePatterns: [{ protocol: "https", hostname: "avatars.githubusercontent.com" }],
  },
};

export default nextConfig;
