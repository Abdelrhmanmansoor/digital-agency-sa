import { NextRequest, NextResponse } from "next/server";
import { getClientIp, rateLimit } from "@/lib/rate-limit";
import {
  CHUNK_BYTES,
  MIME_EXT,
  buildPath,
  cdnUrl,
  codeAccepted,
  commitFile,
  createBlob,
  maxBytesFor,
  mediaConfig,
  memoryLimit,
  readBlob,
  verifyChunk,
} from "@/lib/wakalati-media";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";
export const maxDuration = 60;

const fail = (status: number, error: string) => NextResponse.json({ error }, { status });

type Body = {
  uploadId?: string;
  name?: string;
  store?: string;
  size?: number;
  mime?: string;
  code?: string;
  chunks?: { sha?: string; sig?: string }[];
};

/** Joins the signed chunks of one file and commits it to the media repo. Returns its CDN URL. */
export async function POST(req: NextRequest) {
  const cfg = mediaConfig();
  if (!cfg.ready) return fail(503, "الرفع غير مفعّل حاليًا.");

  let body: Body;
  try {
    body = (await req.json()) as Body;
  } catch {
    return fail(400, "طلب غير صالح.");
  }

  if (!codeAccepted(cfg.codes, body.code)) return fail(403, "رمز الوصول غير صحيح.");

  const ip = getClientIp(req);
  const [perIp, global] = await Promise.all([
    rateLimit(`wkmedia-file:${ip}`, 40, 3600),
    rateLimit("wkmedia-file:all", 400, 86400),
  ]);
  if (!perIp.ok || !global.ok || !memoryLimit(`file:${ip}`, 40, 3600)) {
    return fail(429, "وصلت للحد المسموح من الرفع الآن. حاول بعد قليل أو راسلنا على واتساب.");
  }

  const uploadId = String(body.uploadId || "");
  const mime = String(body.mime || "").toLowerCase();
  const size = Number(body.size);
  const chunks = Array.isArray(body.chunks) ? body.chunks : [];
  const total = Math.ceil(size / CHUNK_BYTES);

  if (!/^[a-zA-Z0-9-]{16,64}$/.test(uploadId)) return fail(400, "معرّف رفع غير صالح.");
  if (!MIME_EXT[mime]) return fail(415, "نوع الملف غير مدعوم.");
  if (!Number.isInteger(size) || size <= 0 || size > maxBytesFor(mime)) return fail(413, "حجم الملف غير مسموح.");
  if (chunks.length !== total) return fail(400, "أجزاء الملف ناقصة.");

  for (let index = 0; index < total; index++) {
    const c = chunks[index];
    const sha = String(c?.sha || "");
    if (!/^[a-f0-9]{40}$/.test(sha) || !verifyChunk(cfg.secret, { uploadId, index, total, size, mime, sha }, String(c?.sig || ""))) {
      return fail(400, "أجزاء الملف غير صالحة. ارفع الملف من جديد.");
    }
  }

  try {
    let blobSha = String(chunks[0].sha);
    if (total > 1) {
      const parts: Buffer[] = [];
      for (const c of chunks) parts.push(await readBlob(cfg, String(c.sha)));
      const joined = Buffer.concat(parts);
      if (joined.length !== size) return fail(400, "حجم الملف بعد التجميع غير مطابق. ارفع الملف من جديد.");
      blobSha = await createBlob(cfg, joined);
    }

    const path = buildPath(String(body.store || "").slice(0, 120), String(body.name || "").slice(0, 160), mime);
    const commit = await commitFile(cfg, path, blobSha, `upload: ${path}`);
    return NextResponse.json(
      { url: cdnUrl(cfg, commit, path), path, size, mime },
      { headers: { "Cache-Control": "no-store" } }
    );
  } catch (e) {
    console.error("[wakalati-media] finalize", e);
    return fail(502, "تعذّر حفظ الملف. حاول مرة أخرى بعد دقيقة.");
  }
}
