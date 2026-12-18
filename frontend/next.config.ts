import type { NextConfig } from "next";

const backendProxyUrl = process.env.BACKEND_PROXY_URL?.trim();

const nextConfig: NextConfig = {
  reactStrictMode: true,
  async rewrites() {
    if (!backendProxyUrl) return [];
    const base = backendProxyUrl.replace(/\/+$/, "");
    return [
      {
        source: "/api/v1/:path*",
        destination: `${base}/api/v1/:path*`,
      },
    ];
  },
};

export default nextConfig;
