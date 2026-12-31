# Deploying to Cloudflare

The site is served by the Worker `digital-agency-sa`, on the Cloudflare account
`d8d9b20676824be453c667c7c668b956`. `www.solimanx.com` and the apex are both
Worker routes on the `solimanx.com` zone; the Worker is not Git-connected, so a
push to `main` deploys nothing by itself.

## The routine

```
npm run deploy:cf
```

That is `opennextjs-cloudflare build`, then `opennextjs-cloudflare populateCache
local`, then `wrangler deploy`. The populate copies the build's cache entries
into the Worker's own asset bundle, so they ship with the deploy. It is a local
file copy of a couple of seconds and it writes nothing to KV.

Do not run bare `wrangler deploy` after a build: it uploads the previous asset
bundle, so the cache entries would be from the wrong build.

## Why the cache lives in the assets

The free plan allows 1,000 distinct-key KV writes a day. The site has about 180
cache entries that used to revalidate every five minutes, plus 177 writes per
deploy, so the allowance was gone by morning and deploys failed with error 10048.
Entries in the asset bundle are written once at build time: no reads, no writes,
no quota.

**A page now updates when the site is deployed, not on a timer.** If the blog
index sits still, that is the design. See `docs/decisions/cloudflare-cache.md`.

## Checking a deploy

Requests must answer on `https://www.solimanx.com`, not on
`digital-agency-sa.solimanx.workers.dev` (workers_dev is off on purpose) and not
on a deployment URL (Vercel is not in the path). Check at least `/ar`, `/en`,
`/ar/services`, `/ar/blog`, `/ar/store`, and post once to `/api/contact` with an
invalid payload to prove the API answers without writing a lead.

Also watch CPU: `wrangler tail digital-agency-sa --format json` while running a
100-request sweep. A cached serve is single-digit to low-teens milliseconds;
anything over 25 ms is doing real work. The 30 Dec baseline before the cache
switch was 32 of 122 GETs over 25 ms, and a rise above that is a regression.
