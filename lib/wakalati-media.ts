/**
 * Wakalati media uploads: merchants who bought the Wakalati Salla theme put
 * images and short videos into a separate public GitHub repository (never the
 * theme repository, so the theme stays small) and get back a CDN link to paste
 * into the theme settings.
 *
 * Vercel caps a function request body at 4.5 MB, so the browser sends a file in
 * chunks of CHUNK_BYTES. Each chunk becomes a git blob in the media repo; the
 * server signs the blob sha so the finalize step accepts only blobs it created
 * itself, in the right order, for the declared file. Finalize joins the chunks
 * into one blob (a one-chunk file is used as is) and commits it. Chunk blobs
 * that are never committed are unreferenced and are dropped by GitHub's GC.
 *
 * The write token lives only in server env vars:
 *   WAKALATI_MEDIA_TOKEN   fine-grained token, Contents: read & write, media repo only
 *   WAKALATI_MEDIA_REPO    optional owner/name, default Abdelrhmanmansoor/wakalati-media (public, branch main)
 *   WAKALATI_MEDIA_BRANCH  optional, default "main"
 *   WAKALATI_UPLOAD_CODES  optional, comma-separated access codes; when set, one is required
 *   WAKALATI_UPLOAD_SECRET optional, HMAC key for chunk signatures (default: derived from the token)
 */
import { createHash, createHmac, randomBytes, timingSafeEqual } from "node:crypto";

export const CHUNK_BYTES = 3 * 1024 * 1024;
export const IMAGE_MAX_BYTES = 10 * 1024 * 1024;
/* jsDelivr serves GitHub files up to 20 MB; stay under it. */
export const VIDEO_MAX_BYTES = 18 * 1024 * 1024;

export const MIME_EXT: Record<string, string> = {
  "image/jpeg": "jpg",
  "image/png": "png",
  "image/webp": "webp",
  "image/gif": "gif",
  "image/avif": "avif",
  "video/mp4": "mp4",
  "video/webm": "webm",
};

export function isVideo(mime: string) {
  return mime.startsWith("video/");
}

export function maxBytesFor(mime: string) {
  return isVideo(mime) ? VIDEO_MAX_BYTES : IMAGE_MAX_BYTES;
}

export function mediaConfig() {
  const token = process.env.WAKALATI_MEDIA_TOKEN?.trim() || "";
  const repo = process.env.WAKALATI_MEDIA_REPO?.trim() || "Abdelrhmanmansoor/wakalati-media";
  const branch = process.env.WAKALATI_MEDIA_BRANCH?.trim() || "main";
  const codes = (process.env.WAKALATI_UPLOAD_CODES || "")
    .split(",")
    .map((c) => c.trim().toLowerCase())
    .filter(Boolean);
  const secret =
    process.env.WAKALATI_UPLOAD_SECRET?.trim() ||
    (token ? createHash("sha256").update(`wakalati-media:${token}`).digest("hex") : "");
  const ready = Boolean(token && /^[\w.-]+\/[\w.-]+$/.test(repo));
  return { token, repo, branch, codes, secret, ready };
}

export function codeAccepted(codes: string[], given: string | null | undefined) {
  if (codes.length === 0) return true;
  const g = (given || "").trim().toLowerCase();
  if (!g) return false;
  return codes.some((c) => {
    const a = Buffer.from(c);
    const b = Buffer.from(g);
    return a.length === b.length && timingSafeEqual(a, b);
  });
}

/** True when the first bytes of the file match the declared type. SVG is never accepted. */
export function magicMatches(mime: string, head: Uint8Array) {
  const at = (i: number, bytes: number[]) => bytes.every((b, k) => head[i + k] === b);
  const ascii = (i: number, s: string) => at(i, Array.from(s, (c) => c.charCodeAt(0)));
  switch (mime) {
    case "image/jpeg":
      return at(0, [0xff, 0xd8, 0xff]);
    case "image/png":
      return at(0, [0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]);
    case "image/gif":
      return ascii(0, "GIF87a") || ascii(0, "GIF89a");
    case "image/webp":
      return ascii(0, "RIFF") && ascii(8, "WEBP");
    case "image/avif":
      return ascii(4, "ftyp") && (ascii(8, "avif") || ascii(8, "avis"));
    case "video/mp4":
      return ascii(4, "ftyp");
    case "video/webm":
      return at(0, [0x1a, 0x45, 0xdf, 0xa3]);
    default:
      return false;
  }
}

export type ChunkClaim = {
  uploadId: string;
  index: number;
  total: number;
  size: number;
  mime: string;
  sha: string;
};

export function signChunk(secret: string, c: ChunkClaim) {
  return createHmac("sha256", secret)
    .update(`${c.uploadId}|${c.index}|${c.total}|${c.size}|${c.mime}|${c.sha}`)
    .digest("hex");
}

export function verifyChunk(secret: string, c: ChunkClaim, sig: string) {
  const want = Buffer.from(signChunk(secret, c), "hex");
  const got = Buffer.from(String(sig || ""), "hex");
  return want.length === got.length && timingSafeEqual(want, got);
}

export function expectedChunkLength(size: number, index: number, total: number) {
  return index < total - 1 ? CHUNK_BYTES : size - CHUNK_BYTES * (total - 1);
}

/* ---------- Best-effort in-memory limiter, used beside the Redis one ---------- */

const hits = new Map<string, { n: number; reset: number }>();

export function memoryLimit(key: string, limit: number, windowSeconds: number) {
  const now = Date.now();
  const cur = hits.get(key);
  if (!cur || cur.reset < now) {
    hits.set(key, { n: 1, reset: now + windowSeconds * 1000 });
    if (hits.size > 5000) {
      for (const [k, v] of hits) if (v.reset < now) hits.delete(k);
    }
    return true;
  }
  cur.n += 1;
  return cur.n <= limit;
}

/* ---------- GitHub ---------- */

type Cfg = ReturnType<typeof mediaConfig>;

export class GitHubError extends Error {
  constructor(public status: number, message: string) {
    super(message);
  }
}

/* Server-only override, used to test the flow against a local mock of the GitHub API. */
const API_BASE = (process.env.WAKALATI_MEDIA_API || "https://api.github.com").replace(/\/+$/, "");

async function gh(cfg: Cfg, path: string, init: RequestInit & { raw?: boolean } = {}) {
  const res = await fetch(`${API_BASE}/repos/${cfg.repo}${path}`, {
    ...init,
    headers: {
      Authorization: `Bearer ${cfg.token}`,
      Accept: init.raw ? "application/vnd.github.raw+json" : "application/vnd.github+json",
      "X-GitHub-Api-Version": "2022-11-28",
      "User-Agent": "wakalati-media-uploader",
      ...(init.body ? { "Content-Type": "application/json" } : {}),
    },
    cache: "no-store",
  });
  if (!res.ok) {
    const text = await res.text().catch(() => "");
    throw new GitHubError(res.status, `GitHub ${res.status} on ${path}: ${text.slice(0, 200)}`);
  }
  return res;
}

export async function createBlob(cfg: Cfg, bytes: Buffer) {
  const res = await gh(cfg, "/git/blobs", {
    method: "POST",
    body: JSON.stringify({ content: bytes.toString("base64"), encoding: "base64" }),
  });
  const data = (await res.json()) as { sha: string };
  return data.sha;
}

export async function readBlob(cfg: Cfg, sha: string) {
  const res = await gh(cfg, `/git/blobs/${sha}`, { raw: true });
  return Buffer.from(await res.arrayBuffer());
}

/** Adds one file to the branch tip; retries when another upload moved the tip first. */
export async function commitFile(cfg: Cfg, path: string, blobSha: string, message: string) {
  let lastErr: unknown;
  for (let attempt = 0; attempt < 4; attempt++) {
    try {
      const ref = (await (await gh(cfg, `/git/ref/heads/${cfg.branch}`)).json()) as {
        object: { sha: string };
      };
      const parent = ref.object.sha;
      const parentCommit = (await (await gh(cfg, `/git/commits/${parent}`)).json()) as {
        tree: { sha: string };
      };
      const tree = (await (
        await gh(cfg, "/git/trees", {
          method: "POST",
          body: JSON.stringify({
            base_tree: parentCommit.tree.sha,
            tree: [{ path, mode: "100644", type: "blob", sha: blobSha }],
          }),
        })
      ).json()) as { sha: string };
      const commit = (await (
        await gh(cfg, "/git/commits", {
          method: "POST",
          body: JSON.stringify({ message, tree: tree.sha, parents: [parent] }),
        })
      ).json()) as { sha: string };
      await gh(cfg, `/git/refs/heads/${cfg.branch}`, {
        method: "PATCH",
        body: JSON.stringify({ sha: commit.sha, force: false }),
      });
      return commit.sha;
    } catch (e) {
      lastErr = e;
      /* 422: the tip moved (fast-forward refused). Anything else is not a race. */
      if (!(e instanceof GitHubError) || e.status !== 422) throw e;
      await new Promise((r) => setTimeout(r, 300 + attempt * 400));
    }
  }
  throw lastErr;
}

export function slugPart(input: string, max: number) {
  return input
    .normalize("NFKD")
    .toLowerCase()
    .replace(/https?:\/\//, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, max)
    .replace(/-+$/g, "");
}

export function buildPath(store: string, name: string, mime: string) {
  const d = new Date();
  const month = `${d.getUTCFullYear()}-${String(d.getUTCMonth() + 1).padStart(2, "0")}`;
  const folder = slugPart(store, 40) || "store";
  const base = slugPart(name.replace(/\.[^.]+$/, ""), 40) || (isVideo(mime) ? "video" : "image");
  const rand = randomBytes(4).toString("hex");
  return `uploads/${month}/${folder}/${rand}-${base}.${MIME_EXT[mime]}`;
}

export function cdnUrl(cfg: Cfg, commitSha: string, path: string) {
  /* Pinned to the commit: immutable, and live at once (a branch URL can be
     served from jsDelivr's cache of an older tip for hours). */
  return `https://cdn.jsdelivr.net/gh/${cfg.repo}@${commitSha}/${path}`;
}
