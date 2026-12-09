import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Extra hosts allowed to load the dev server, e.g. a Tailscale address when
  // testing from a phone: ALLOWED_DEV_ORIGINS=100.x.y.z (comma-separated).
  allowedDevOrigins: (process.env.ALLOWED_DEV_ORIGINS ?? "").split(",").filter(Boolean),
};

export default nextConfig;

// Enable getCloudflareContext() during `next dev`
import { initOpenNextCloudflareForDev } from "@opennextjs/cloudflare";
initOpenNextCloudflareForDev();
