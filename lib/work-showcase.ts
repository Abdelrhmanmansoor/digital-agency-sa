import { PROJECTS, liveShot } from "@/components/proposal/data";
import { unstable_cache, revalidateTag } from "next/cache";
import { createRecord, getRecord, listRecords, updateRecord } from "@/lib/record-store";
import type { Project } from "@/lib/db";

/* ═══════════════════════════════════════════════════════════════════════════
   معرض الأعمال: الكود أساس، والمخزن يعلوه

   معرض الصفحة الرئيسية كان يُبنى من مصفوفة في الكود، ولوحة الأعمال في الإدارة
   كانت تكتب في مخزن لا يقرأه الموقع. هنا يُربط الاثنان بنفس قاعدة الخدمات
   والمدونة، مع قيد واحد مهم:

   - الأعمال الثلاثة عشر التي تظهر اليوم تبقى بنفس المفاتيح والترتيب والشكل
     حتى يعدّل هو شيئًا. لا يتغيّر المعرض لأنه وُصل بالمخزن.
   - سجل في المخزن بمفتاح موجود في الكود يعدّل حقول ذلك العمل فقط.
   - سجل جديد بلا أصل في الكود يبدأ **مخفيًا**: عشرات السجلات القديمة في
     المخزن لا يصح أن تظهر فجأة على صفحته الرئيسية. يظهرها هو حين يريد.
═══════════════════════════════════════════════════════════════════════════ */

/** ترتيب الظهور الحالي في الرئيسية — لا يتغيّر. */
export const SHOWCASE_KEYS = [
  "sadena", "waggy", "marent", "marfaalteeb", "oud1scent", "tafasil", "rikaz",
  "jogh", "essence", "lelast", "haraer", "jilanoud", "serdababaya",
] as const;

const CODE = new Map(PROJECTS.map((project) => [project.key, project]));

export interface ShowcaseEntry {
  key: string;
  name: string;
  note: string | null;
  url: string;
  domain: string;
  shot: string | null;
  fallback: string | null;
  noSeo?: boolean;
  published: boolean;
  order: number;
  /** هل للعمل سجل في المخزن (أي أنه عُدّل أو أُضيف من اللوحة)؟ */
  fromStore: boolean;
}

function domainOf(url: string): string {
  try {
    return new URL(url).hostname.replace(/^www\./, "");
  } catch {
    return url;
  }
}

/** كل الأعمال كما يراها هو في اللوحة: أعمال الكود أولًا ثم سجلات المخزن.
    تقرأ الصفحة الرئيسية هذا في كل زيارة، فتُحفظ النتيجة دقيقة في الذاكرة
    وتُبطل عند أي حفظ من اللوحة. */
export const WORK_TAG = "work-showcase";

export const readWorkEntries = unstable_cache(loadWorkEntries, ["work-showcase"], { revalidate: 300, tags: [WORK_TAG] });

async function loadWorkEntries(): Promise<ShowcaseEntry[]> {
  const listed = await listRecords<Project>("projects");
  const stored = listed.ok ? listed.records.filter((record) => record && typeof record.id === "string") : [];
  const byKey = new Map(stored.map((record) => [record.id, record]));

  const entries: ShowcaseEntry[] = [];
  const seen = new Set<string>();

  for (const [index, key] of SHOWCASE_KEYS.entries()) {
    const base = CODE.get(key);
    if (!base) continue;
    const override = byKey.get(key);
    seen.add(key);
    entries.push({
      key,
      name: override?.nameAr?.trim() || base.name,
      note: (override?.descriptionAr ?? base.note) || null,
      url: override?.url || base.url,
      domain: domainOf(override?.url || base.url) || base.domain,
      shot: override?.image || liveShot(base),
      fallback: base.shot,
      noSeo: base.noSeo,
      published: override?.published ?? true,
      order: override?.order ?? index,
      fromStore: Boolean(override),
    });
  }

  /* سجلات المخزن: التي تطابق عملًا في الكود سبق حسابها؛ الباقي يبدأ مخفيًا. */
  for (const record of stored) {
    if (seen.has(record.id)) continue;
    if (!record.nameAr && !record.nameEn) continue;
    entries.push({
      key: record.id,
      name: record.nameAr || record.nameEn,
      note: record.descriptionAr || record.descriptionEn || null,
      url: record.url && record.url !== "#" ? record.url : "",
      domain: record.url && record.url !== "#" ? domainOf(record.url) : "",
      shot: record.image || null,
      fallback: null,
      published: record.published === true,
      order: typeof record.order === "number" ? record.order : 10_000,
      fromStore: true,
    });
  }

  return entries.sort((a, b) => a.order - b.order);
}

/** المعرض كما يراه الزائر: المخفي لا يظهر، والعمل بلا رابط لا يُعرض. */
export async function readShowcase(locale: string): Promise<ShowcaseEntry[]> {
  const entries = await readWorkEntries();
  return entries.filter((entry) => entry.published && entry.url);
}

const SAVE_TAG = "work-showcase";

export type WorkSaveInput = {
  nameAr?: string;
  nameEn?: string;
  descriptionAr?: string;
  descriptionEn?: string;
  category?: string;
  image?: string;
  url?: string;
  featured?: boolean;
  order?: number;
  published?: boolean;
};

/** حفظ عمل: يُنشأ السجل أول مرة بمفتاحه، ويُحدَّث بعدها. المفتاح لا يتغير. */
export async function saveWork(key: string, input: WorkSaveInput): Promise<{ ok: boolean; reason?: "missing" | "write" }> {
  const clean = key.trim().toLowerCase();
  if (!/^[a-z0-9-]{1,64}$/.test(clean)) return { ok: false, reason: "missing" };

  const code = CODE.get(clean);
  const existing = await getRecord<Project>("projects", clean);
  if (!code && !existing) return { ok: false, reason: "missing" };

  const now = new Date().toISOString();
  const base: Project = existing ?? {
    id: clean,
    nameAr: code?.name ?? "",
    /* لا نكتب العربية في الحقول الإنجليزية: عمل الكود عربي فقط، وما لا نعرفه
       يبقى فارغًا حتى يكتبه هو. */
    nameEn: "",
    descriptionAr: code?.note ?? "",
    descriptionEn: "",
    category: "",
    image: code?.shot ?? "",
    url: code?.url ?? "",
    featured: false,
    order: SHOWCASE_KEYS.indexOf(clean as (typeof SHOWCASE_KEYS)[number]),
    createdAt: now,
  };

  const next: Project = {
    ...base,
    ...input,
    id: clean,
    /* عمل من الكود يبقى ظاهرًا ما لم يُطلب خلاف ذلك؛ والسجل الجديد يبقى مخفيًا ما لم يُنشر. */
    published: input.published ?? existing?.published ?? Boolean(code),
    updatedAt: now,
  } as Project;

  const result = existing
    ? await updateRecord<Project>("projects", clean, () => next)
    : await createRecord<Project>("projects", next);
  if (!result.ok) return { ok: false, reason: "write" };
  revalidateTag(SAVE_TAG);
  return { ok: true };
}
