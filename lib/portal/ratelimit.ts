/* Login rate limiting on Upstash. A fixed window counter per key: INCR the
   counter, set the expiry on the first hit, and refuse once it passes the
   limit. Redis is the right place for it because serverless instances come and
   go; an in-process counter would reset on every cold start. */

const REDIS_URL = process.env.UPSTASH_REDIS_REST_URL;
const REDIS_TOKEN = process.env.UPSTASH_REDIS_REST_TOKEN;

export interface RateLimitResult {
  allowed: boolean;
  count: number;
  limit: number;
  retryAfterSeconds: number;
}

async function command(args: (string | number)[]): Promise<unknown> {
  const res = await fetch(`${REDIS_URL}/pipeline`, {
    method: "POST",
    headers: { Authorization: `Bearer ${REDIS_TOKEN}`, "Content-Type": "application/json" },
    body: JSON.stringify([args]),
    cache: "no-store",
  });
  if (!res.ok) throw new Error(`kv http ${res.status}`);
  const data = (await res.json()) as { result?: unknown; error?: string }[];
  if (data[0]?.error) throw new Error(`kv ${data[0].error}`);
  return data[0]?.result ?? null;
}

/**
 * Counts one attempt against `key`. Fails open: if the limiter itself is
 * unreachable, a login is not blocked (availability over throttling), but the
 * failure is logged so it is visible.
 */
export async function hitRateLimit(
  key: string,
  limit: number,
  windowSeconds: number,
): Promise<RateLimitResult> {
  if (!REDIS_URL || !REDIS_TOKEN) {
    return { allowed: true, count: 0, limit, retryAfterSeconds: 0 };
  }
  try {
    const count = Number(await command(["INCR", `rl:${key}`]));
    if (count === 1) {
      await command(["EXPIRE", `rl:${key}`, windowSeconds]);
    }
    const ttl = Number(await command(["TTL", `rl:${key}`]));
    return {
      allowed: count <= limit,
      count,
      limit,
      retryAfterSeconds: ttl > 0 ? ttl : windowSeconds,
    };
  } catch (error) {
    console.error("rate limit unavailable:", error);
    return { allowed: true, count: 0, limit, retryAfterSeconds: 0 };
  }
}

/** Clears the counter, e.g. after a successful login. */
export async function clearRateLimit(key: string): Promise<void> {
  if (!REDIS_URL || !REDIS_TOKEN) return;
  try {
    await command(["DEL", `rl:${key}`]);
  } catch {
    /* clearing is best-effort */
  }
}
