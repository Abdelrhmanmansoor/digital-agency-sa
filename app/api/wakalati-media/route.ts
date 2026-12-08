import { NextResponse } from "next/server";
import { CHUNK_BYTES, IMAGE_MAX_BYTES, MIME_EXT, VIDEO_MAX_BYTES, mediaConfig } from "@/lib/wakalati-media";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

/** Public upload settings for the Wakalati help page. Never returns the token or the codes. */
export async function GET() {
  const cfg = mediaConfig();
  return NextResponse.json(
    {
      ready: cfg.ready,
      codeRequired: cfg.codes.length > 0,
      chunkBytes: CHUNK_BYTES,
      imageMaxBytes: IMAGE_MAX_BYTES,
      videoMaxBytes: VIDEO_MAX_BYTES,
      types: Object.keys(MIME_EXT),
    },
    { headers: { "Cache-Control": "no-store" } }
  );
}
