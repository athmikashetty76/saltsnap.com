import type { NextConfig } from "next";

const cms = (process.env.WORDPRESS_URL || "https://articles.saltsnap.com").replace(/\/+$/, "");
const nextConfig: NextConfig = {
  // Node.js server by default; local preview uses a separate build directory.
  ...(process.env.SALTSNAP_SERVER_PREVIEW === "1" ? { distDir: ".next-preview" } : {}),
  trailingSlash: true,
  async redirects() {
    // Do not redirect to ourselves if an old environment is accidentally reused.
    if (new URL(cms).hostname === 'saltsnap.com' || new URL(cms).hostname === 'www.saltsnap.com') return [];
    return [
      ...[["business-startups",212],["founder-stories",213],["technology-ai",215],["marketing-branding",214],["real-estate",217]].map(([slug,id])=>({source:`/category/${slug}`,destination:`/?category=${id}`,permanent:true})),
      { source: '/wp-content/uploads/:path*', destination: `${cms}/wp-content/uploads/:path*`, permanent: true },
      { source: '/wp-json/:path*', destination: `${cms}/wp-json/:path*`, permanent: false },
      { source: '/wp-admin/:path*', destination: `${cms}/wp-admin/:path*`, permanent: false },
      { source: '/wp-login.php', destination: `${cms}/wp-login.php`, permanent: false },
    ];
  },
  experimental: { staleTimes: { dynamic: 60, static: 300 } },
  poweredByHeader: false,
  async headers() {
    return [{
      source: '/:path*',
      headers: [
        { key: 'X-Content-Type-Options', value: 'nosniff' },
        { key: 'X-Frame-Options', value: 'SAMEORIGIN' },
        { key: 'Referrer-Policy', value: 'strict-origin-when-cross-origin' },
        { key: 'Permissions-Policy', value: 'camera=(), microphone=(), geolocation=()' },
        { key: 'Content-Security-Policy', value: "base-uri 'self'; object-src 'none'; frame-ancestors 'self'; form-action 'self'" },
      ],
    }];
  },
  images: {
    remotePatterns: [{ protocol: 'https', hostname: 'articles.saltsnap.com', pathname: '/wp-content/uploads/**', port: '' }],
    formats: ['image/avif', 'image/webp'],
  },
};

export default nextConfig;