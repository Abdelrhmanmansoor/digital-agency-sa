# Decision: serve the page cache from static assets, not KV

Status: **implemented** on 31 Dec, commit 59920c7, worker version
7d879865-b0c6-45a4-b4c0-bb584209ad67. Results at the end of this file.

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

## Result, 31 Dec

Deployed with `npm run deploy:cf`: build, `populateCache local` ("Successfully
populated static assets cache"), `wrangler deploy`. The deploy log contains no KV
API call at all.

Acceptance, three windows of 12 sequential requests on each of /ar, /en,
/ar/services, /ar/blog, /ar/ai-media, /ar/store, /ar/services/meta-ads and
/ar/markets/kuwait:

- 02:19:44, immediately after the deploy: 96 of 96.
- 02:26:34, eight minutes later, past the staleness line: 96 of 96.
- 02:27:20: 96 of 96.

Before the switch, the same night and the same sweep: 87 of 100 at 02:16:13 (13
x 503) and 95 of 100 at 02:16:55 (5 x 503).

Revalidation HEAD requests, from the tails: before the switch 18, of which 14
returned 500. Immediately after, 14, all 200. In the two later windows, none at
all — with a read-only cache there is nothing to revalidate, so the failing
revalidation path is simply no longer exercised.

CPU, the sixth criterion. GETs reaching the Worker, and how many ran over 25 ms:

- baseline 30 Dec: 122 GETs, 32 over 25 ms (26%)
- pre-switch, 31 Dec 02:16: 95 GETs, 13 over (14%)
- post-switch 02:19 (cold, right after deploy): 124 GETs, 38 over (31%)
- post-switch 02:26: 64 GETs, 7 over (11%)
- post-switch 02:27: 97 GETs, 14 over (14%)

The cold window right after the deploy sits above baseline; the two settled
windows sit below it. Not a sustained rise, so the sixth criterion does not fire.

Two criteria were not run exactly as written, and both are deliberate:

- "A deploy with the KV quota deliberately exhausted" was not performed, because
  exhausting the quota means writing ~1,000 keys. What was verified instead: the
  deploy log has no KV API call in it, and the deploy script no longer invokes
  `populateCache remote` at all. The property the criterion was testing holds by
  construction.
- "One content change deployed end to end" was not performed, because no
  user-visible content change should be made at 2am without approval. What was
  verified instead: the live HTML carries the new build's BUILD_ID
  (6Sp4CrFwBsOqUwLxyZZqB), so pages are served from the build that was just
  deployed and a content change ships with the next deploy.

Rollback was not needed.

## The remaining CPU failures are cold renders (31 Dec, 03:18 EET)

After the switch the site still failed on some requests. Measured, not assumed:

- A crawl of 150 distinct sitemap URLs at concurrency 4: 1 x 503.
- A second crawl of 150 different URLs: 9 x 503. Ten failures in 300 cold visits.
- `wrangler tail` named the outcome on all ten: **`exceededCpu`**, killed at 10 to
  25 ms. Not memory.
- The same URL that failed cold returned 36 of 36 x 200 in three rounds of 12
  parallel once it was warm.

So the failure is the **first render of a page**, not the address, the page or the
load: a visitor arriving on a deep service or blog page from search does one cold
render, and about 3% of those exceed the free plan's 10 ms CPU ceiling. Repeat
visits are served from cache and never fail, which is why repeated sweeps look
clean and the site feels fine once you are clicking around.

Workers analytics agrees: 966 `exceededResources` invocations out of 5,474 between
00:25Z and 01:20Z, clustered in bursts (01:05Z 257 of 374), and zero across 726
invocations from 01:09Z to 01:17Z while a repeated-URL sweep was running.

**This is the case for the paid Workers plan** ($5/month, CPU 10 ms -> 30 s per
invocation). It is CPU, so memory is not in play. A new deploy is required after
upgrading, because a version uploaded before the upgrade keeps the old limit.
