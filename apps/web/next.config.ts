import path from "node:path";
import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  transpilePackages: ["@reprism/shared", "@reprism/test-runner"],
  outputFileTracingRoot: path.resolve(__dirname, "../.."),
  serverExternalPackages: ["playwright"],
  async headers() {
    return [
      {
        source: "/api/:path*",
        headers: [
          { key: "Access-Control-Allow-Origin", value: "*" },
          { key: "Access-Control-Allow-Headers", value: "authorization, content-type, x-idempotency-key" },
          { key: "Access-Control-Allow-Methods", value: "GET,POST,PATCH,DELETE,OPTIONS" },
        ],
      },
    ];
  },
};

export default nextConfig;
