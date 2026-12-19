import { NextRequest, NextResponse } from "next/server";
import { revalidatePath, revalidateTag } from "next/cache";
import { getSession } from "@/lib/auth";
import { WORK_TAG, saveWork, type WorkSaveInput } from "@/lib/work-showcase";
import { LOCALES } from "@/lib/site";

/* حفظ عمل من اللوحة: تعديل عمل قائم (من الكود أو من المخزن) أو نشر سجل جديد.
   المفتاح هو المعرّف ولا يتغير، فالرابط داخل المعرض يبقى كما هو. */
export async function PUT(req: NextRequest, { params }: { params: Promise<{ key: string }> }) {
  const session = await getSession();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { key } = await params;
  if (!/^[a-z0-9-]{1,64}$/.test(key)) return NextResponse.json({ error: "معرّف غير صالح" }, { status: 400 });

  let body: WorkSaveInput;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "بيانات غير صالحة" }, { status: 400 });
  }
  if (body.nameAr !== undefined && (typeof body.nameAr !== "string" || !body.nameAr.trim())) {
    return NextResponse.json({ error: "اسم العمل مطلوب" }, { status: 400 });
  }
  if (body.url && typeof body.url === "string" && !/^https?:\/\//.test(body.url)) {
    return NextResponse.json({ error: "رابط الموقع لازم يبدأ بـ https" }, { status: 400 });
  }

  let result;
  try {
    result = await saveWork(key, body);
  } catch {
    return NextResponse.json({ error: "المخزن ما استجاب. جرّب بعد قليل." }, { status: 503 });
  }
  if (!result.ok) return NextResponse.json({ error: "ما وجدنا العمل" }, { status: 404 });

  revalidateTag(WORK_TAG);
  for (const locale of LOCALES) revalidatePath(`/${locale}`);
  return NextResponse.json({ ok: true });
}
