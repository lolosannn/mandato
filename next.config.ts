import type { NextConfig } from "next";

// GITHUB_PAGES=true genera una versión estática (sin servidor) publicada en /mandato.
const isPages = process.env.GITHUB_PAGES === "true";
const basePath = isPages ? process.env.PAGES_BASE_PATH ?? "/mandato" : "";
const isDev = process.env.NODE_ENV === "development";

// Qué puede cargar la página. Mercado Pago no figura porque el pago se hace en su
// propio sitio (redirección), no dentro de la web.
const csp = [
  "default-src 'self'",
  `script-src 'self' 'unsafe-inline'${isDev ? " 'unsafe-eval'" : ""}`,
  "style-src 'self' 'unsafe-inline' https://fonts.googleapis.com",
  "font-src 'self' https://fonts.gstatic.com",
  "img-src 'self' data: blob: https:",
  "frame-src https://www.google.com https://maps.google.com",
  "connect-src 'self'",
  "form-action 'self'",
  "base-uri 'self'",
  "object-src 'none'",
  "frame-ancestors 'none'",
  ...(isDev ? [] : ["upgrade-insecure-requests"]),
].join("; ");

const securityHeaders = [
  { key: "Content-Security-Policy", value: csp },
  { key: "Strict-Transport-Security", value: "max-age=63072000; includeSubDomains" },
  { key: "X-Content-Type-Options", value: "nosniff" },
  { key: "X-Frame-Options", value: "DENY" },
  { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
  { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=(), payment=(), usb=()" },
  { key: "Cross-Origin-Opener-Policy", value: "same-origin" },
];

const nextConfig: NextConfig = {
  basePath,
  poweredByHeader: false,
  env: {
    NEXT_PUBLIC_BASE_PATH: basePath,
    NEXT_PUBLIC_STATIC: isPages ? "1" : "",
  },
  ...(isPages
    ? { output: "export", trailingSlash: true, images: { unoptimized: true } }
    : {
        // mandato.com.ar (sin www) y mandato.ar van al dominio principal.
        async redirects() {
          return ["mandato.com.ar", "mandato.ar", "www.mandato.ar"].map((host) => ({
            source: "/:path*",
            has: [{ type: "host" as const, value: host }],
            destination: "https://www.mandato.com.ar/:path*",
            permanent: true,
          }));
        },
        async headers() {
          return [
            { source: "/:path*", headers: securityHeaders },
            { source: "/api/((?!media/).*)", headers: [{ key: "Cache-Control", value: "no-store" }] },
          ];
        },
      }),
};

export default nextConfig;
