import { unstable_cache } from "next/cache";
import { CATALOG, type CatalogService, type ServiceCat } from "@/lib/services-catalog";
import { cache as reactCache } from "react";
import { createRecord, getRecord, listRecords, removeRecord, updateRecord } from "@/lib/record-store";

/* ═══════════════════════════════════════════════════════════════════════════
   دليل الخدمات من المخزن

   الأربعمائة خدمة مكتوبة في الكود، ومساراتها وفهارسها محفوظة في جوجل. لو صار
   الدليل يُقرأ من المخزن وحده لكان أي خلل في المخزن كافيًا لتصفير المتجر من
   الخدمات، ولو بقي في الكود لما قدر يضيف خدمة من لوحته.

   الحل: المخزن يعلو على الكود ولا يستبدله. كل خدمة في الكود تبقى ظاهرة حتى
   لو لم يوجد لها سجل، وسجل بنفس المعرّف يعدّل حقولها فقط. والخدمة الجديدة
   التي يضيفها من اللوحة تعيش في المخزن وحده. فإن تعذّرت قراءة المخزن رجعنا
   إلى الدليل الكامل كما هو في الكود — لا صفحة تختفي، ولا فهرس يتغير.
═══════════════════════════════════════════════════════════════════════════ */

export const SERVICES_COLLECTION = "services";

export interface StoredService extends CatalogService {
  /** المعرّف هو نفسه الـ slug، فالرابط لا يتغير أبدًا */
  id: string;
  published?: boolean;
  /** ترتيب داخل الفئة؛ الافتراضي ترتيب الكود */
  order?: number;
  createdAt?: string;
  updatedAt?: string;
}

const STATIC_BY_SLUG = new Map(CATALOG.map((service) => [service.slug, service]));
const STATIC_ORDER = new Map(CATALOG.map((service, index) => [service.slug, index]));

export function isStaticService(slug: string): boolean {
  return STATIC_BY_SLUG.has(slug);
}

/* الدليل يُقرأ في كل صفحة خدمة وفي صفحة الدليل وفي خريطة الموقع. قراءة
   المخزن في كل طلب تُضيف زمنًا بلا فائدة، فنبقي النتيجة دقيقة واحدة في
   الذاكرة، ونمسحها فورًا عند أي حفظ من اللوحة. */
let cache: { at: number; services: StoredService[] } | null = null;
export const SERVICES_TAG = "services";
const CACHE_TTL_MS = 5_000;

export function clearServicesCache() {
  cache = null;
}

/** يدمج الكود والمخزن: المخزن يعدّل حقول الخدمة المعروفة ويضيف الجديدة. */
/* قراءة القائمة من المخزن تمرّ عبر كاش بيانات واحد بوسم: صفحة الخدمة تبقى
   مولّدة مسبقًا وتُخدَم من كاش الحافة، والحفظ يُبطل الوسم فتظهر فورًا.
   بلا هذا كانت كل صفحة تلمس المخزن في كل طلب (scan على Upstash) فتصير
   ديناميكية وتدفع زمن الشبكة مع كل زيارة. */
const loadServicesCached = unstable_cache(loadServices, ["services-list"], {
  revalidate: 300,
  tags: [SERVICES_TAG],
});

export async function readServices(options: { includeHidden?: boolean } = {}): Promise<StoredService[]> {
  const now = Date.now();
  if (!cache || now - cache.at > CACHE_TTL_MS) {
    cache = { at: now, services: await loadServicesCached() };
  }
  const merged = cache.services;
  return options.includeHidden ? merged : merged.filter((service) => service.published !== false);
}

async function loadServices(): Promise<StoredService[]> {
  const listed = await listRecords<StoredService>(SERVICES_COLLECTION);
  const stored = listed.ok ? listed.records.filter((record) => record && typeof record.slug === "string") : [];
  const overrides = new Map(stored.map((record) => [record.slug, record]));

  const merged: StoredService[] = CATALOG.map((base) => {
    const override = overrides.get(base.slug);
    return {
      ...base,
      ...(override ?? {}),
      id: base.slug,
      slug: base.slug,
      published: override?.published ?? true,
      order: override?.order ?? STATIC_ORDER.get(base.slug) ?? 0,
    };
  });

  for (const record of stored) {
    if (STATIC_BY_SLUG.has(record.slug)) continue;
    merged.push({
      ...record,
      id: record.slug,
      published: record.published ?? true,
      order: record.order ?? merged.length,
    });
  }

  /* الترتيب داخل الفئة: الرقم الذي يضبطه هو، ثم ترتيب الكود. */
  merged.sort((a, b) => (a.order ?? 0) - (b.order ?? 0) || a.slug.localeCompare(b.slug));
  return merged;
}

export async function readService(slug: string): Promise<StoredService | null> {
  const all = await readServices({ includeHidden: true });
  return all.find((service) => service.slug === slug) ?? null;
}

/** خدمة واحدة كما يراها الزائر: المخفي لا يُعرض ولا يُفهر. */
export async function readPublishedService(slug: string): Promise<StoredService | null> {
  const service = await readService(slug);
  return service && service.published !== false ? service : null;
}

/** خدمة واحدة بقراءة مفتاحها وقت الطلب — بلا قائمة وبلا كاش طويل:
    تعديل الخدمة يظهر في الطلب التالي لصفحتها، لا بعد دقائق.
    قراءة واحدة تكفي حين يكون للخدمة أصل في الكود (نسخة الكود بديل صالح)،
    والمحاولات المتعددة تبقى للحالة التي لا بديل فيها. */
async function loadOnePublishedService(slug: string): Promise<StoredService | null> {
  const base = STATIC_BY_SLUG.get(slug);
  const stored = base ? await getRecord<StoredService>(SERVICES_COLLECTION, slug, 1) : await getRecord<StoredService>(SERVICES_COLLECTION, slug);
  const record: StoredService | null = base
    ? {
        ...base,
        ...(stored ?? {}),
        id: slug,
        slug,
        published: stored?.published ?? true,
        order: stored?.order ?? STATIC_ORDER.get(slug) ?? 0,
      }
    : stored
      ? { ...stored, id: slug, slug, published: stored.published ?? true, order: stored.order ?? 0 }
      : null;
  if (!record || record.published === false) return null;
  return record;
}

/* طلب واحد = قراءة واحدة: الترويسة والصفحة تشتركان في النتيجة. */
export const readPublishedServiceFresh = reactCache(loadOnePublishedService);

export type ServiceSaveInput = Partial<StoredService> & { slug: string };

function cleanSlug(value: string): string {
  return value
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9-]+/g, "-")
    .replace(/-{2,}/g, "-")
    .replace(/^-|-$/g, "")
    .slice(0, 80);
}

export function normalizeSlug(value: string): string {
  return cleanSlug(value);
}

/** الحقول التي يكتبها المحرر فقط — لا نكتب فوق المستند حقولًا لم تُرسل. */
const EDITABLE: (keyof CatalogService | "published" | "order")[] = [
  "slug", "cat", "ar", "en", "promiseAr", "promiseEn", "getAr", "getEn", "forAr", "forEn",
  "metaTitleAr", "metaTitleEn", "metaDescAr", "metaDescEn", "bodyAr", "bodyEn", "published", "order",
];

function pick(input: ServiceSaveInput): Record<string, unknown> {
  const out: Record<string, unknown> = {};
  for (const key of EDITABLE) {
    if (input[key as keyof ServiceSaveInput] !== undefined) out[key as string] = input[key as keyof ServiceSaveInput];
  }
  return out;
}

export type SaveResult =
  | { ok: true; service: StoredService }
  | { ok: false; reason: "invalid" | "exists" | "missing" | "write" };

/** إنشاء خدمة جديدة من اللوحة. المعرّف لا يُعاد استخدامه. */
export async function createService(input: ServiceSaveInput): Promise<SaveResult> {
  const slug = cleanSlug(input.slug);
  if (!slug || !input.ar?.trim() || !input.en?.trim() || !input.cat) return { ok: false, reason: "invalid" };
  if (STATIC_BY_SLUG.has(slug)) return { ok: false, reason: "exists" };
  const existing = await getRecord<StoredService>(SERVICES_COLLECTION, slug);
  if (existing) return { ok: false, reason: "exists" };

  const now = new Date().toISOString();
  const record: StoredService = {
    ...(pick({ ...input, slug }) as unknown as CatalogService),
    slug,
    id: slug,
    cat: input.cat as ServiceCat,
    ar: input.ar.trim(),
    en: input.en.trim(),
    promiseAr: input.promiseAr ?? "",
    promiseEn: input.promiseEn ?? "",
    getAr: input.getAr ?? [],
    getEn: input.getEn ?? [],
    forAr: input.forAr ?? "",
    forEn: input.forEn ?? "",
    published: input.published ?? true,
    order: input.order ?? Date.now() % 1_000_000,
    createdAt: now,
    updatedAt: now,
  };
  const result = await createRecord<StoredService>(SERVICES_COLLECTION, record);
  if (!result.ok) return { ok: false, reason: result.reason === "conflict" ? "exists" : "write" };
  clearServicesCache();
  return { ok: true, service: result.record };
}

/** تعديل خدمة: تُنشأ كسجل إن كانت من الكود ولم تُعدّل قبل الآن. */
export async function saveService(slug: string, input: ServiceSaveInput): Promise<SaveResult> {
  const clean = cleanSlug(slug);
  if (!clean) return { ok: false, reason: "invalid" };
  const current = await getRecord<StoredService>(SERVICES_COLLECTION, clean);
  const staticEntry = STATIC_BY_SLUG.get(clean);
  /* الحفظ على رابط موجود هو تحديث، سواء رأينا النسخة السابقة أم لا. الأساس:
     النسخة المقروءة، ثم نسخة الكود، ثم ما يحمله الطلب نفسه إن كان كاملًا. */
  const fromInput =
    input.ar?.trim() && input.en?.trim() && input.cat
      ? ({ id: clean, slug: clean, ar: input.ar.trim(), en: input.en.trim(), cat: input.cat } as unknown as StoredService)
      : null;
  const base = current ?? (staticEntry ? ({ ...staticEntry, id: clean } as StoredService) : null) ?? fromInput;
  if (!base) return { ok: false, reason: "missing" };

  const patch = pick({ ...input, slug: clean });
  if (patch.ar !== undefined && !String(patch.ar).trim()) return { ok: false, reason: "invalid" };
  if (patch.en !== undefined && !String(patch.en).trim()) return { ok: false, reason: "invalid" };

  const now = new Date().toISOString();
  /* upsert واحد: يُنشئ إن لم يوجد، ويحدّث إن وُجد، ولا يسأل قراءةً عن الوجود. */
  const result = await updateRecord<StoredService>(
    SERVICES_COLLECTION,
    clean,
    (stored) => ({
      ...stored,
      ...(patch as Partial<StoredService>),
      id: clean,
      slug: clean,
      published: (patch.published as boolean | undefined) ?? stored.published ?? true,
      order: (patch.order as number | undefined) ?? stored.order ?? STATIC_ORDER.get(clean) ?? 0,
      createdAt: stored.createdAt ?? now,
      updatedAt: now,
    }),
    undefined,
    base,
  );
  if (!result.ok) return { ok: false, reason: result.reason === "missing" ? "missing" : "write" };
  clearServicesCache();
  return { ok: true, service: result.record };
}

/** حذف خدمة أضافها هو. خدمة الكود لا تُحذف: تُخفى، لأن صفحتها مفهرسة. */
export async function deleteService(slug: string): Promise<{ ok: boolean; reason?: "static" | "missing" | "write" }> {
  if (STATIC_BY_SLUG.has(slug)) return { ok: false, reason: "static" };
  const result = await removeRecord(SERVICES_COLLECTION, slug);
  if (result.ok) {
    clearServicesCache();
    return { ok: true };
  }
  return { ok: false, reason: result.reason === "missing" ? "missing" : "write" };
}
