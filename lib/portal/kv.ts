/* Minimal Upstash Redis REST client. No package, no connection pool: Vercel
   serverless functions open a fresh fetch per call anyway, and the pipeline
   endpoint lets us batch a whole screen's reads into one round trip. */

const REDIS_URL = process.env.UPSTASH_REDIS_REST_URL;
const REDIS_TOKEN = process.env.UPSTASH_REDIS_REST_TOKEN;

export function kvConfigured(): boolean {
  return Boolean(REDIS_URL && REDIS_TOKEN);
}

function assertConfigured(): { url: string; token: string } {
  if (!REDIS_URL || !REDIS_TOKEN) {
    throw new Error(
      "portal storage is not configured: set UPSTASH_REDIS_REST_URL and UPSTASH_REDIS_REST_TOKEN",
    );
  }
  return { url: REDIS_URL, token: REDIS_TOKEN };
}

type Command = (string | number)[];

interface PipelineResult {
  result?: unknown;
  error?: string;
}

async function pipeline(commands: Command[]): Promise<unknown[]> {
  const { url, token } = assertConfigured();
  const res = await fetch(`${url}/pipeline`, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${token}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify(commands),
    cache: "no-store",
  });
  if (!res.ok) throw new Error(`kv http ${res.status}`);
  const data = (await res.json()) as PipelineResult[];
  if (!Array.isArray(data)) throw new Error("kv unexpected response");
  return data.map((row) => {
    if (row?.error) throw new Error(`kv ${row.error}`);
    return row?.result ?? null;
  });
}

export async function kvGet<T>(key: string): Promise<T | null> {
  const [raw] = await pipeline([["GET", key]]);
  if (typeof raw !== "string") return null;
  try {
    return JSON.parse(raw) as T;
  } catch {
    return null;
  }
}

export async function kvSet(key: string, value: unknown): Promise<void> {
  await pipeline([["SET", key, JSON.stringify(value)]]);
}

export async function kvDel(key: string): Promise<void> {
  await pipeline([["DEL", key]]);
}

/** Read many keys in one round trip. Missing keys come back as null. */
export async function kvGetMany(keys: string[]): Promise<(unknown | null)[]> {
  if (keys.length === 0) return [];
  const rows = await pipeline(keys.map((key) => ["GET", key]));
  return rows.map((raw) => {
    if (typeof raw !== "string") return null;
    try {
      return JSON.parse(raw) as unknown;
    } catch {
      return null;
    }
  });
}

/** Write many keys in one round trip. */
export async function kvSetMany(entries: [string, unknown][]): Promise<void> {
  if (entries.length === 0) return;
  await pipeline(entries.map(([key, value]) => ["SET", key, JSON.stringify(value)]));
}
