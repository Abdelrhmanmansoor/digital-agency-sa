import { getCloudflareContext } from "@opennextjs/cloudflare";
import { seriesNumber } from "@/lib/invoice-view";
import { createRecord, ensureMigrated, getRecord, listRecords, nextCounterNumber, removeRecord, updateRecord } from "@/lib/record-store";

/* Upstash Redis REST API — no packages needed, works on Vercel serverless.
   On the Worker there is no Upstash configured, and the old code silently threw
   every write away: the contact form answered "Message received" while the lead
   went nowhere. When Upstash is absent the same data goes to the LEADS_KV
   namespace instead, so a lead, order or invoice survives the request. */
const REDIS_URL = process.env.UPSTASH_REDIS_REST_URL;
const REDIS_TOKEN = process.env.UPSTASH_REDIS_REST_TOKEN;

/* Vercel Blob — the durable store used when the site runs on Vercel and no
   Upstash database is configured. One JSON document per key, same shape as the
   Redis values, so nothing above this layer changes. */
const BLOB_TOKEN = process.env.BLOB_READ_WRITE_TOKEN;
const BLOB_ACCESS: "private" | "public" = process.env.BLOB_ACCESS === "public" ? "public" : "private";

async function blobGet<T>(key: string, defaultValue: T, failedValue = defaultValue): Promise<T> {
  try {
    const { list } = await import("@vercel/blob");
    const { blobs } = await list({ prefix: `kv/${key}.json`, limit: 20, token: BLOB_TOKEN });
    if (!blobs.length) return defaultValue;
    /* allowOverwrite keeps every version of the same path, and list() does not
       promise newest first. Take the most recently uploaded one, or a lead
       written after the first would read back stale. */
    const newest = blobs.reduce((a, b) =>
      new Date(a.uploadedAt).getTime() >= new Date(b.uploadedAt).getTime() ? a : b,
    );
    /* The blob URL is stable across overwrites, so the CDN can serve the
       previous body. A unique query keeps the read honest. */
    const res = await fetch(`${newest.url}?v=${Date.now()}`, {
      cache: "no-store",
      headers: BLOB_ACCESS === "private" ? { authorization: `Bearer ${BLOB_TOKEN}` } : undefined,
    });
    if (!res.ok) return failedValue;
    return (await res.json()) as T;
  } catch (e) {
    console.error("Blob GET error:", e);
    return failedValue;
  }
}

async function blobSet<T>(key: string, value: T): Promise<boolean> {
  try {
    const { put } = await import("@vercel/blob");
    await put(`kv/${key}.json`, JSON.stringify(value), {
      access: BLOB_ACCESS,
      addRandomSuffix: false,
      allowOverwrite: true,
      contentType: "application/json",
      token: BLOB_TOKEN,
    });
    return true;
  } catch (e) {
    console.error("Blob SET error:", e);
    return false;
  }
}

type KVLike = { get(key: string): Promise<string | null>; put(key: string, value: string): Promise<void> };

async function kvBinding(): Promise<KVLike | undefined> {
  try {
    const { env } = await getCloudflareContext({ async: true });
    return (env as unknown as { LEADS_KV?: KVLike }).LEADS_KV;
  } catch {
    return undefined;
  }
}

async function redisGet<T>(key: string, defaultValue: T, failedValue = defaultValue): Promise<T> {
  if (!REDIS_URL || !REDIS_TOKEN) {
    if (BLOB_TOKEN) return blobGet<T>(key, defaultValue, failedValue);
    const kv = await kvBinding();
    if (!kv) return failedValue;
    try {
      const raw = await kv.get(key);
      return raw ? (JSON.parse(raw) as T) : defaultValue;
    } catch {
      return failedValue;
    }
  }
  try {
    const res = await fetch(`${REDIS_URL}/get/${encodeURIComponent(key)}`, {
      headers: { Authorization: `Bearer ${REDIS_TOKEN}` },
      cache: "no-store",
    });
    if (!res.ok) return failedValue;
    const data = await res.json();
    if (data.error) return failedValue;
    if (!data.result) return defaultValue;
    return JSON.parse(data.result) as T;
  } catch {
    return failedValue;
  }
}

/* Returns whether the write actually landed. Callers that must not lie to a
   visitor (the contact and lead forms) check it; the rest ignore it. */
async function redisSet<T>(key: string, value: T): Promise<boolean> {
  if (!REDIS_URL || !REDIS_TOKEN) {
    if (BLOB_TOKEN) return blobSet(key, value);
    const kv = await kvBinding();
    if (!kv) {
      console.error("No store configured: refusing to pretend the write landed for", key);
      return false;
    }
    try {
      await kv.put(key, JSON.stringify(value));
      return true;
    } catch (e) {
      console.error("KV SET error:", e);
      return false;
    }
  }
  try {
    await fetch(`${REDIS_URL}/pipeline`, {
      method: "POST",
      headers: {
        Authorization: `Bearer ${REDIS_TOKEN}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify([["SET", key, JSON.stringify(value)]]),
      cache: "no-store",
    });
    return true;
  } catch (e) {
    console.error("Redis SET error:", e);
    return false;
  }
}

export interface Article {
  id: string;
  titleAr: string;
  titleEn: string;
  contentAr: string;
  contentEn: string;
  excerptAr: string;
  excerptEn: string;
  category: string;
  image: string;
  status: "draft" | "published" | "scheduled";
  publishedAt?: string;
  createdAt: string;
  updatedAt: string;
  metaTitle?: string;
  metaDescription?: string;
}

export interface Project {
  id: string;
  /** يظهر في معرض الرئيسية؟ السجل الجديد يبدأ مخفيًا حتى يظهره هو. */
  published?: boolean;
  nameAr: string;
  nameEn: string;
  descriptionAr: string;
  descriptionEn: string;
  category: string;
  image: string;
  url?: string;
  featured: boolean;
  order: number;
  createdAt: string;
}

export interface Message {
  id: string;
  name: string;
  email: string;
  phone?: string;
  subject?: string;
  message: string;
  status: "new" | "read" | "replied";
  createdAt: string;
}

const SAMPLE_ARTICLES: Article[] = [
  {
    id: "1",
    titleAr: "10 أسرار لتصميم متجر سلة يحقق مبيعات عالية",
    titleEn: "10 Secrets to Design a High-Converting Salla Store",
    contentAr: "<p>محتوى المقال الكامل هنا...</p>",
    contentEn: "<p>Full article content here...</p>",
    excerptAr: "اكتشف أهم العوامل التي تجعل متجرك على منصة سلة يتصدر المنافسة...",
    excerptEn: "Discover the key factors that make your Salla store stand out...",
    category: "سلة",
    image: "https://images.unsplash.com/photo-1556742049-0cfed4f6a45d?w=800",
    status: "published",
    publishedAt: "2025-01-15T00:00:00.000Z",
    createdAt: "2025-01-14T00:00:00.000Z",
    updatedAt: "2025-01-15T00:00:00.000Z",
  },
  {
    id: "2",
    titleAr: "دليل التسويق الرقمي لأصحاب المتاجر",
    titleEn: "Digital Marketing Guide for Store Owners",
    contentAr: "<p>محتوى المقال الكامل...</p>",
    contentEn: "<p>Full content...</p>",
    excerptAr: "كل ما تحتاج معرفته عن التسويق الرقمي...",
    excerptEn: "Everything you need to know about digital marketing...",
    category: "تسويق",
    image: "https://images.unsplash.com/photo-1460925895917-afdab827c52f?w=800",
    status: "published",
    publishedAt: "2025-01-10T00:00:00.000Z",
    createdAt: "2025-01-09T00:00:00.000Z",
    updatedAt: "2025-01-10T00:00:00.000Z",
  },
];

const SAMPLE_PROJECTS: Project[] = [
  {
    id: "1",
    nameAr: "TF1ONE — منصة التوظيف الرياضي",
    nameEn: "TF1ONE — Sports Employment Platform",
    descriptionAr: "أول منصة توظيف رياضي ووكالة لاعبين في المملكة العربية السعودية",
    descriptionEn: "Saudi Arabia's first sports employment & player agency platform",
    category: "websites",
    image: "https://images.unsplash.com/photo-1574629810360-7efbbe195018?w=800&q=80",
    url: "https://www.tf1one.sa/",
    featured: true,
    order: 1,
    createdAt: "2024-01-01T00:00:00.000Z",
  },
  {
    id: "26",
    nameAr: "جوخ — مجوهرات فاخرة",
    nameEn: "JOGH — Luxury Jewelry",
    descriptionAr: "متجر إلكتروني فاخر للمجوهرات والإكسسوارات يجمع بين الأصالة واللمسة العصرية، مع خامات مختارة بعناية وفخامة تنبع من الهوية",
    descriptionEn: "Premium e-commerce store for luxury jewelry and accessories blending authenticity with modern elegance, featuring carefully selected materials",
    category: "websites",
    image: "https://images.unsplash.com/photo-1515562141207-7a88fb7ce338?w=800&q=80",
    url: "https://joghstore.com/ar/",
    featured: true,
    order: 2,
    createdAt: "2025-03-01T00:00:00.000Z",
  },
  {
    id: "2",
    nameAr: "سرداب — أزياء فاخرة",
    nameEn: "Serdab — Luxury Fashion",
    descriptionAr: "متجر سلة متكامل لعلامة الأزياء الفاخرة سرداب",
    descriptionEn: "Full Salla store for luxury fashion brand Serdab",
    category: "salla",
    image: "https://images.unsplash.com/photo-1490481651871-ab68de25d43d?w=800&q=80",
    url: "#",
    featured: true,
    order: 2,
    createdAt: "2024-02-01T00:00:00.000Z",
  },
  {
    id: "3",
    nameAr: "برونز عباية",
    nameEn: "Bronze Abaya",
    descriptionAr: "هوية بصرية كاملة ومتجر سلة لعلامة برونز للعبايات الفاخرة",
    descriptionEn: "Complete brand identity & Salla store for Bronze Abaya luxury brand",
    category: "branding",
    image: "https://images.unsplash.com/photo-1558618666-fcd25c85cd64?w=800&q=80",
    url: "#",
    featured: false,
    order: 3,
    createdAt: "2024-02-15T00:00:00.000Z",
  },
  {
    id: "4",
    nameAr: "عود الصفوة",
    nameEn: "Oud Al Safwa",
    descriptionAr: "تصميم متجر سلة وهوية بصرية لعلامة عود الصفوة الفاخرة",
    descriptionEn: "Salla store design & branding for Oud Al Safwa luxury brand",
    category: "salla",
    image: "https://images.unsplash.com/photo-1599839619163-e50d71fce4ac?w=800&q=80",
    url: "#",
    featured: false,
    order: 4,
    createdAt: "2024-03-01T00:00:00.000Z",
  },
  {
    id: "5",
    nameAr: "بانافع للعود",
    nameEn: "Banafa for Oud",
    descriptionAr: "إدارة حملات إعلانية وتسويق رقمي لمتجر بانافع للعود",
    descriptionEn: "Ad campaign management & digital marketing for Banafa Oud store",
    category: "marketing",
    image: "https://images.unsplash.com/photo-1547471080-7cc2caa01a7e?w=800&q=80",
    url: "#",
    featured: false,
    order: 5,
    createdAt: "2024-03-15T00:00:00.000Z",
  },
  {
    id: "6",
    nameAr: "JR Line",
    nameEn: "JR Line",
    descriptionAr: "هوية بصرية فاخرة وثيم سلة مخصص لعلامة JR Line",
    descriptionEn: "Luxury brand identity & custom Salla theme for JR Line",
    category: "branding",
    image: "https://images.unsplash.com/photo-1441984904996-e0b6ba687e04?w=800&q=80",
    url: "#",
    featured: false,
    order: 6,
    createdAt: "2024-04-01T00:00:00.000Z",
  },
  {
    id: "7",
    nameAr: "عسل وعافية",
    nameEn: "Asal & Afia",
    descriptionAr: "تصميم متجر سلة وإطلاق حملة تسويقية لمتجر عسل وعافية",
    descriptionEn: "Salla store design & marketing campaign launch for Asal & Afia",
    category: "salla",
    image: "https://images.unsplash.com/photo-1558642452-9d2a7deb7f62?w=800&q=80",
    url: "#",
    featured: false,
    order: 7,
    createdAt: "2024-04-15T00:00:00.000Z",
  },
  {
    id: "8",
    nameAr: "دارلينا",
    nameEn: "Darlena",
    descriptionAr: "هوية بصرية وتصميم متجر سلة لعلامة دارلينا للأزياء",
    descriptionEn: "Brand identity & Salla store design for Darlena fashion brand",
    category: "branding",
    image: "https://images.unsplash.com/photo-1469334031218-e382a71b716b?w=800&q=80",
    url: "#",
    featured: false,
    order: 8,
    createdAt: "2024-05-01T00:00:00.000Z",
  },
  {
    id: "9",
    nameAr: "العواج للعسل",
    nameEn: "Al Awaj Honey",
    descriptionAr: "تصميم وإطلاق متجر سلة لمنتجات العواج الطبيعية",
    descriptionEn: "Salla store design & launch for Al Awaj natural products",
    category: "salla",
    image: "https://images.unsplash.com/photo-1587049352846-4a222e784d38?w=800&q=80",
    url: "#",
    featured: false,
    order: 9,
    createdAt: "2024-05-15T00:00:00.000Z",
  },
  {
    id: "10",
    nameAr: "إبرة وخيط",
    nameEn: "Needle & Thread",
    descriptionAr: "تصميم متجر سلة لعلامة إبرة وخيط للأزياء والخياطة",
    descriptionEn: "Salla store design for Needle & Thread fashion brand",
    category: "salla",
    image: "https://images.unsplash.com/photo-1558171813-1ea5d394b768?w=800&q=80",
    url: "#",
    featured: false,
    order: 10,
    createdAt: "2024-06-01T00:00:00.000Z",
  },
  {
    id: "11",
    nameAr: "السعودي ترند",
    nameEn: "Saudi Trend",
    descriptionAr: "إدارة سوشيال ميديا وحملات إعلانية للسعودي ترند",
    descriptionEn: "Social media management & ad campaigns for Saudi Trend",
    category: "marketing",
    image: "https://images.unsplash.com/photo-1611162617213-7d7a39e9b1d7?w=800&q=80",
    url: "#",
    featured: false,
    order: 11,
    createdAt: "2024-06-15T00:00:00.000Z",
  },
  {
    id: "12",
    nameAr: "زيت الزيتون روماني",
    nameEn: "Romany Olive Oil",
    descriptionAr: "تصميم هوية بصرية كاملة لمنتجات زيت الزيتون روماني",
    descriptionEn: "Full brand identity design for Romany Olive Oil products",
    category: "branding",
    image: "https://images.unsplash.com/photo-1474979266404-7eaacbcd87c5?w=800&q=80",
    url: "#",
    featured: false,
    order: 12,
    createdAt: "2024-07-01T00:00:00.000Z",
  },
  {
    id: "13",
    nameAr: "JOGH — مجوهرات",
    nameEn: "JOGH — Jewelry",
    descriptionAr: "موقع احترافي وهوية بصرية لعلامة JOGH للمجوهرات الفاخرة",
    descriptionEn: "Professional website & brand identity for JOGH luxury jewelry brand",
    category: "websites",
    image: "https://images.unsplash.com/photo-1515562141207-7a88fb7ce338?w=800&q=80",
    url: "https://www.jogh.sa",
    featured: false,
    order: 13,
    createdAt: "2024-07-15T00:00:00.000Z",
  },
  {
    id: "14",
    nameAr: "LP — أزياء",
    nameEn: "LP — Fashion",
    descriptionAr: "تصميم ثيم سلة مخصص وإطلاق تسويقي لعلامة LP",
    descriptionEn: "Custom Salla theme & marketing launch for LP brand",
    category: "salla",
    image: "https://images.unsplash.com/photo-1445205170230-053b83016050?w=800&q=80",
    url: "#",
    featured: false,
    order: 14,
    createdAt: "2024-08-01T00:00:00.000Z",
  },
  {
    id: "15",
    nameAr: "متجر العطور الفاخرة",
    nameEn: "Luxury Perfume Store",
    descriptionAr: "تصميم متجر سلة لمجموعة عطور شرقية فاخرة",
    descriptionEn: "Salla store design for a luxury oriental perfume collection",
    category: "salla",
    image: "https://images.unsplash.com/photo-1523293182086-7651a899d37f?w=800&q=80",
    url: "#",
    featured: false,
    order: 15,
    createdAt: "2024-08-15T00:00:00.000Z",
  },
  {
    id: "16",
    nameAr: "تطبيق خدمات منزلية",
    nameEn: "Home Services App",
    descriptionAr: "تطوير تطبيق ويب لخدمات صيانة وتنظيف المنازل",
    descriptionEn: "Web app development for home maintenance & cleaning services",
    category: "websites",
    image: "https://images.unsplash.com/photo-1558618666-fcd25c85cd64?w=800&q=80",
    url: "https://www.mrsool.sa",
    featured: false,
    order: 16,
    createdAt: "2024-09-01T00:00:00.000Z",
  },
  {
    id: "17",
    nameAr: "متجر التمور الفاخرة",
    nameEn: "Premium Dates Store",
    descriptionAr: "متجر سلة متكامل مع حملة تسويقية لتمور فاخرة سعودية",
    descriptionEn: "Full Salla store + marketing campaign for premium Saudi dates",
    category: "salla",
    image: "https://images.unsplash.com/photo-1586201375761-83865001e31c?w=800&q=80",
    url: "#",
    featured: false,
    order: 17,
    createdAt: "2024-09-15T00:00:00.000Z",
  },
  {
    id: "18",
    nameAr: "علامة العبايات الفاخرة",
    nameEn: "Luxury Abaya Brand",
    descriptionAr: "هوية بصرية وثيم سلة مخصص لعلامة عبايات فاخرة",
    descriptionEn: "Brand identity & custom Salla theme for a luxury abaya brand",
    category: "branding",
    image: "https://images.unsplash.com/photo-1583394293869-55b27ba4dc4f?w=800&q=80",
    url: "#",
    featured: false,
    order: 18,
    createdAt: "2024-10-01T00:00:00.000Z",
  },
  {
    id: "19",
    nameAr: "حملة سناب شات",
    nameEn: "Snapchat Campaign",
    descriptionAr: "إدارة حملة سناب شات بميزانية 50 ألف ريال لمتجر إلكتروني",
    descriptionEn: "Snapchat campaign management with 50K SAR budget for e-store",
    category: "marketing",
    image: "https://images.unsplash.com/photo-1611162617213-7d7a39e9b1d7?w=800&q=80",
    url: "#",
    featured: false,
    order: 19,
    createdAt: "2024-10-15T00:00:00.000Z",
  },
  {
    id: "20",
    nameAr: "متجر المنتجات الطبيعية",
    nameEn: "Natural Products Store",
    descriptionAr: "تصميم وإطلاق متجر سلة لمنتجات طبيعية وعضوية",
    descriptionEn: "Design & launch of Salla store for natural & organic products",
    category: "salla",
    image: "https://images.unsplash.com/photo-1542838132-92c53300491e?w=800&q=80",
    url: "#",
    featured: false,
    order: 20,
    createdAt: "2024-11-01T00:00:00.000Z",
  },
  {
    id: "21",
    nameAr: "موقع شركة تقنية",
    nameEn: "Tech Company Website",
    descriptionAr: "موقع احترافي لشركة تقنية سعودية مع لوحة تحكم مخصصة",
    descriptionEn: "Professional website for Saudi tech company with custom dashboard",
    category: "websites",
    image: "https://images.unsplash.com/photo-1467232004584-a241de8bcf5d?w=800&q=80",
    url: "https://www.stc.com.sa",
    featured: false,
    order: 21,
    createdAt: "2024-11-15T00:00:00.000Z",
  },
  {
    id: "22",
    nameAr: "متجر الملابس الرياضية",
    nameEn: "Sportswear Store",
    descriptionAr: "تصميم متجر سلة لعلامة ملابس رياضية سعودية ناشئة",
    descriptionEn: "Salla store design for emerging Saudi sportswear brand",
    category: "salla",
    image: "https://images.unsplash.com/photo-1571019613454-1cb2f99b2d8b?w=800&q=80",
    url: "#",
    featured: false,
    order: 22,
    createdAt: "2024-12-01T00:00:00.000Z",
  },
  {
    id: "23",
    nameAr: "هوية مطعم فاخر",
    nameEn: "Luxury Restaurant Identity",
    descriptionAr: "هوية بصرية كاملة لمطعم فاخر في الرياض",
    descriptionEn: "Complete visual identity for a luxury restaurant in Riyadh",
    category: "branding",
    image: "https://images.unsplash.com/photo-1517248135467-4c7edcad34c4?w=800&q=80",
    url: "#",
    featured: false,
    order: 23,
    createdAt: "2024-12-15T00:00:00.000Z",
  },
  {
    id: "24",
    nameAr: "حملة انستغرام وتيك توك",
    nameEn: "Instagram & TikTok Campaign",
    descriptionAr: "حملة محتوى شهرية على انستغرام وتيك توك لعلامة أزياء",
    descriptionEn: "Monthly content campaign on Instagram & TikTok for fashion brand",
    category: "marketing",
    image: "https://images.unsplash.com/photo-1611162616305-c69b3037e8aa?w=800&q=80",
    url: "#",
    featured: false,
    order: 24,
    createdAt: "2025-01-01T00:00:00.000Z",
  },
  {
    id: "25",
    nameAr: "متجر الإلكترونيات",
    nameEn: "Electronics Store",
    descriptionAr: "تصميم وإعداد متجر سلة لبيع الإلكترونيات والأجهزة الذكية",
    descriptionEn: "Design & setup of Salla store for electronics & smart devices",
    category: "salla",
    image: "https://images.unsplash.com/photo-1518770660439-4636190af475?w=800&q=80",
    url: "#",
    featured: false,
    order: 25,
    createdAt: "2025-01-15T00:00:00.000Z",
  },
];


/* ── مجموعات السجلات ────────────────────────────────────────────────────────
   كل مجموعة (فواتير، عقود، طلبات، رسائل، مقالات، أعمال) صارت سجلًا لكل عنصر
   بدل مصفوفة واحدة. القراءة تسقط إلى المصفوفة القديمة ما دام لم يُكتب شيء،
   وأول كتابة تنقل القديم مرة واحدة. */
export class StoreConflictError extends Error {
  constructor(public current: unknown) {
    super("conflict");
    this.name = "StoreConflictError";
  }
}

async function listCollection<T extends { id: string }>(collection: string, legacyKey: string, fallback: T[]): Promise<T[]> {
  const listed = await listRecords<T>(collection);
  if (listed.ok && listed.records.length > 0) {
    return [...listed.records].sort((a, b) =>
      String((b as { createdAt?: string }).createdAt ?? "").localeCompare(String((a as { createdAt?: string }).createdAt ?? "")),
    );
  }
  return await redisGet<T[]>(legacyKey, fallback);
}

async function writeGuard(collection: string, legacyKey: string): Promise<void> {
  await ensureMigrated(collection, () => redisGet<{ id: string }[]>(legacyKey, []));
}

/* ── عدّاد المستندات ────────────────────────────────────────────────────────
   الرقم لا يُشتق من قائمة المستندات الموجودة: حذف فاتورة كان يُعيد رقمها إلى
   فاتورة عميل آخر. العدّاد سجل واحد لا ينقص أبدًا، يُبذر مرة واحدة بأعلى رقم
   صدر فعلًا، ثم يزيد واحدًا مع كل مستند. */
const COUNTERS = "counters";

/* أرضية ترقيم العقود: أول عقد صدر كان C-2026-001، فلا يُعاد رقم دونه. */
export const CONTRACT_NUMBER_FLOOR = 2;

/* آخر رقم فاتورة صدر فعلًا في الإنتاج. يُرفع يدويًا مع كل إصدار جديد. */
const INVOICE_NUMBER_FLOOR = 77;

export class DocumentNumberError extends Error {
  constructor(message = "document-number-unavailable") {
    super(message);
    this.name = "DocumentNumberError";
  }
}

/* إسناد رقم مستند: بلا قفل، وبكتابة شرطية واحدة.
   كل رقم يُحجز بسجل خاص به (`invoice:78`) بكتابة ifAbsent: المخزن نفسه هو من
   يحكم من أخذ الرقم. لا قفل على العدّاد ولا انتظار، فلا يمكن أن يصير «مشغول».
   من يخسر الحجز يجرّب الرقم التالي، حتى يجد رقمًا حرًا. */
async function nextDocumentNumber(
  name: string,
  floor: number,
  seed: () => Promise<number>,
  format: (value: number) => string,
): Promise<string> {
  /* عدّاد المخزن أولًا (D1): تحديث واحد ذرّي، لا قفل ولا انتظار ولا تصادم. */
  const fromCounter = await nextCounterNumber(name, floor);
  if (fromCounter !== null) return format(fromCounter);

  const pointer = await getRecord<{ id: string; value: number }>(COUNTERS, name);
  /* الأرضية في الكود: عدّاد يبدأ من الصفر أو من المستندات الموجودة يعيد إصدار
     أرقام صدرت فعلًا. البذرة تُقرأ مرة واحدة فقط عند أول استخدام. */
  const base = Math.max(
    typeof pointer?.value === "number" ? pointer.value : 0,
    pointer ? 0 : await seed(),
    floor,
  );

  let candidate = base + 1;
  for (let attempt = 0; attempt < 60; attempt += 1) {
    const claim = await createRecord<{ id: string; value: number }>(COUNTERS, { id: `${name}:${candidate}`, value: candidate });
    if (claim.ok) {
      /* مؤشر العدّاد للقراءة السريعة في المرة القادمة. ليس سلطة: الحجز هو السلطة. */
      void updateRecord<{ id: string; value: number }>(COUNTERS, name, () => ({ id: name, value: candidate }), undefined, {
        id: name,
        value: candidate,
      }).catch(() => undefined);
      return format(candidate);
    }
    if (claim.reason === "conflict") {
      candidate += 1;
      continue;
    }
    /* المخزن لم يجب: محاولة أخرى بالرقم نفسه قبل الحكم بالفشل. */
    await new Promise((resolve) => setTimeout(resolve, 60));
  }
  throw new DocumentNumberError(`counter ${name}: exhausted`);
}

/* إنشاء مستند مرقّم: يحاول بالأرقام التالية عند التعارض بدل أن يفشل برسالة
   غامضة. ثلاث محاولات ثم خطأ صريح. */
async function createNumbered<T extends { id: string }>(
  make: (number: string) => T,
  create: (record: T) => Promise<{ ok: true; record: T } | { ok: false; reason: string }>,
  nextNumberFor: () => Promise<string>,
): Promise<T> {
  let lastReason = "unknown";
  for (let attempt = 0; attempt < 3; attempt += 1) {
    const record = make(await nextNumberFor());
    const result = await create(record);
    if (result.ok) return result.record;
    lastReason = result.reason;
    if (result.reason !== "conflict") break;
  }
  throw new DocumentNumberError(`numbered create failed: ${lastReason}`);
}

function nextNumber(prefix: string, existing: string[]): string {
  let highest = 0;
  const pattern = new RegExp(`^${prefix}-\\d{4}-(\\d+)$`);
  for (const number of existing) {
    const match = pattern.exec(number ?? "");
    if (match) highest = Math.max(highest, Number(match[1]));
  }
  return `${prefix}-${new Date().getFullYear()}-${String(highest + 1).padStart(3, "0")}`;
}

/* قراءة سجل بمعرّفه: قراءة المفتاح مباشرة (لا قائمة تتأخر)، ثم نافذة صبر
   أطول قبل الحكم بالغياب. القائمة تبقى احتياطًا للسجلات الثابتة في الكود. */
async function readRecordById<T extends { id: string }>(collection: string, id: string): Promise<T | null> {
  const first = await getRecord<T>(collection, id);
  if (first) return first;
  return await getRecord<T>(collection, id, 8);
}

export const articlesDB = {
  getAll: () => listCollection<Article>("articles", "articles", SAMPLE_ARTICLES),
  getById: async (id: string) => (await listCollection<Article>("articles", "articles", SAMPLE_ARTICLES)).find((a) => a.id === id),
  create: async (article: Omit<Article, "id" | "createdAt" | "updatedAt">) => {
    await writeGuard("articles", "articles");
    const newArticle: Article = {
      ...article,
      id: `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };
    const result = await createRecord<Article>("articles", newArticle);
    if (!result.ok) throw new Error(`article create failed: ${result.reason}`);
    return result.record;
  },
  update: async (id: string, updates: Partial<Article>) => {
    await writeGuard("articles", "articles");
    const result = await updateRecord<Article>("articles", id, (current) => ({
      ...current,
      ...updates,
      updatedAt: new Date().toISOString(),
    }));
    if (!result.ok) return undefined;
    return result.record;
  },
  delete: async (id: string) => {
    await writeGuard("articles", "articles");
    const result = await removeRecord("articles", id);
    return result.ok;
  },
};

export const projectsDB = {
  getAll: () => listCollection<Project>("projects", "projects", SAMPLE_PROJECTS),
  getById: async (id: string) => (await readRecordById<Project>("projects", id)) ?? (await listCollection<Project>("projects", "projects", SAMPLE_PROJECTS)).find((p) => p.id === id),
  create: async (project: Omit<Project, "id" | "createdAt">) => {
    await writeGuard("projects", "projects");
    const newProject: Project = { ...project, id: `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`, createdAt: new Date().toISOString() };
    const result = await createRecord<Project>("projects", newProject);
    if (!result.ok) throw new Error(`project create failed: ${result.reason}`);
    return result.record;
  },
  update: async (id: string, updates: Partial<Project>, base?: Project) => {
    await writeGuard("projects", "projects");
    const result = await updateRecord<Project>("projects", id, (current) => ({ ...current, ...updates }), undefined, base);
    if (!result.ok) return undefined;
    return result.record;
  },
  delete: async (id: string) => {
    await writeGuard("projects", "projects");
    const result = await removeRecord("projects", id);
    return result.ok;
  },
};

export const messagesDB = {
  getAll: () => listCollection<Message>("messages", "messages", []),
  readInbox: async () => {
    const listed = await listRecords<Message>("messages");
    if (!listed.ok) return null;
    if (listed.records.length > 0) {
      return listed.records.sort((a, b) => String(b.createdAt ?? "").localeCompare(String(a.createdAt ?? "")));
    }
    return await redisGet<unknown>("messages", [], null);
  },
  create: async (message: Omit<Message, "id" | "createdAt" | "status">) => {
    await writeGuard("messages", "messages");
    const newMessage: Message = {
      ...message,
      id: `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
      status: "new",
      createdAt: new Date().toISOString(),
    };
    const result = await createRecord<Message>("messages", newMessage);
    return { message: newMessage, stored: result.ok };
  },
  update: async (id: string, status: Message["status"]) => {
    await writeGuard("messages", "messages");
    const result = await updateRecord<Message>("messages", id, (current) => ({ ...current, status }));
    return result.ok;
  },
  delete: async (id: string) => {
    await writeGuard("messages", "messages");
    const result = await removeRecord("messages", id);
    return result.ok;
  },
};

// ── Auto-increment counter via Redis INCR ─────────────────────────────────────
async function redisIncr(key: string): Promise<number> {
  if (!REDIS_URL || !REDIS_TOKEN) return Date.now();
  try {
    const res = await fetch(`${REDIS_URL}/pipeline`, {
      method: "POST",
      headers: {
        Authorization: `Bearer ${REDIS_TOKEN}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify([["INCR", key]]),
      cache: "no-store",
    });
    const data = await res.json();
    return data[0]?.result ?? 1;
  } catch {
    return 1;
  }
}

// ── Invoice ───────────────────────────────────────────────────────────────────
export interface InvoiceItem {
  id: string;
  descAr: string;
  descEn: string;
  qty: number;
  unitPrice: number;
  total: number;
}

// Payment method types
export type PaymentMethodType = "bank" | "western_union" | "paypal" | "cash" | "instapay" | "vodafone_cash";

export interface PaymentMethod {
  type: PaymentMethodType;
  // Bank Transfer
  bankName?: string;
  iban?: string;
  accountHolder?: string;
  accountNumber?: string;
  swiftCode?: string;
  // Western Union / Money Transfer
  receiverName?: string;
  receiverCountry?: string;
  receiverCity?: string;
  receiverPhone?: string;
  // PayPal
  paypalEmail?: string;
  // Vodafone Cash / InstaPay
  walletNumber?: string;
  walletHolder?: string;
}

/* ── خيارات الدفع الظاهرة للعميل ───────────────────────────────────────────
   نظام `PaymentMethod` أعلاه بقي كما هو للفواتير القديمة. هذا النموذج الجديد
   هو ما يراه العميل في الرابط الخاص: قائمة مفتوحة، كل وسيلة تُفعّل أو تُطفأ
   على حدة، وكل حقل اختياري حتى تصلح البنية لأي وسيلة (تحويل بنكي، ويسترن
   يونيون، باي بال، رابط Stripe، أو وسيلة مخصّصة بالكامل). */
export type PaymentOptionKind =
  | "bank"
  | "western_union"
  | "paypal"
  | "stripe"
  | "custom";

export interface PaymentOption {
  id: string;
  kind: PaymentOptionKind;
  /** يظهر للعميل كعنوان للبطاقة، مثل: «تحويل بنكي — الراجحي» */
  label: string;
  labelEn?: string;
  /** الوسائل غير المفعّلة لا تُرسل إلى صفحة العميل إطلاقًا */
  enabled: boolean;
  accountHolder?: string;
  accountNumber?: string;
  iban?: string;
  swift?: string;
  bankName?: string;
  country?: string;
  /** بريد إلكتروني أو رقم محفظة أو أي معرّف دفع آخر */
  identifier?: string;
  /** تعليمات حرة تُعرض أسفل البطاقة */
  instructions?: string;
  instructionsEn?: string;
  /** رابط دفع خارجي (Stripe / PayPal.me / أي بوابة) */
  link?: string;
}

// Previous payment record
export interface PaymentRecord {
  id: string;
  date: string;
  amount: number;
  method: PaymentMethodType;
  transferNumber?: string; // رقم الحوالة
  notes?: string;
}

// Additional costs (hosting, fees, etc.)
export interface AdditionalCost {
  id: string;
  descAr: string;
  descEn?: string;
  amount: number;
  type: "hosting" | "domain" | "fee" | "other";
}

export interface Invoice {
  id: string;
  number: string;
  template: "classic" | "modern" | "minimal";
  clientName: string;
  clientEmail: string;
  clientPhone: string;
  clientCompany?: string;
  items: InvoiceItem[];
  subtotal: number;
  vatRate: number;
  vat: number;
  total: number;
  currency: "SAR" | "USD" | "EGP" | "EUR";
  status: "draft" | "sent" | "paid" | "partial" | "cancelled";
  issueDate: string;
  dueDate: string;
  notes?: string;
  notesAr?: string;
  
  // Legacy bank fields (kept for compatibility)
  bankName?: string;
  iban?: string;
  accountHolder?: string;
  
  // New payment methods system
  paymentMethods?: PaymentMethod[];
  selectedPaymentMethod?: PaymentMethodType;
  
  // Payment history
  payments?: PaymentRecord[];
  totalPaid?: number;
  remainingBalance?: number;
  
  // Additional costs
  additionalCosts?: AdditionalCost[];
  additionalCostsTotal?: number;
  
  // Related invoices (for tracking)
  relatedInvoices?: string[]; // Invoice numbers
  parentInvoice?: string; // If this is a follow-up invoice

  // ── عنوان الفاتورة وهويتها البصرية ────────────────────────────────────────
  titleAr?: string;
  titleEn?: string;
  /** مسار شعار بديل (افتراضيًا /logo-ink.png) */
  logoUrl?: string;
  thankYouAr?: string;
  thankYouEn?: string;

  // ── الخصم والإعفاء الضريبي ────────────────────────────────────────────────
  discount?: number;                       // القيمة المُدخلة (مبلغ أو نسبة)
  discountType?: "amount" | "percent";
  discountAmount?: number;                 // القيمة المحسوبة بالعملة
  /** فاتورة غير خاضعة لضريبة القيمة المضافة — تُطبع كسطر صريح للعميل */
  vatExempt?: boolean;

  // ── وسائل الدفع الظاهرة للعميل ────────────────────────────────────────────
  paymentOptions?: PaymentOption[];

  // ── الرابط الخاص القابل للمشاركة ──────────────────────────────────────────
  /** معرّف عشوائي مشفّر (12 حرفًا) — هو ما يظهر في /invoice/<publicId> */
  publicId?: string;
  shareEnabled?: boolean;
  /** SHA-256 لكلمة المرور + سرّ الخادم. لا تُخزّن كلمة المرور نفسها أبدًا. */
  sharePasswordHash?: string;
  shareExpiresAt?: string;
  shareCreatedAt?: string;
  lastViewedAt?: string;
  viewCount?: number;
  
  createdAt: string;
  updatedAt: string;
}

export const invoicesDB = {
  getAll: () => listCollection<Invoice>("invoices", "invoices", []),
  getById: async (id: string) => await readRecordById<Invoice>("invoices", id),
  /* البحث بالمعرّف العام: الرابط الخاص يعمل بمسح القائمة، وهي صغيرة عند هذا الحجم. */
  getByPublicId: async (publicId: string) => {
    if (!publicId) return undefined;
    return (await listCollection<Invoice>("invoices", "invoices", [])).find((inv) => inv.publicId === publicId);
  },
  /** عدّاد مشاهدات خفيف — لا يكسر شيئًا إذا فشل */
  recordView: async (id: string) => {
    await writeGuard("invoices", "invoices");
    await updateRecord<Invoice>("invoices", id, (inv) => ({
      ...inv,
      viewCount: (inv.viewCount ?? 0) + 1,
      lastViewedAt: new Date().toISOString(),
    }));
  },
  create: async (data: Omit<Invoice, "id" | "number" | "createdAt" | "updatedAt">) => {
    await writeGuard("invoices", "invoices");
    return await createNumbered<Invoice>(
      (number) => ({
        ...data,
        id: `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
        number,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      }),
      (record) => createRecord<Invoice>("invoices", record),
      () =>
        nextDocumentNumber(
          "invoices",
          /* أُصدرت حتى S0000077 الليلة (S0000074–S0000077 وثائق اختبار).
             الأرضية تمنع إعادة إصدار أي رقم منها. */
          INVOICE_NUMBER_FLOOR,
          async () => {
            const all = await listCollection<Invoice>("invoices", "invoices", []);
            let highest = 0;
            for (const invoice of all) {
              const match = /^S(\d{5,})$/.exec((invoice.number ?? "").trim());
              if (match) highest = Math.max(highest, Number(match[1]));
            }
            return highest;
          },
          (value) => seriesNumber(value),
        ),
    );
  },
  /* الكتابة تُرفض إن كانت الفاتورة تغيّرت منذ قرأها المستخدم، بدل أن تكتب فوقها. */
  update: async (id: string, updates: Partial<Invoice>, expectedVersion?: number, base?: Invoice) => {
    await writeGuard("invoices", "invoices");
    const result = await updateRecord<Invoice>(
      "invoices",
      id,
      (current) => ({ ...current, ...updates, updatedAt: new Date().toISOString() }),
      expectedVersion,
      base,
    );
    if (!result.ok) {
      if (result.reason === "conflict") throw new StoreConflictError(result.current);
      return undefined;
    }
    return result.record;
  },
  delete: async (id: string, expectedVersion?: number) => {
    await writeGuard("invoices", "invoices");
    const result = await removeRecord("invoices", id, expectedVersion);
    if (!result.ok) {
      if (result.reason === "conflict") throw new StoreConflictError(result.current);
      return false;
    }
    return true;
  },
};

// ── Contract ──────────────────────────────────────────────────────────────────
export interface Contract {
  id: string;
  number: string;
  type: "service-agreement" | "maintenance" | "marketing" | "custom";

  // ── الطرف الأول (Service Provider) ─────────────────────────────────────────
  providerType?: "institution" | "individual-saudi" | "individual-expat";
  providerEntityName?: string;   // اسم المؤسسة / الشركة
  providerOwnerName?: string;    // اسم المالك / الممثل القانوني
  providerFullName?: string;     // الاسم الكامل (للأفراد)
  providerNationalId?: string;   // رقم الهوية الوطنية
  providerIqama?: string;        // رقم الإقامة
  providerIqamaExpiry?: string;  // تاريخ انتهاء الإقامة
  providerFreelanceDoc?: string; // رقم وثيقة العمل الحر
  providerCR?: string;           // رقم السجل التجاري
  providerVAT?: string;          // رقم ضريبة القيمة المضافة
  providerProfession?: string;   // المهنة / النشاط
  providerPhone?: string;
  providerEmail?: string;
  providerAddress?: string;
  providerCity?: string;

  // ── الطرف الثاني (Client) ───────────────────────────────────────────────────
  clientType?: "individual" | "institution";
  clientName: string;
  clientNationalId?: string;
  clientIqama?: string;          // رقم إقامة العميل
  clientCR?: string;             // سجل تجاري العميل
  clientVAT?: string;            // رقم ضريبة القيمة المضافة العميل
  clientPhone: string;
  clientEmail: string;
  clientAddress?: string;
  clientCompany?: string;        // اسم مؤسسة / شركة العميل

  // ── الخدمة ──────────────────────────────────────────────────────────────────
  serviceTitle: string;
  serviceTitleAr: string;
  serviceDescription: string;
  serviceDescriptionAr: string;

  // ── المالية ─────────────────────────────────────────────────────────────────
  totalAmount: number;
  paymentTerms: "full" | "50-50" | "3-installments" | "custom";
  paymentNotes?: string;
  revisions?: number;            // عدد جولات المراجعة
  penaltyPerDay?: number;        // غرامة التأخير اليومية (ريال)

  // ── التنفيذ ─────────────────────────────────────────────────────────────────
  startDate: string;
  deliveryDays: number;
  deliverables: string[];

  // ── القانوني ────────────────────────────────────────────────────────────────
  jurisdiction: string;
  useArbitration?: boolean;      // true = SCCA التحكيم، false = المحاكم التجارية

  status: "draft" | "active" | "completed" | "terminated";
  createdAt: string;
  updatedAt: string;
}

// ── Store Orders (المتجر الإلكتروني) ──────────────────────────────────────────
export interface StoreOrderItem {
  productId: string;
  nameAr: string;
  nameEn: string;
  unitPrice: number; // server-verified price from lib/store-data.ts
  qty: number;
  lineTotal: number;
}

export interface StoreOrder {
  id: string;
  number: string; // ORD-{year}-001
  customer: {
    name: string;
    phone: string;
    email?: string;
    city?: string;
    country?: string;
  };
  items: StoreOrderItem[];
  subtotal: number;
  vatRate: number;
  vatAmount: number;
  total: number;
  currency: "SAR";
  paymentMethod: "whatsapp" | "bank_transfer";
  notes?: string;
  status: "pending" | "confirmed" | "in_progress" | "delivered" | "cancelled";
  locale: string;
  createdAt: string;
  updatedAt: string;
}

export const storeOrdersDB = {
  getAll: () => listCollection<StoreOrder>("store_orders", "store_orders", []),
  getById: async (id: string) => await readRecordById<StoreOrder>("store_orders", id),
  create: async (data: Omit<StoreOrder, "id" | "number" | "createdAt" | "updatedAt">) => {
    await writeGuard("store_orders", "store_orders");
    return await createNumbered<StoreOrder>(
      (number) => ({
        ...data,
        id: `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
        number,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      }),
      (record) => createRecord<StoreOrder>("store_orders", record),
      () =>
        nextDocumentNumber(
          "orders",
          0,
          async () => {
            const all = await listCollection<StoreOrder>("store_orders", "store_orders", []);
            let highest = 0;
            for (const order of all) {
              const match = /^ORD-\d{4}-(\d+)$/.exec((order.number ?? "").trim());
              if (match) highest = Math.max(highest, Number(match[1]));
            }
            return highest;
          },
          (value) => `ORD-${new Date().getFullYear()}-${String(value).padStart(3, "0")}`,
        ),
    );
  },
  updateStatus: async (id: string, status: StoreOrder["status"], base?: StoreOrder) => {
    await writeGuard("store_orders", "store_orders");
    const result = await updateRecord<StoreOrder>(
      "store_orders",
      id,
      (current) => ({ ...current, status, updatedAt: new Date().toISOString() }),
      undefined,
      base,
    );
    return result.ok;
  },
  update: async (id: string, updates: Partial<StoreOrder>, expectedVersion?: number, base?: StoreOrder) => {
    await writeGuard("store_orders", "store_orders");
    const result = await updateRecord<StoreOrder>(
      "store_orders",
      id,
      (current) => ({ ...current, ...updates, updatedAt: new Date().toISOString() }),
      expectedVersion,
      base,
    );
    if (!result.ok) {
      if (result.reason === "conflict") throw new StoreConflictError(result.current);
      return undefined;
    }
    return result.record;
  },
  delete: async (id: string, expectedVersion?: number) => {
    await writeGuard("store_orders", "store_orders");
    const result = await removeRecord("store_orders", id, expectedVersion);
    if (!result.ok) {
      if (result.reason === "conflict") throw new StoreConflictError(result.current);
      return false;
    }
    return true;
  },
};

export const contractsDB = {
  getAll: () => listCollection<Contract>("contracts", "contracts", []),
  getById: async (id: string) => await readRecordById<Contract>("contracts", id),
  create: async (data: Omit<Contract, "id" | "number" | "createdAt" | "updatedAt">) => {
    await writeGuard("contracts", "contracts");
    return await createNumbered<Contract>(
      (number) => ({
        ...data,
        id: `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
        number,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      }),
      (record) => createRecord<Contract>("contracts", record),
      () =>
        nextDocumentNumber(
          "contracts",
          CONTRACT_NUMBER_FLOOR,
          async () => {
            const all = await listCollection<Contract>("contracts", "contracts", []);
            let highest = 0;
            for (const contract of all) {
              const match = /^C-\d{4}-(\d+)$/.exec((contract.number ?? "").trim());
              if (match) highest = Math.max(highest, Number(match[1]));
            }
            return highest;
          },
          (value) => `C-${new Date().getFullYear()}-${String(value).padStart(3, "0")}`,
        ),
    );
  },
  update: async (id: string, updates: Partial<Contract>, expectedVersion?: number, base?: Contract) => {
    await writeGuard("contracts", "contracts");
    const result = await updateRecord<Contract>(
      "contracts",
      id,
      (current) => ({ ...current, ...updates, updatedAt: new Date().toISOString() }),
      expectedVersion,
      base,
    );
    if (!result.ok) {
      if (result.reason === "conflict") throw new StoreConflictError(result.current);
      return undefined;
    }
    return result.record;
  },
  delete: async (id: string, expectedVersion?: number) => {
    await writeGuard("contracts", "contracts");
    const result = await removeRecord("contracts", id, expectedVersion);
    if (!result.ok) {
      if (result.reason === "conflict") throw new StoreConflictError(result.current);
      return false;
    }
    return true;
  },
};
