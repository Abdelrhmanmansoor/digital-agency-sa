import { revalidatePath, revalidateTag } from "next/cache";
import { CATALOG_CATEGORIES } from "@/lib/services-catalog";
import { LOCALES } from "@/lib/site";
import { SERVICES_TAG } from "@/lib/services-store";
import type { ServiceSaveInput } from "@/lib/services-store";

const CATS = new Set(CATALOG_CATEGORIES.map((category) => category.id));

/* كل مسار يتأثر بكتابة الخدمات: صفحة الدليل، صفحة الخدمة بثلاث لغات،
   وخريطة الموقع. بلا هذا يبقى الزائر يرى النسخة القديمة من الكاش. */
export function refreshServicePaths(slug?: string) {
  revalidateTag(SERVICES_TAG);
  revalidatePath("/services");
  revalidatePath("/sitemap.xml");
  for (const locale of LOCALES) {
    revalidatePath(`/${locale}/services`);
    if (slug) revalidatePath(`/${locale}/services/${slug}`);
  }
}

export function validateServiceInput(body: ServiceSaveInput): string | null {
  if (!body || typeof body !== "object") return "بيانات غير صالحة";
  if (typeof body.slug !== "string" || !body.slug.trim()) return "الرابط المختصر مطلوب";
  if (!/^[a-z0-9-]{2,80}$/.test(body.slug.trim())) return "الرابط المختصر بحروف إنجليزية صغيرة وأرقام وشرطات فقط";
  if (typeof body.ar !== "string" || !body.ar.trim()) return "الاسم بالعربي مطلوب";
  if (typeof body.en !== "string" || !body.en.trim()) return "الاسم بالإنجليزي مطلوب";
  if (typeof body.cat !== "string" || !CATS.has(body.cat as never)) return "اختر فئة صحيحة";
  return null;
}
