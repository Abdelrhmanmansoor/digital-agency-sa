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

## How a nightly run ships

1. Clone `Abdelrhmanmansoor/digital-agency-sa`, work on `main` (never `master`,
   which is 8 commits behind and is not what serves the site).
2. `npm ci`.
3. Build needs four throwaway values for Next's page-data collection step:
   `JWT_SECRET`, `CLIENT_JWT_SECRET`, `ADMIN_EMAIL`, `ADMIN_PASSWORD`. They are
   build-time only; the Worker keeps its own real secrets, and a deploy does not
   touch them.
4. `npx opennextjs-cloudflare build` (runs `npm run images` and `next build`,
   ~75 s).
5. `npx wrangler deploy` with `CLOUDFLARE_API_TOKEN` (vault: "Cloudflare API
   token") and `CLOUDFLARE_ACCOUNT_ID=d8d9b20676824be453c667c7c668b956` (~20 s;
   only changed assets upload).
6. Verify on the live URL, then commit and push to `main`.

Rollback: `npx wrangler rollback` returns to the previous version.
This file is not part of the build, so a docs-only commit needs no redeploy.

## Standing rules

- One change per night, chosen for value. Never redo an item already listed here.
- One night a week is visual, not technical: a design-trend improvement he can
  see. Keep his palette, type and tone; skip a trend that fights the brand or
  costs speed, and note why it was skipped.
- Never change prices, unverified claims or client names, and never spend money.
- If a deploy fails, restore the last good version before reporting.

## Next up

1. `/ar/ai-media` time to first byte and render cost. The page answers in
   ~1.0-1.7 s TTFB against 0.1-0.4 s elsewhere and is the heaviest thing to
   render on the site.
2. `/ar/services` HTML weight: 316 KB of markup for the full catalogue, 1.2 s
   TTFB on a cold cache.
