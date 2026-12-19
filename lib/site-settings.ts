import { unstable_cache, revalidatePath, revalidateTag } from "next/cache";
import { createRecord, getRecord, updateRecord } from "@/lib/record-store";

/* ═══════════════════════════════════════════════════════════════════════════
   إعدادات الموقع

   أول إعداد حقيقي: مفتاح إغلاق الموقع. الإعداد يُقرأ في تخطيط كل صفحة عامة،
   فلو قرأناه من المخزن في كل طلب لصارت الصفحات كلها ديناميكية وفقدنا ما
   بُني من توليد مسبق. لذلك نقرأه عبر unstable_cache بوسم واحد: يبقى الموقع
   مولّدًا مسبقًا، ويتحدث خلال دقيقة، ومع كل حفظ نُبطل الوسم فيظهر التغيير
   فورًا بدل انتظار الدقيقة.
═══════════════════════════════════════════════════════════════════════════ */

const SETTINGS_COLLECTION = "settings";
const SETTINGS_ID = "site";
const TAG = "site-settings";

export interface MaintenanceSettings {
  enabled: boolean;
  messageAr: string;
  messageEn: string;
  updatedAt?: string;
}

export interface SiteSettings {
  id: string;
  maintenance: MaintenanceSettings;
}

export const DEFAULT_MAINTENANCE: MaintenanceSettings = {
  enabled: false,
  messageAr: "الموقع تحت صيانة سريعة، ونرجع خلال وقت قصير. للاستفسار راسلنا على واتساب.",
  messageEn: "The site is down for a quick maintenance window and will be back shortly. Message us on WhatsApp if you need anything.",
};

/* ── حارس مؤقت على الإغلاق ────────────────────────────────────────────────
   الإغلاق هو القرار الذي لا رجعة فيه إن فشل حفظه، ومسار الكتابة لم يثبت بعد
   على الإنتاج. لذلك: الفتح متاح دائمًا، والإغلاق موقوف حتى يُثبت الحفظ بعشر
   تبديلات متتالية على الإنتاج، ثم يُرفع الحارس في دفعة واحدة.
   MAINTENANCE_ALLOW_CLOSE=1 يُستخدم في اختبارات المخزن المحلية فقط. */
export const CLOSE_GUARD_ACTIVE = process.env.MAINTENANCE_ALLOW_CLOSE !== "1";

export const CLOSE_GUARD_NOTE_AR =
  "مفتاح الإغلاق قيد التجهيز: بنكمّله ويصير متاح قريبًا. الفتح يبقى شغّال دائمًا.";

async function loadSettings(): Promise<SiteSettings> {
  try {
    const record = await getRecord<SiteSettings>(SETTINGS_COLLECTION, SETTINGS_ID);
    if (record?.maintenance) {
      return {
        id: SETTINGS_ID,
        maintenance: {
          ...DEFAULT_MAINTENANCE,
          ...record.maintenance,
          enabled: record.maintenance.enabled === true,
        },
      };
    }
  } catch {
    /* مخزن غير متاح: الموقع يبقى مفتوحًا. لا نغلق موقعًا بسبب تعذّر قراءة إعداد. */
  }
  return { id: SETTINGS_ID, maintenance: { ...DEFAULT_MAINTENANCE } };
}

/** الإعداد كما تقرأه الصفحات العامة: مولّد مسبقًا ومتجدد كل دقيقة. */
export const readSiteSettings = unstable_cache(loadSettings, ["site-settings"], { revalidate: 15, tags: [TAG] });

/** القراءة الطازجة للوحة الإدارة: الإدارة ترى الحقيقة الآن لا نسخة الدقيقة. */
export async function readSiteSettingsFresh(): Promise<SiteSettings> {
  return await loadSettings();
}

export async function saveMaintenance(patch: Partial<MaintenanceSettings>): Promise<SiteSettings> {
  const current = await loadSettings();
  const next: SiteSettings = {
    id: SETTINGS_ID,
    maintenance: {
      ...current.maintenance,
      ...patch,
      updatedAt: new Date().toISOString(),
    },
  };

  const existing = await getRecord<SiteSettings>(SETTINGS_COLLECTION, SETTINGS_ID);
  if (existing) {
    const result = await updateRecord<SiteSettings>(SETTINGS_COLLECTION, SETTINGS_ID, () => next);
    if (!result.ok) throw new Error(`settings update failed: ${result.reason}`);
  } else {
    const result = await createRecord<SiteSettings>(SETTINGS_COLLECTION, next);
    if (!result.ok) throw new Error(`settings create failed: ${result.reason}`);
  }

  /* الصفحات العامة تحمل هذا الوسم؛ إبطاله يجعل الإغلاق أو الفتح فوريًا.
     ونمسح معه كل الصفحات المخزّنة، لأن الإغلاق يخصّ الموقع كله لا صفحة واحدة:
     صفحة لا تقرأ المخزن أصلًا (من نحن، تواصل) يجب أن ترى المفتاح فورًا. */
  revalidateTag(TAG);
  revalidatePath("/", "layout");
  return next;
}
