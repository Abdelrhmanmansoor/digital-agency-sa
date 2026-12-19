import { cache as reactCache } from "react";
import { unstable_cache } from "next/cache";
import { ARTICLES } from "@/lib/articles";
import type { Article } from "@/lib/blog/types";
import { createRecord, getRecord, listRecords, updateRecord } from "@/lib/record-store";

/* ═══════════════════════════════════════════════════════════════════════════
   المدونة من المخزن

   المئة والسبعة وعشرون مقالًا مكتوبة في الكود، وكلٌّ منها صفحة مفهرسة برابط
   ثابت. نطبّق نفس قاعدة الخدمات: المخزن يعلو على الكود ولا يستبدله.

   - مقال لم يُعدَّل يبقى كما هو في الكود حرفًا بحرف: نفس العنوان، التاريخ،
     الرابط، والوصف. لا نزرع شيئًا في المخزن حتى يعدّل هو شيئًا.
   - سجل بنفس المعرّف يعدّل حقول المقال فقط.
   - «مخفي» يعني: لا صفحة (404)، ولا ظهور في الفهرس أو خريطة الموقع أو الـ feed.
   - إن تعذّرت قراءة المخزن رجعنا إلى المدونة الكاملة كما في الكود.
═══════════════════════════════════════════════════════════════════════════ */

export const BLOG_COLLECTION = "blog";

export interface StoredPost extends Article {
  published?: boolean;
  updatedAt?: string;
}

const STATIC_BY_ID = new Map(ARTICLES.map((article) => [article.id, article]));

export function isStaticPost(id: string): boolean {
  return STATIC_BY_ID.has(id);
}

let cache: { at: number; posts: StoredPost[] } | null = null;
export const BLOG_TAG = "blog";
const CACHE_TTL_MS = 5_000;

export function clearBlogCache() {
  cache = null;
}

async function loadPosts(): Promise<StoredPost[]> {
  const listed = await listRecords<StoredPost>(BLOG_COLLECTION);
  const stored = listed.ok ? listed.records.filter((record) => record && typeof record.id === "string") : [];
  const overrides = new Map(stored.map((record) => [record.id, record]));

  const merged: StoredPost[] = ARTICLES.map((base) => {
    const override = overrides.get(base.id);
    return { ...base, ...(override ?? {}), id: base.id, published: override?.published ?? true };
  });

  for (const record of stored) {
    if (STATIC_BY_ID.has(record.id)) continue;
    merged.push({ ...record, published: record.published ?? true });
  }

  /* الأحدث أولًا كما كان الفهرس يرتّبها. */
  merged.sort((a, b) => String(b.date ?? "").localeCompare(String(a.date ?? "")));
  return merged;
}

/** المقالات كما يراها الزائر: المخفي لا يظهر. */
/* القائمة عبر كاش بيانات بوسم: المقال يُخدَم من كاش الحافة، والحفظ يُبطله. */
const loadPostsCached = unstable_cache(loadPosts, ["blog-posts"], {
  revalidate: 300,
  tags: [BLOG_TAG],
});

export async function readPosts(): Promise<StoredPost[]> {
  const now = Date.now();
  if (!cache || now - cache.at > CACHE_TTL_MS) cache = { at: now, posts: await loadPostsCached() };
  return cache.posts.filter((post) => post.published !== false);
}

/** كل المقالات بما فيها المخفي، للوحة الإدارة. */
export async function readPostsForAdmin(): Promise<StoredPost[]> {
  const now = Date.now();
  if (!cache || now - cache.at > CACHE_TTL_MS) cache = { at: now, posts: await loadPostsCached() };
  return cache.posts;
}

export async function readPost(id: string): Promise<StoredPost | null> {
  const posts = await readPostsForAdmin();
  return posts.find((post) => post.id === id) ?? null;
}

export async function readPublishedPost(id: string): Promise<StoredPost | null> {
  const post = await readPost(id);
  return post && post.published !== false ? post : null;
}

/** مقال واحد بقراءة مفتاحه وقت الطلب: تعديله يظهر في الطلب التالي. */
async function loadOnePublishedPost(id: string): Promise<StoredPost | null> {
  const base = STATIC_BY_ID.get(id);
  const stored = base ? await getRecord<StoredPost>(BLOG_COLLECTION, id, 1) : await getRecord<StoredPost>(BLOG_COLLECTION, id);
  const record: StoredPost | null = base
    ? ({ ...(base as Article), ...(stored ?? {}), id, published: stored?.published ?? true } as StoredPost)
    : stored
      ? ({ ...stored, id, published: stored.published ?? true } as StoredPost)
      : null;
  if (!record || record.published === false) return null;
  return record;
}

/* طلب واحد = قراءة واحدة. */
export const readPublishedPostFresh = reactCache(loadOnePublishedPost);

const EDITABLE = ["titleAr", "titleEn", "excerptAr", "excerptEn", "contentAr", "contentEn", "keywordsAr", "keywordsEn", "published"] as const;

export type BlogSaveInput = Partial<Pick<StoredPost, (typeof EDITABLE)[number]>> & { id: string };

/** حفظ مقال: يُنشأ السجل أول مرة، ويُحدَّث بعدها. لا يغيّر المعرّف ولا التاريخ. */
export async function savePost(input: BlogSaveInput): Promise<{ ok: boolean; reason?: "missing" | "invalid" | "write" }> {
  const base = STATIC_BY_ID.get(input.id);
  const existing = await getRecord<StoredPost>(BLOG_COLLECTION, input.id);
  if (!base && !existing) return { ok: false, reason: "missing" };

  const patch: Record<string, unknown> = {};
  for (const key of EDITABLE) {
    const value = input[key];
    if (value === undefined) continue;
    if ((key === "titleAr" || key === "titleEn") && (typeof value !== "string" || !value.trim())) {
      return { ok: false, reason: "invalid" };
    }
    patch[key] = value;
  }
  if (Object.keys(patch).length === 0) return { ok: false, reason: "invalid" };

  const now = new Date().toISOString();
  const starting = existing ?? (base ? ({ ...(base as Article), id: input.id } as StoredPost) : null);
  if (!starting) return { ok: false, reason: "missing" };
  /* upsert واحد: لا فرع يعتمد على قراءة قد تتأخر. */
  const result = await updateRecord<StoredPost>(
    BLOG_COLLECTION,
    input.id,
    (current) => ({
      ...current,
      ...patch,
      id: input.id,
      published: (patch.published as boolean | undefined) ?? current.published ?? true,
      updatedAt: now,
    }),
    undefined,
    starting,
  );
  if (!result.ok) return { ok: false, reason: result.reason === "missing" ? "missing" : "write" };
  clearBlogCache();
  return { ok: true };
}
