import type { NextConfig } from "next";

// Security headers: CSP, HSTS (prod only), Permissions-Policy (camera/mic allowed for self for recording), Google Sign-In allowed
const getSecurityHeaders = async (): Promise<{ key: string; value: string }[]> => {
  const isProd = process.env.NODE_ENV === "production";
  const baseUrl = process.env.NEXT_PUBLIC_BASE_URL || "";
  const apiUrl = process.env.NEXT_PUBLIC_API_URL || baseUrl;
  const domain = process.env.NEXT_PUBLIC_DOMAIN || "";
  const mediaHost = process.env.NEXT_PUBLIC_MEDIA_HOSTNAME || "localhost";
  const mediaPort = process.env.NEXT_PUBLIC_MEDIA_PORT || "8070";

  const connectSrcParts = [
    "'self'",
    "https:",
    "wss:",
    "blob:",
    "https://accounts.google.com",
    "https://www.googleapis.com",
    "https://cdn.jsdelivr.net",
    "https://api.stripe.com",
    ...(apiUrl ? [apiUrl.replace(/\/$/, "")] : []),
    ...(baseUrl && baseUrl !== apiUrl ? [baseUrl.replace(/\/$/, "")] : []),
    ...(domain ? [`https://${domain.replace(/^https?:\/\//, "")}`] : []),
    "https://images.pexels.com",
    "https://picsum.photos",
    "https://placehold.co",
    "https://images.unsplash.com",
    "https://*.s3.amazonaws.com",
    "https://*.s3.us-east-1.amazonaws.com",
    "https://*.s3.us-east-2.amazonaws.com",
    "https://*.s3.us-west-1.amazonaws.com",
    "https://*.s3.us-west-2.amazonaws.com",
    "https://amitoj-my-life-my-story.s3.us-east-1.amazonaws.com",
    "https://mlmh.dupleit.com",
    "https://mylifemystoryobituaryservices.com",
    "https://minio.mylifemystoryobituaryservices.com",
    "http://localhost:3000",
    "http://localhost:8070",
    "http://localhost:8080",
    `http://${mediaHost}:${mediaPort}`,
    "http://127.0.0.1:9000",
  ].filter(Boolean);

  const imgSrcParts = [
    "'self'",
    "data:",
    "blob:",
    "https:",
    "http:",
    ...(baseUrl ? [baseUrl.replace(/\/$/, "")] : []),
    ...(domain ? [`https://${domain.replace(/^https?:\/\//, "")}`] : []),
    "https://images.pexels.com",
    "https://picsum.photos",
    "https://placehold.co",
    "https://images.unsplash.com",
    "https://*.s3.amazonaws.com",
    "https://*.s3.us-east-1.amazonaws.com",
    "https://*.s3.us-east-2.amazonaws.com",
    "https://*.s3.us-west-1.amazonaws.com",
    "https://*.s3.us-west-2.amazonaws.com",
    "https://amitoj-my-life-my-story.s3.us-east-1.amazonaws.com",
    "https://mlmh.dupleit.com",
    "https://mylifemystoryobituaryservices.com",
    "https://minio.mylifemystoryobituaryservices.com",
    "https://lh3.googleusercontent.com",
    "http://localhost:3000",
    "http://localhost:8070",
    "http://localhost:8080",
    `http://${mediaHost}:${mediaPort}`,
    "http://127.0.0.1:9000",
  ].filter(Boolean);

  // Production: use 'wasm-unsafe-eval' so MediaPipe/WebAssembly (virtual background) can run; omit full 'unsafe-eval'. Dev: allow 'unsafe-eval' for tooling.
  // 'unsafe-inline' is required for Next.js/MUI unless CSP nonces are implemented (securityheaders.com may still warn).
  const scriptSrc = [
    "'self'",
    "'unsafe-inline'",
    ...(isProd ? ["'wasm-unsafe-eval'"] : ["'unsafe-eval'"]),
    "https://accounts.google.com",
    "https://cdn.jsdelivr.net",
    "https://js.stripe.com",
  ].join(" ");

  const csp = [
    "default-src 'self'",
    "base-uri 'self'",
    "form-action 'self'",
    "frame-ancestors 'self'",
    "frame-src 'self' https://accounts.google.com https://js.stripe.com https://hooks.stripe.com",
    "object-src 'none'",
    `script-src ${scriptSrc}`,
    "script-src-attr 'none'",
    `style-src 'self' 'unsafe-inline' https:`,
    `img-src ${imgSrcParts.join(" ")}`,
    `connect-src ${connectSrcParts.join(" ")}`,
    "font-src 'self' data: https://fonts.gstatic.com",
    "media-src 'self' data: blob: https: http:",
    "worker-src 'self' blob:",
    "child-src 'self' blob:",
  ].join("; ");

  // camera=(self) and microphone=(self) required for in-app video/voice recording (MediaRecorder, getUserMedia)
  const permissionsPolicy = [
    "camera=(self)",
    "microphone=(self)",
    "geolocation=()",
    "interest-cohort=()",
    "payment=()",
    "usb=()",
    "magnetometer=()",
    "gyroscope=()",
    "accelerometer=()",
  ].join(", ");

  const headers: { key: string; value: string }[] = [
    { key: "Content-Security-Policy", value: csp },
    { key: "X-Content-Type-Options", value: "nosniff" },
    { key: "X-Frame-Options", value: "SAMEORIGIN" },
    { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
    { key: "Permissions-Policy", value: permissionsPolicy },
    { key: "Cross-Origin-Opener-Policy", value: "same-origin-allow-popups" },
  ];

  if (isProd) {
    headers.push({
      key: "Strict-Transport-Security",
      value: "max-age=31536000; includeSubDomains; preload",
    });
  }

  return headers;
};

const nextConfig: NextConfig = {
  devIndicators: false,
  eslint: {
    ignoreDuringBuilds: true,
  },
  experimental: {
    optimizePackageImports: ['lucide-react', '@mui/material', '@mui/icons-material'],
  },
  async headers() {
    const securityHeaders = await getSecurityHeaders();
    return [
      {
        source: "/((?!_next/static|_next/image|favicon.ico|api/|img/).*)",
        headers: securityHeaders,
      },
    ];
  },
  images: {
    remotePatterns: [
      {
        protocol: "http",
        hostname: process.env.NEXT_PUBLIC_MEDIA_HOSTNAME || "localhost",
        port: process.env.NEXT_PUBLIC_MEDIA_PORT || "8070",
        pathname: "/**",
      },
      {
        protocol: "https",
        hostname: "images.pexels.com",
      },
      {
        protocol: "https",
        hostname: "picsum.photos",
      },
      {
        protocol: "https",
        hostname: "placehold.co",
      },
      {
        protocol: "http",
        hostname: "localhost",
        port: "3000",
      },
      {
        protocol: "http",
        hostname: "localhost",
        port: "8080",
      },
      {
        protocol: "http",
        hostname: "localhost",
        port: "8070",
      },
      {
        protocol: "http",
        hostname: "127.0.0.1",
        port: "9000",
      },
      {
        protocol: "https",
        hostname: "images.unsplash.com",
      },
      {
        protocol: "https",
        hostname: "*.s3.amazonaws.com",
      },
      {
        protocol: "https",
        hostname: "*.s3.us-east-1.amazonaws.com",
      },
      {
        protocol: "https",
        hostname: "*.s3.us-east-2.amazonaws.com",
      },
      {
        protocol: "https",
        hostname: "*.s3.us-west-1.amazonaws.com",
      },
      {
        protocol: "https",
        hostname: "*.s3.us-west-2.amazonaws.com",
      },
      {
        protocol: "https",
        hostname: "amitoj-my-life-my-story.s3.us-east-1.amazonaws.com",
      },
      {
        protocol: "https",
        hostname: "mlmh.dupleit.com",
        pathname: "/**",
      },
      {
        protocol: "https",
        hostname: "mylifemystoryobituaryservices.com",
        pathname: "/**",
      },
      {
        protocol: "https",
        hostname: "minio.mylifemystoryobituaryservices.com",
        pathname: "/**",
      },
      {
        protocol: "https",
        hostname: process.env.NEXT_PUBLIC_BASE_URL || "",
        pathname: "/**",
      },
      {
        protocol: "https",
        hostname: process.env.NEXT_PUBLIC_DOMAIN || "",
        pathname: "/**",
      },
      {
        protocol: "http",
        hostname: "127.0.0.1",
        port: "9000",
        pathname: "/project-uploads/**",
      },
    ],
  },
};

export default nextConfig;
