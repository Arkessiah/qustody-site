import type { NextConfig } from 'next';

const securityHeaders = [
  { key: 'X-Content-Type-Options', value: 'nosniff' },
  { key: 'Referrer-Policy', value: 'strict-origin-when-cross-origin' },
  { key: 'Permissions-Policy', value: 'camera=(), microphone=(), geolocation=()' },
  { key: 'X-Frame-Options', value: 'DENY' },
];

const config: NextConfig = {
  poweredByHeader: false,
  async redirects() {
    return [{ source: '/', destination: '/en', permanent: false }];
  },
  async rewrites() {
    // The wallet is a prebuilt single-page app copied into public/app (see scripts/sync-wallet.sh).
    return [{ source: '/app', destination: '/app/index.html' }];
  },
  async headers() {
    return [{ source: '/:path*', headers: securityHeaders }];
  },
};

export default config;
