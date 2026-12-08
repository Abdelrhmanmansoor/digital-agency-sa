import { NextRequest, NextResponse } from "next/server";
import { getClientIp, rateLimit } from "@/lib/rate-limit";
import {
  CHUNK_BYTES,
  MIME_EXT,
  codeAccepted,
  createBlob,
  expectedChunkLength,
  magicMatches,
  maxBytesFor,
  mediaConfig,
  memoryLimit,
  signChunk,
} from "@/lib/wakalati-media";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";
export const maxDuration = 60;

const fail = (status: number, error: string, extra?: Record<string, string>) =>
  NextResponse.json({ error }, { status, headers: extra });

/**
 * One chunk of a file, sent as the raw request body (at most CHUNK_BYTES).
 * Headers: x-upload-id, x-chunk-index, x-chunk-total, x-file-size, x-file-type, x-access-code.
 */
export async function POST(req: NextRequest) {
  const cfg = mediaConfig();
  if (!cfg.ready) return fail(503, "الرفع غير مفعّل حاليًا.");

  if (!codeAccepted(cfg.codes, req.headers.get("x-access-code"))) {
    return fail(403, "رمز الوصول غير صحيح.");
  }

  const ip = getClientIp(req);
  const rl = await rateLimit(`wkmedia-chunk:${ip}`, 150, 3600);
  if (!rl.ok || !memoryLimit(`chunk:${ip}`, 150, 3600)) {
    return fail(429, "محاولات كثيرة. حاول بعد قليل.", { "Retry-After": String(rl.retryAfter || 600) });
  }

  const uploadId = req.headers.get("x-upload-id") || "";
  const index = Number(req.headers.get("x-chunk-index"));
  const total = Number(req.headers.get("x-chunk-total"));
  const size = Number(req.headers.get("x-file-size"));
  const mime = (req.headers.get("x-file-type") || "").toLowerCase();

  if (!/^[a-zA-Z0-9-]{16,64}$/.test(uploadId)) return fail(400, "معرّف رفع غير صالح.");
  if (!MIME_EXT[mime]) return fail(415, "نوع الملف غير مدعوم. المسموح: JPG وPNG وWebP وGIF وAVIF وMP4 وWebM.");
  if (!Number.isInteger(size) || size <= 0) return fail(400, "حجم غير صالح.");
  if (size > maxBytesFor(mime)) {
    return fail(413, `الملف أكبر من الحد المسموح (${Math.round(maxBytesFor(mime) / 1048576)}MB).`);
  }
  if (!Number.isInteger(total) || total !== Math.ceil(size / CHUNK_BYTES)) return fail(400, "عدد الأجزاء غير صحيح.");
  if (!Number.isInteger(index) || index < 0 || index >= total) return fail(400, "رقم الجزء غير صحيح.");

  const expected = expectedChunkLength(size, index, total);
  const declared = Number(req.headers.get("content-length"));
  if (Number.isFinite(declared) && declared > expected) return fail(413, "حجم الجزء غير صحيح.");

  const bytes = Buffer.from(await req.arrayBuffer());
  if (bytes.length !== expected) return fail(400, "حجم الجزء غير صحيح.");
  if (index === 0 && !magicMatches(mime, bytes.subarray(0, 16))) {
    return fail(415, "محتوى الملف لا يطابق نوعه. صدّره من جديد بصيغة مدعومة.");
  }

  try {
    const sha = await createBlob(cfg, bytes);
    const sig = signChunk(cfg.secret, { uploadId, index, total, size, mime, sha });
    return NextResponse.json({ sha, sig }, { headers: { "Cache-Control": "no-store" } });
  } catch (e) {
    console.error("[wakalati-media] chunk", e);
    return fail(502, "تعذّر حفظ الجزء. حاول مرة أخرى.");
  }
}
