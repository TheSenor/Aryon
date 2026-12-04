import type { NextConfig } from "next";

const config: NextConfig = {
  agentRules: false,
  poweredByHeader: false,
  allowedDevOrigins: ["127.0.0.1", "localhost"],
  serverExternalPackages: ["node-ical"],
  outputFileTracingIncludes: { "/api/import": ["./sample/canvas.ics"] },
};

export default config;
