import { defineCloudflareConfig } from "@opennextjs/cloudflare";
import staticAssetsIncrementalCache from "@opennextjs/cloudflare/overrides/incremental-cache/static-assets-incremental-cache";
import doQueue from "@opennextjs/cloudflare/overrides/queue/do-queue";

/* Prerendered pages are served from the Worker's static assets, and the Durable
   Object queue keeps any revalidation off the request.

   KV was the wrong store here. The free plan allows 1,000 distinct-key writes a
   day; the site has ~180 cache entries revalidating every five minutes, plus 177
   writes per deploy, so the allowance is gone by morning and deploys fail with
   10048. The entries now ship inside the asset bundle, written once at build
   time: no reads, no writes, no quota, and a failed populate can no longer leave
   the cache cold. The cost is that a page changes when the site is deployed, not
   on a timer - see docs/decisions/cloudflare-cache.md. */
export default defineCloudflareConfig({
  incrementalCache: staticAssetsIncrementalCache,
  queue: doQueue,
  enableCacheInterception: true,
});
