import { NextRequest, NextResponse } from "next/server";
import { getClientIp, rateLimit } from "@/lib/rate-limit";
import { memoryLimit } from "@/lib/wakalati-media";
import { ReadError, fetchStore, readStore, storeUrl } from "@/lib/wakalati/store-reader";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";
export const maxDuration = 30;

const fail = (status: number, error: string) => NextResponse.json({ error }, { status, headers: { "Cache-Control": "no-store" } });

/** { url } → does this public store run the Wakalati theme, and what is on its home page. Nothing is stored. */
export async function POST(req: NextRequest) {
  const ip = getClientIp(req);
  const limit = await rateLimit(`wkcheck:${ip}`, 30, 3600);
  if (!limit.ok || !memoryLimit(`check:${ip}`, 30, 3600)) return fail(429, "محاولات كثيرة. حاول بعد قليل.");

  const body = (await req.json().catch(() => null)) as { url?: unknown } | null;
  const url = typeof body?.url === "string" ? storeUrl(body.url) : null;
  if (!url) return fail(400, "اكتب رابط متجر صحيحًا مثل: https://salla.sa/your-store");

  try {
    const page = await fetchStore(url);
    return NextResponse.json(readStore(page.html, page.url), { headers: { "Cache-Control": "no-store" } });
  } catch (error) {
    if (error instanceof ReadError) return fail(422, error.message);
    console.error("[wakalati-check]", error);
    return fail(500, "حدث خطأ أثناء القراءة. حاول مرة أخرى.");
  }
}
