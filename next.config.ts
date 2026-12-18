import type { NextConfig } from "next";
import createNextIntlPlugin from "next-intl/plugin";
import path from "node:path";

const withNextIntl = createNextIntlPlugin("./i18n/request.ts");

/* These headers only ever shipped if this file is the config Next actually
   loads. A second `next.config.mjs` used to sit beside it and win the
   resolution order, so every header below was silently dropped in production. */
const securityHeaders = [
  { key: "X-Frame-Options", value: "DENY" },
  { key: "X-Content-Type-Options", value: "nosniff" },
  { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
  { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=(), interest-cohort=()" },
  { key: "Strict-Transport-Security", value: "max-age=63072000; includeSubDomains; preload" },
  { key: "X-DNS-Prefetch-Control", value: "on" },
];

const nextConfig: NextConfig = {
  /* A stray lockfile in the user's home directory made Next infer the wrong
     workspace root and trace the whole home folder. Pin it to this project. */
  outputFileTracingRoot: path.join(process.cwd()),
  images: {
    remotePatterns: [
      { protocol: "https", hostname: "images.unsplash.com" },
      { protocol: "https", hostname: "cdn.salla.sa" },
      { protocol: "https", hostname: "media.zid.store" },
      { protocol: "https", hostname: "cdn.simpleicons.org" },
      /* WordPress.com's public mShots service renders a live screenshot of any
         public URL. It is how the legal solutions page shows real reference
         sites without redistributing anyone's artwork; the component falls
         back to a drawn placeholder whenever a shot is not ready. */
      { protocol: "https", hostname: "s.wordpress.com" },
    ],
    formats: ["image/webp", "image/avif"],
  },
  /* The blog moved from numeric ids to slugs when it went from three
     articles to fifty. These three URLs existed publicly, so they get a
     permanent redirect to their closest replacement rather than a 404. */
  async redirects() {
    const map: Record<string, string> = {
      "1": "anatomy-of-product-page",
      "2": "snapchat-tiktok-ads-saudi",
      "3": "brand-identity-for-stores",
    };
    return [
      ...Object.entries(map).map(([from, to]) => ({
        source: `/:locale(ar|en|fr)/blog/${from}`,
        destination: `/:locale/blog/${to}`,
        permanent: true,
      })),
      /* The store no longer has a cart or checkout: every order is placed on
         WhatsApp from the product page. Old links land on the catalogue. */
      { source: "/:locale(ar|en|fr)/store/:path(cart|checkout)/:rest*", destination: "/:locale/store", permanent: true },
      { source: "/:locale(ar|en|fr)/:p(scraping|import|sahb|product-scraping)", destination: "/:locale/product-import", permanent: true },
      { source: "/:p(scraping|import|sahb|product-scraping)", destination: "/ar/product-import", permanent: true },
      /* Short, shareable links for lawyer campaigns (WhatsApp, X, ads). */
      { source: "/:locale(ar|en|fr)/:p(lawyers|law|mohami|lawyer-websites)", destination: "/:locale/solutions/legal", permanent: true },
      { source: "/:p(lawyers|law|mohami|lawyer-websites)", destination: "/ar/solutions/legal", permanent: true },
    ];
  },

  /* Client zones are static pages under public/clients/<slug>/index.html.
     Next serves public files by exact path only, so the folder URL that gets
     sent to the client is mapped onto its index.html here. */
  async rewrites() {
    return [{ source: "/clients/:slug", destination: "/clients/:slug/index.html" }];
  },

  async headers() {
    return [
      { source: "/(.*)", headers: securityHeaders },
      /* Hashed font files never change under the same name — cache hard so a
         repeat visit never re-downloads five woff2 faces. */
      {
        source: "/fonts/:path*",
        headers: [{ key: "Cache-Control", value: "public, max-age=31536000, immutable" }],
      },
      /* Hashed build output and the width-named variants from
         scripts/build-images.mts never change under the same name. Without
         this every repeat visit re-validated ~14 JS/CSS files and re-downloaded
         the images, because the hosting default was `max-age=0, must-revalidate`. */
      {
        source: "/_next/static/:path*",
        headers: [{ key: "Cache-Control", value: "public, max-age=31536000, immutable" }],
      },
      {
        source: "/opt/:path*",
        headers: [{ key: "Cache-Control", value: "public, max-age=31536000, immutable" }],
      },
      {
        source: "/hero/:path*",
        headers: [{ key: "Cache-Control", value: "public, max-age=31536000, immutable" }],
      },
      {
        source: "/categories/:path*",
        headers: [{ key: "Cache-Control", value: "public, max-age=31536000, immutable" }],
      },
      /* الفواتير الخاصة: لا تُخزَّن في أي وسيط (متصفح، CDN، بروكسي) لأن
         محتواها يخصّ عميلًا بعينه ويتغيّر بتغيّر حالة الفاتورة، و
         X-Robots-Tag يمنع الفهرسة حتى لو وصل الزاحف إلى الرابط من مصدر
         خارج robots.txt. */
      /* مناطق العملاء: تقارير تخصّ عميلًا بعينه، لا تُفهرس ولا تُمرَّر
         عبر المُحيل إلى المواقع الخارجية. */
      {
        source: "/clients/:path*",
        headers: [
          { key: "X-Robots-Tag", value: "noindex, nofollow, noarchive" },
          { key: "Referrer-Policy", value: "no-referrer" },
        ],
      },
      ...["/admin/:path*", "/api/contact"].map((source) => ({
        source,
        headers: [
          { key: "Cache-Control", value: "private, no-store" },
          { key: "X-Robots-Tag", value: "noindex, nofollow, noarchive" },
          { key: "Referrer-Policy", value: "no-referrer" },
        ],
      })),
      {
        source: "/invoice/:token*",
        headers: [
          { key: "Cache-Control", value: "no-store, no-cache, must-revalidate, private" },
          { key: "X-Robots-Tag", value: "noindex, nofollow, noarchive, nosnippet" },
          { key: "Referrer-Policy", value: "no-referrer" },
        ],
      },
    ];
  },
};

export default withNextIntl(nextConfig);
