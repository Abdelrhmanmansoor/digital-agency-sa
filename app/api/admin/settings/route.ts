import { NextRequest, NextResponse } from "next/server";
import { STORE_UNAVAILABLE_MESSAGE } from "@/lib/store-health";
import { getSession } from "@/lib/auth";
import { CLOSE_GUARD_ACTIVE, CLOSE_GUARD_NOTE_AR, readSiteSettingsFresh, saveMaintenance } from "@/lib/site-settings";

export async function GET() {
  const session = await getSession();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  return NextResponse.json({ settings: await readSiteSettingsFresh() });
}

export async function PUT(req: NextRequest) {
  const session = await getSession();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  let body: { enabled?: unknown; messageAr?: unknown; messageEn?: unknown };
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "بيانات غير صالحة" }, { status: 400 });
  }

  const patch: { enabled?: boolean; messageAr?: string; messageEn?: string } = {};
  if (body.enabled !== undefined) {
    if (typeof body.enabled !== "boolean") return NextResponse.json({ error: "قيمة غير صالحة" }, { status: 400 });
    patch.enabled = body.enabled;
  }
  for (const key of ["messageAr", "messageEn"] as const) {
    if (body[key] !== undefined) {
      if (typeof body[key] !== "string") return NextResponse.json({ error: "نص غير صالح" }, { status: 400 });
      const text = (body[key] as string).trim();
      if (text.length > 400) return NextResponse.json({ error: "الرسالة طويلة: 400 حرف كحد أقصى" }, { status: 400 });
      patch[key] = text;
    }
  }
  if (Object.keys(patch).length === 0) return NextResponse.json({ error: "لا يوجد ما يُحفظ" }, { status: 400 });

  /* حارس مؤقت: لا نقبل إغلاقًا قد لا نقدر نتراجع عنه. الفتح مسموح دائمًا،
     لأنه الاتجاه الذي ينقذ الموقع. */
  if (patch.enabled === true && CLOSE_GUARD_ACTIVE) {
    return NextResponse.json({ error: CLOSE_GUARD_NOTE_AR, guard: "close" }, { status: 409 });
  }

  try {
    const settings = await saveMaintenance(patch);
    return NextResponse.json({ settings });
  } catch {
    return NextResponse.json({ error: STORE_UNAVAILABLE_MESSAGE }, { status: 503 });
  }
}
