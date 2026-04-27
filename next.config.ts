import type { NextConfig } from "next";

function getAllowedDevOrigins(): string[] | undefined {
  const raw = process.env.NEXT_PUBLIC_ALLOWED_DEV_ORIGINS;
  if (!raw) return undefined;

  const origins = raw
    .split(",")
    .map((s) => s.trim())
    .filter(Boolean);

  return origins.length > 0 ? origins : undefined;
}

const nextConfig: NextConfig = {
  allowedDevOrigins: getAllowedDevOrigins(),
};

export default nextConfig;
