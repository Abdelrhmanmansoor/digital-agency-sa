import { BLOG_TAG } from "@/lib/blog-store";
import { NextRequest, NextResponse } from "next/server";
import { STORE_UNAVAILABLE_MESSAGE } from "@/lib/store-health";
import { revalidatePath, revalidateTag } from "next/cache";
import { getSession } from "@/lib/auth";
import { readPost, savePost, type BlogSaveInput } from "@/lib/blog-store";
import { LOCALES } from "@/lib/site";

/* حفظ مقال من اللوحة: العنوان والمقتطف والنص والكلمات والحالة. المعرّف
   والتاريخ لا يتغيران، فالرابط المفهرس يبقى كما هو. */
export async function PUT(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const session = await getSession();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { id } = await params;
  if (!/^[a-z0-9-]{2,120}$/.test(id)) return NextResponse.json({ error: "معرّف غير صالح" }, { status: 400 });

  const existing = await readPost(id);
  if (!existing) return NextResponse.json({ error: "ما وجدنا المقال" }, { status: 404 });

  let body: BlogSaveInput;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "بيانات غير صالحة" }, { status: 400 });
  }

  for (const key of ["contentAr", "contentEn"] as const) {
    const value = body[key];
    if (value !== undefined && (typeof value !== "string" || value.length > 60_000)) {
      return NextResponse.json({ error: "نص المقال طويل جدًا" }, { status: 400 });
    }
  }

  let result;
  try {
    result = await savePost({ ...body, id });
  } catch {
    return NextResponse.json({ error: STORE_UNAVAILABLE_MESSAGE }, { status: 503 });
  }
  if (!result.ok) {
    /* فشل كتابة = 503؛ البيانات الناقصة وحدها 400. */
    const status = result.reason === "invalid" ? 400 : 503;
    return NextResponse.json({ error: status === 503 ? STORE_UNAVAILABLE_MESSAGE : "بيانات ناقصة" }, { status });
  }

  revalidateTag(BLOG_TAG);
  revalidatePath("/blog");
  revalidatePath("/sitemap.xml");
  revalidatePath("/feed.xml");
  for (const locale of LOCALES) {
    revalidatePath(`/${locale}/blog`);
    revalidatePath(`/${locale}/blog/${id}`);
  }
  return NextResponse.json({ ok: true });
}
