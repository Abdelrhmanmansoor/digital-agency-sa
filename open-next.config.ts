import { defineCloudflareConfig } from "@opennextjs/cloudflare";
import kvIncrementalCache from "@opennextjs/cloudflare/overrides/incremental-cache/kv-incremental-cache";
import doQueue from "@opennextjs/cloudflare/overrides/queue/do-queue";

/* Stale pages are served from KV and revalidated by a Durable Object, never in
   the request that a visitor is waiting on.

   Two failure modes came from doing this inline. Every page carries
   `revalidate = 300`, so all ~1,800 pages go stale together; the default queue
   is a dummy that throws ("Dummy queue is not implemented") and that was the
   source of the 500s; and re-rendering a stale page inside the request is what
   pushed the Worker past its CPU ceiling and produced the 503s. The Durable
   Object queue runs the revalidation in its own invocation, where the budget is
   not shared with a waiting visitor. */
export default defineCloudflareConfig({
  incrementalCache: kvIncrementalCache,
  queue: doQueue,
  enableCacheInterception: true,
});
