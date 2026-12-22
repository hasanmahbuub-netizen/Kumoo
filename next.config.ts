import path from 'node:path';
import type { NextConfig } from 'next';

const isDev = process.env.NODE_ENV === 'development';

const csp = [
  "default-src 'self'",
  `script-src 'self' 'unsafe-inline'${isDev ? " 'unsafe-eval'" : ''} https://connect.facebook.net`,
  "style-src 'self' 'unsafe-inline'",
  "img-src 'self' data: blob: https://www.facebook.com",
  "font-src 'self' data:",
  `connect-src 'self'${isDev ? ' ws:' : ''} https://www.google-analytics.com https://www.facebook.com`,
  'frame-src https://www.facebook.com',
  "object-src 'none'",
  "base-uri 'self'",
  "form-action 'self'",
  "frame-ancestors 'none'",
  ...(process.env.VERCEL ? ['upgrade-insecure-requests'] : []),
].join('; ');

/** scripts/publish-pages.mjs builds the copy without a server from the .pages folder. */
const staticConfig: NextConfig = {
  output: 'export',
  basePath: process.env.NEXT_PUBLIC_BASE_PATH,
  images: { unoptimized: true },
  turbopack: { root: path.resolve('..') },
};

const config: NextConfig = {
  poweredByHeader: false,
  serverExternalPackages: ['@libsql/client'],
  // The seed catalogue is read at runtime, so make sure it ships with the server bundle.
  outputFileTracingIncludes: { '/**': ['./data/catalog.json'] },
  async headers() {
    return [
      {
        source: '/:path*',
        headers: [
          { key: 'Content-Security-Policy', value: csp },
          { key: 'X-Frame-Options', value: 'DENY' },
          { key: 'X-Content-Type-Options', value: 'nosniff' },
          { key: 'X-DNS-Prefetch-Control', value: 'on' },
          { key: 'Referrer-Policy', value: 'strict-origin-when-cross-origin' },
          { key: 'Permissions-Policy', value: 'camera=(), microphone=(), geolocation=()' },
          { key: 'Strict-Transport-Security', value: 'max-age=63072000; includeSubDomains; preload' },
        ],
      },
      {
        // Rendered pictures and films rarely change, so let browsers keep them for a day.
        source: '/render/:path*',
        headers: [{ key: 'Cache-Control', value: 'public, max-age=86400, stale-while-revalidate=604800' }],
      },
    ];
  },
};

export default process.env.NEXT_PUBLIC_STATIC_SITE === 'true' ? staticConfig : config;
