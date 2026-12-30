# Decision: serve the page cache from static assets, not KV

Status: **approved in principle, not implemented.** Scheduled for the night after
the 8af2dc2 deploy, after the KV daily quota resets. Read this before you touch
`open-next.config.ts`.

## The problem

Workers KV on the free plan allows **1,000 writes a day to different keys**
(Cloudflare's KV limits page; reads are 100,000 a day). This site needs far more:

- every page carries `revalidate = 300`, and about 180 pages have a cache entry,
  so revalidation asks for roughly 50,000 writes a day and gets 1,000;
- each deploy's `populateCache remote` costs another 177 writes.

The result on 29 Dec: three deploys used half the day's allowance, the Worker's
own revalidation used the rest, and the morning deploy died with

```
your account has reached the free usage limit for this operation for today [code: 10048]
```

The site stayed up, because a stale page is served and re-rendered by the
Durable Object off the request. But almost none of those re-renders ever persist,
so the cache is stale most of the time and the work is wasted. It is stable and
it is the wrong store.

## The decision

Serve the incremental cache from the Worker's **static assets** instead of KV,
and keep the **Durable Object queue**.

- The build writes the cache entries to `.open-next/cache`.
  `opennextjs-cloudflare populateCache local` copies them into the Worker's own
  asset bundle under `cdn-cgi/_next_cache` - a local file copy, a couple of
  seconds, no API call. Measured once: 177 entries, ~34 MB.
- The Worker reads a cache entry from its asset bundle. No KV reads, no KV
  writes, no quota at any point.
- The Durable Object queue stays, so a stale entry is handed off-request instead
  of being rendered in the visitor's request. That was the 29 Dec 503 fix and it
  is not up for removal.

## What this costs

`revalidate = 300` stops meaning anything. **A page now updates when the site is
deployed, not on a timer.** This is accepted: the site is static marketing
content that only changes when we ship. If the blog index sits still, that is the
design, not a bug - do not go looking for one.

## The change, exactly

`open-next.config.ts` - swap the cache, keep the queue:

```diff
-import kvIncrementalCache from "@opennextjs/cloudflare/overrides/incremental-cache/kv-incremental-cache";
+import staticAssetsIncrementalCache from "@opennextjs/cloudflare/overrides/incremental-cache/static-assets-incremental-cache";
 import doQueue from "@opennextjs/cloudflare/overrides/queue/do-queue";

 export default defineCloudflareConfig({
-  incrementalCache: kvIncrementalCache,
+  incrementalCache: staticAssetsIncrementalCache,
   queue: doQueue,
   enableCacheInterception: true,
 });
```

`package.json` - the deploy script gains the local populate and loses the remote
one, because `opennextjs-cloudflare deploy` would populate KV:

```diff
-"deploy:cf": "opennextjs-cloudflare build && opennextjs-cloudflare deploy"
+"deploy:cf": "opennextjs-cloudflare build && opennextjs-cloudflare populateCache local && wrangler deploy"
```

`docs/deploy-cloudflare.md` gets rewritten to match: no populate against a remote
store, and a bare `wrangler deploy` after a build is still wrong, now because the
assets would be from the previous build.

## How a deploy works afterwards

```
npm run deploy:cf
```

Build, copy the cache into the assets locally, `wrangler deploy`. Zero KV
writes, no cold window: the cache entries ship inside the same bundle as the
Worker, so they are live the instant the Worker is live.

## Acceptance criteria - all five, or revert

Run on a night when the KV quota is fresh, so a rollback is possible the same
day.

1. With no populate against a remote store and no warm-up, 12 sequential
   requests each on `/ar`, `/en`, `/ar/services`, `/ar/blog`, `/ar/ai-media`,
   `/ar/store`, `/ar/services/meta-ads`, `/ar/markets/kuwait`. All 200.
2. The same eight URLs, 12 each, again after six minutes, so the entries are
   past the 300 second line. This is the case that failed last time: static
   assets with no queue gave `/ar` 9 of 12 in that window, which is why the
   queue stays.
3. `wrangler tail` across both windows: no `exceeded CPU`, no exceptions.
4. A deploy with the KV quota deliberately exhausted, proving the deploy path
   does not touch KV. This is the real criterion - it is what failed on 29 Dec.
5. One content change deployed end to end, confirming the page actually updates
   on deploy.

If any of the five fails: revert, do not tune it live, and report.

## Rollback, concretely

Two lines back in `open-next.config.ts`:

```ts
import kvIncrementalCache from "@opennextjs/cloudflare/overrides/incremental-cache/kv-incremental-cache";
// ...
  incrementalCache: kvIncrementalCache,
```

and the deploy script back to:

```json
"deploy:cf": "opennextjs-cloudflare build && opennextjs-cloudflare deploy"
```

Then `npm run deploy:cf`.

**Time: about four minutes** to build and deploy, plus about two minutes of
checks - call it six minutes end to end, from a shell that already has the env
(`JWT_SECRET`, `CLIENT_JWT_SECRET`, `PORTAL_JWT_SECRET`, `ADMIN_EMAIL`,
`ADMIN_PASSWORD`, `CLOUDFLARE_ACCOUNT_ID`, `CLOUDFLARE_D1_DATABASE_ID`,
`CLOUDFLARE_D1_TOKEN`, `CLOUDFLARE_API_TOKEN`, `NEXT_PUBLIC_SITE_URL`).

**The catch, stated plainly:** rolling back re-runs `populateCache remote`, which
is 177 KV writes. If the day's quota is already spent, the rollback is either
cold - pages render per request until each is hit, the 503 risk - or it waits for
00:00 UTC. This asymmetry is the strongest argument against switching casually,
and the reason both the switch and the rollback want a fresh quota.

## If it goes wrong

- Cache path or build id not lining up means every request misses and renders
  per request: the 29 Dec 503 pattern. The eight-URL test at step 1 catches it
  within a minute.
- The Durable Object will keep trying to write revalidated pages into a read-only
  cache and failing. Expect log noise. **Do not silence it by removing the
  queue** - the queue is load-bearing. If it needs rethinking, that is a new
  proposal, not a hotfix.

## Alternatives considered

- Keep KV, raise `revalidate` to something like a day. App-code change, still
  writes, still fails silently when the quota goes.
- Paid KV: unlimited writes, part of the $5/month Workers plan. It works, but it
  is money for a cache we would not need.

## Security fix: the wide edge cache rule (30 Dec)

While applying the Cache Rule for HTML we found a rule already live on the zone,
created 13 Dec during the Workers era: "Edge cache public pages", expression
`starts_with(path, "/ar") or starts_with(path, "/en") or starts_with(path, "/fr")`,
action `cache: true`, **with no exclusions**.

That expression matches `/ar/portal`, the client portal. It was inert — see below —
but it was one working cache away from serving one client's portal page to
another. It has been replaced with a rule that excludes `/admin`, `/api/`,
`/invoice/`, `/clients/`, `/_next/` and any path containing `/portal`, and sets an
explicit 300 second edge TTL.

**Do not reintroduce a prefix-only rule.** Any future cache rule on this zone must
carry the exclusion list, because the portal, invoices and the admin panel all
live under a locale prefix and a prefix match alone cannot tell them apart.

### Why the rule is inert

Cache Rules decide whether to store the response fetched from an origin. This site
has no origin fetch: a Worker route answers every request, and Cloudflare does not
put Worker-generated responses into the edge cache because a Cache Rule says so.
Measured on 30 Dec: no `cf-cache-status` and no `Age` header on repeat requests
before or after the rule, and 122 vs 126 Worker GET requests for the same
100-request sweep. The Worker would have to cache its own responses through the
Cache API, and nothing does.

The rule stays because it is correctly scoped and does no harm. It is not a
performance measure and should not be counted as one.

## Sixth criterion (added 30 Dec, outranks the other five)

The switch does not give every page a cache entry: the build produces 1,849
prerendered pages and only 177 cache entries, and the switch ships those same 177
rather than adding any. Its real gain is that a failed populate can no longer
leave the cache empty, and that a render can no longer persist — which cuts both
ways.

So the CPU evidence decides it. Run three tail-instrumented 100-request sweeps at
different times, each recording the GETs that reached the Worker, p50/p90/max CPU
and how many ran over 25 ms.

Baseline before the switch, measured 30 Dec: 122 GETs, p50 12 ms, p90 39 ms,
max 258 ms, **32 of 122 over 25 ms**.

**If the over-25 ms count rises above that baseline across the three sweeps,
revert even if the five criteria pass.** A fragile deploy path once a day is
survivable; every miss rendering inline forever is not.
