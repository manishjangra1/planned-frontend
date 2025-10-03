import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  devIndicators: false,
  eslint: {
    ignoreDuringBuilds: true,
  },
  // Configure API routes for large file uploads
  api: {
    bodyParser: {
      sizeLimit: '500mb', // Allow up to 500MB file uploads
    },
    responseLimit: false,
  },
  // Configure experimental features for large uploads
  experimental: {
    serverComponentsExternalPackages: [],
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
        protocol: "https",
        hostname: "images.unsplash.com",
      },
      {
        protocol: "https",
        hostname: "*.s3.amazonaws.com",
      },
      {
        protocol: "https",
        hostname: "*.s3.*.amazonaws.com",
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
        hostname: "https://mylifemystoryobituaryservices.com",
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
    ],
  },
};

export default nextConfig;