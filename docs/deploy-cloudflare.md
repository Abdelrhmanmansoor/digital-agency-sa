# Deploying to Cloudflare

The site is served by the Worker `digital-agency-sa`, on the Cloudflare account
`d8d9b20676824be453c667c7c668b956`. `www.solimanx.com` and the apex are both
Worker routes on the `solimanx.com` zone; the Worker is not Git-connected, so a
push to `main` deploys nothing by itself.

## The routine

```
npm run deploy:cf
```

That is `opennextjs-cloudflare build`, then `opennextjs-cloudflare deploy`, which
populates the KV incremental cache **before** `wrangler deploy`. Use it, or run
the two halves yourself in that order.

Do not run bare `wrangler deploy` after a build. It uploads the new Worker with
an empty cache, and the first visitor to each page pays for the render inside
their own request, which is what produced the 503s on 29 Dec. The populate step
takes about 20 seconds for ~180 entries and is the difference between a warm
site and a cold one.

## Why the cache matters here

Every page carries `revalidate = 300`, so the whole site goes stale together
every five minutes. `open-next.config.ts` serves a stale page from KV and hands
the re-render to the Durable Object queue, off the request. A cold cache means
those re-renders land in the request instead, and the Worker's CPU budget dies
with them.

## Checking a deploy

Requests must answer on `https://www.solimanx.com`, not on
`digital-agency-sa.solimanx.workers.dev` (workers_dev is off on purpose) and not
on the deployment URL (Vercel is not in the path any more). Check at least
`/ar`, `/en`, `/ar/services`, `/ar/blog`, `/ar/store`, and post once to
`/api/contact` with an invalid payload to prove the API answers without writing
a lead.
