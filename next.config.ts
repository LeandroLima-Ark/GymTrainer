import type { NextConfig } from "next";

const endpoint = process.env.NEXT_PUBLIC_SUPABASE_URL;
const publicKey = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY;
if (process.env.VERCEL_ENV === "production" && (
  !endpoint || !endpoint.startsWith("https://") || !publicKey ||
  !(publicKey.startsWith("sb_publishable_") || (
    publicKey.startsWith("eyJ") &&
    JSON.parse(Buffer.from(publicKey.split(".")[1], "base64url").toString()).role === "anon"
  ))
)) {
  throw new Error("Configure a URL HTTPS do Supabase e a chave pública antes de publicar.");
}

const nextConfig: NextConfig = {
  poweredByHeader: false,
  async headers() {
    const headers = [
      { key: "X-Content-Type-Options", value: "nosniff" },
      { key: "X-Frame-Options", value: "DENY" },
      { key: "Referrer-Policy", value: "no-referrer" },
      { key: "Permissions-Policy", value: "camera=(), geolocation=(), microphone=(), payment=()" },
    ];
    if (process.env.NODE_ENV === "production") {
      const origin = endpoint ? new URL(endpoint).origin : "";
      headers.push({
        key: "Content-Security-Policy",
        value: [
          "default-src 'self'", "base-uri 'none'", "frame-ancestors 'none'", "object-src 'none'",
          "form-action 'self'", "img-src 'self' data: https://raw.githubusercontent.com",
          "script-src 'self' 'unsafe-inline'", "style-src 'self' 'unsafe-inline'",
          "connect-src 'self' " + origin,
        ].join("; "),
      });
    }
    return [{ source: "/:path*", headers }];
  },
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

export default nextConfig;
