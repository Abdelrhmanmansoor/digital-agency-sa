import { defineCloudflareConfig } from "@opennextjs/cloudflare";
import kvIncrementalCache from "@opennextjs/cloudflare/overrides/incremental-cache/kv-incremental-cache";

/* The site is prerendered but had no incremental cache, so every request went
   back through a full render and the heavy pages blew the Worker CPU limit
   (Cloudflare error 1102, surfaced as 500/503 to visitors). With a KV cache
   and cache interception, prerendered HTML is served from the edge instead. */
export default defineCloudflareConfig({
  incrementalCache: kvIncrementalCache,
  enableCacheInterception: true,
});
