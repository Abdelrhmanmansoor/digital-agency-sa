import { NextRequest, NextResponse } from "next/server";
import { getSession } from "@/lib/auth";
import { deleteService, isStaticService, saveService, type ServiceSaveInput } from "@/lib/services-store";
import { refreshServicePaths } from "@/lib/services-admin";

export async function PUT(req: NextRequest, { params }: { params: Promise<{ slug: string }> }) {
  const session = await getSession();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { slug } = await params;
  if (!/^[a-z0-9-]{2,80}$/.test(slug)) return NextResponse.json({ error: "رابط غير صالح" }, { status: 400 });

  let body: ServiceSaveInput;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "بيانات غير صالحة" }, { status: 400 });
  }

  /* الحفظ لا يغيّر المعرّف: الرابط المفهرس يبقى كما هو. */
  body.slug = slug;
  if (body.ar !== undefined && (typeof body.ar !== "string" || !body.ar.trim())) {
    return NextResponse.json({ error: "الاسم بالعربي ما يقدر يكون فاضي" }, { status: 400 });
  }
  if (body.en !== undefined && (typeof body.en !== "string" || !body.en.trim())) {
    return NextResponse.json({ error: "الاسم بالإنجليزي ما يقدر يكون فاضي" }, { status: 400 });
  }

  let result;
  try {
    result = await saveService(slug, body);
  } catch {
    return NextResponse.json({ error: "المخزن ما استجاب. جرّب بعد قليل." }, { status: 503 });
  }
  if (!result.ok) {
    const message = result.reason === "missing" ? "ما وجدنا الخدمة" : result.reason === "invalid" ? "بيانات ناقصة" : "ما قدرنا نحفظ. جرّب مرة ثانية.";
    return NextResponse.json({ error: message }, { status: result.reason === "missing" ? 404 : 400 });
  }

  refreshServicePaths(slug);
  return NextResponse.json({ service: result.service });
}

export async function DELETE(_req: NextRequest, { params }: { params: Promise<{ slug: string }> }) {
  const session = await getSession();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { slug } = await params;
  if (isStaticService(slug)) {
    /* خدمة من الكود صفحتها مفهرسة: تُخفى ولا تُحذف. */
    return NextResponse.json({ error: "خدمة من الدليل الأصلي: أخفها بدل حذفها" }, { status: 400 });
  }

  let result;
  try {
    result = await deleteService(slug);
  } catch {
    return NextResponse.json({ error: "المخزن ما استجاب. جرّب بعد قليل." }, { status: 503 });
  }
  if (!result.ok) return NextResponse.json({ error: "ما قدرنا نحذف الخدمة" }, { status: result.reason === "missing" ? 404 : 400 });

  refreshServicePaths(slug);
  return NextResponse.json({ deleted: true });
}
