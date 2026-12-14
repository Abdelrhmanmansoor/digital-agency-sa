# Nightly improvements log

One change per night, newest first. Each entry says what changed, why it matters,
and the number that moved. Prices, claims and client names are never touched here.

## 2026-12-14 — /ai-media page: real image sizes

`/_next/image` cannot resize on Cloudflare Workers (no sharp): it answered every
width with the original file byte for byte. The gallery page therefore pulled
4.8 MB of images, and the wall mosaic showed 150 KB posters in 200 px tiles.

The page now uses the build-time variants from `npm run images` through `srcset`,
the same way the home page already did, and every sample gets an 800w variant for
the lightbox.

Lighthouse, mobile, /ar/ai-media: total weight 5,743 -> 1,830 KiB, images
4,847 -> 936 KiB, total blocking time 690 -> 520 ms, score 82 -> 86.

## 2026-12-13 — edge prerender

The three locale home pages are prerendered and held at the edge instead of being
rendered per request (`x-nextjs-prerender`), which cut time to first byte on the
home page.

## 2026-12-13 — home page weight

Home page went from 3.7 MB to 1.2 MB by generating sized webp variants at build
time (`scripts/build-images.mts`) instead of shipping originals through
`/_next/image`.
