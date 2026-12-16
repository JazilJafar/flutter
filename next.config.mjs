const security = [
  { key: 'X-Frame-Options', value: 'DENY' },
  { key: 'Content-Security-Policy', value: "frame-ancestors 'none'; base-uri 'self'; form-action 'self' https://auth.hackclub.com https://hackatime.hackclub.com; object-src 'none'" },
  { key: 'X-Content-Type-Options', value: 'nosniff' },
  { key: 'Referrer-Policy', value: 'strict-origin-when-cross-origin' },
  { key: 'Strict-Transport-Security', value: 'max-age=63072000; includeSubDomains' },
  { key: 'Permissions-Policy', value: 'camera=(), microphone=(), geolocation=()' },
];

/** @type {import('next').NextConfig} */
export default {
  poweredByHeader: false,
  // The guide reads its steps from markdown files at request time.
  outputFileTracingIncludes: { '/guide/**': ['./content/guide/**'], '/guide': ['./content/guide/**'] },
  async headers() { return [{ source: '/:path*', headers: security }]; },
};
