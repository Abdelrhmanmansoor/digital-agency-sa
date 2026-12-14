# مواصفات نظام العملاء الجديد (Client Portal) — solimanx.com

> نسخة ١ — مسودة للمراجعة. الغرض من المستند: تثبيت شكل البيانات والأحداث قبل كتابة باقي الشاشات، لأن كل شيء بعد كده (الإيميلات، الفواتير، المتابعة) مبني على الجداول دي.

---

## ١. الهدف والنطاق

استبدال لوحة العملاء الحالية بنظام واحد فيه:

- **دخولين:** العميل (إيميل + باسورد) والأدمن/المالك (أنت).
- العميل يشوف مشروعه وحالته الحالية لحظة بلحظة (Stages) والملفات المتبادلة.
- رفع ملفات من الطرفين (العميل يرفع متطلبات، أنت ترفع تسليمات).
- إيميلات تلقائية عند كل حدث: ملف اترفع، مرحلة اتقفلت، المشروع خلص، فاتورة اتصدرت، دفعة مستحقة، ومتابعة بعد فترة سكوت.
- فواتير داخل اللوحة + متابعة تحصيل تلقائية.
- عروض خدمات إضافية (Upsell) بعد التسليم، عشان الحساب يكبر.

**خارج النطاق في المرحلة ١:** إرسال إيميل حقيقي لأي عميل، الدفع أونلاين بالكارت، تطبيق موبايل.

---

## ٢. الأدوار

| الدور | مين | يدخل من | يشوف |
|---|---|---|---|
| `client` | عميل مسجّل | `/[locale]/portal/login` | مشاريعه هو بس، ملفاته، فواتيره |
| `admin` | أنت (المالك) | `/admin` (نفس دخول الأدمن الحالي) | كل العملاء، كل المشاريع، كل الفواتير |

- جلسة العميل: كوكي `portal-token` (JWT، ٧ أيام، httpOnly).
- جلسة الأدمن: نفس نظامه الحالي (`admin-token` من متغيّرات البيئة `ADMIN_EMAIL` / `ADMIN_PASSWORD`).
- كل مسار API يتحقق من الدور جوه السيرفر، مش من الفرونت.

---

## ٣. التخزين

**Upstash Redis** (REST) — نفس الأسلوب الموجود حالياً في `lib/client-db.ts` بدون أي باكدج إضافي.

سبب الاختيار: المشروع بيتنشر على Vercel (serverless) ومفيش سيرفر دائم ولا قاعدة بيانات. Redis كافي جداً لحجم العملاء المتوقع (عشرات، مش ملايين)، والترقية بعدين لـ Postgres تبقى مسألة طبقة `lib/portal/store.ts` بس لو الحجم كبر.

**تسمية المفاتيح (Keys):**

```
portal:user:{id}                     كائن العميل
portal:user:email:{email}            فهرس البحث بالإيميل
portal:user:invite:{token}           فهرس دعوة التفعيل
portal:project:{id}                  كائن المشروع (فيه المراحل مدمجة)
portal:project:{id}:files             مصفوفة ids ملفات المشروع
portal:client:{clientId}:projects     مصفوفة ids مشاريع العميل
portal:projects:all                   مصفوفة كل المشاريع (لعرض الأدمن)
portal:file:{id}                      ميتاداتا الملف
portal:file:{id}:chunk:{n}            محتوى الملف (base64، مقسّم)
portal:invoice:{id}                   الفاتورة
portal:client:{clientId}:invoices     فهارس الفواتير
portal:message:{id}                   رسالة داخل المشروع
portal:project:{id}:messages          مصفوفة الرسائل
portal:email:{id}                     حدث بريدي
portal:email:dedupe:{dedupeKey}       منع تكرار نفس الإيميل
portal:activity:{id} + recent         سجل النشاط (آخر ٥٠٠)
portal:meta:{name}                    عدّادات (رقم الفاتورة التالي مثلاً)
```

**حدود عملية:** الملف الواحد أقصى ٥ ميجا في المرحلة ١ (بيتخزن في Redis مقسّم). لو الملفات كبرت، الترقية الطبيعية هي Cloudflare R2 (عندك حساب Cloudflare بالفعل) — التغيير هيبقى في `lib/portal/files.ts` بس لأن باقي الكود بيتعامل مع `storageKey`.

---

## ٤. الكيانات (Data model)

### 4.1 `PortalUser` (العميل)

```ts
{
  id: string;                // usr_...
  role: "client";
  name: string;
  email: string;             // هو عنوان المراسلة الرسمي
  phone?: string;
  company?: string;
  locale: "ar" | "en" | "fr"; // لغة إيميلاته
  passwordHash: string;      // bcrypt
  status: "invited" | "active" | "disabled";
  inviteToken?: string;      // دعوة التفعيل
  inviteExpiresAt?: string;
  createdAt: string;
  lastLoginAt?: string;
  legacyId?: string;         // معرّف العميل في النظام القديم (client:user:*)
}
```

### 4.2 `Project` (المشروع) — المراحل مدمجة جواه

```ts
{
  id: string;                // prj_...
  clientId: string;
  title: string;             // "متجر سلة — اسم المتجر"
  serviceType: string;       // store_design | website | seo | marketing | theme | other
  description: string;
  status: "draft" | "active" | "paused" | "review" | "delivered" | "completed" | "cancelled";
  currentStageKey: string;   // مفتاح المرحلة الحالية
  stages: ProjectStage[];    // بالترتيب
  price?: { amount: number; currency: "SAR" | "USD" | "EGP" };
  startedAt: string;
  dueAt?: string;
  completedAt?: string;
  createdAt: string;
  updatedAt: string;
  legacyOrderId?: string;
}
```

### 4.3 `ProjectStage` (مرحلة)

```ts
{
  key: string;               // brief | design | build | review | delivery | support
  titleAr: string;
  titleEn: string;
  order: number;
  status: "pending" | "active" | "done" | "skipped";
  clientVisible: boolean;    // تقدر تخفي مرحلة داخلية
  note?: string;             // جملة للعميل تظهر تحت المرحلة
  startedAt?: string;
  completedAt?: string;
}
```

**قوالب المراحل** (تُنسخ للمشروع وقت إنشائه، وتقدر تعدّلها لكل مشروع):

- `store_design`: الاستلام والملف التعريفي → التصميم (Figma) → الموافقة → البناء على سلة/زد → المراجعة → التسليم → متابعة.
- `website`: الاستلام → التصميم → البناء → المراجعة → التسليم.
- `seo`: التحليل → الخطة → التنفيذ → التقرير.
- `marketing`: الخطة → المحتوى → الحملة → التقرير الشهري.

### 4.4 `FileRecord` (ملف)

```ts
{
  id: string;                // fil_...
  projectId: string;
  clientId: string;
  uploaderRole: "client" | "admin";
  uploaderName: string;
  name: string;              // الاسم الأصلي
  mimeType: string;
  size: number;              // بايت
  kind: "requirement" | "deliverable" | "reference" | "invoice" | "other";
  clientVisible: boolean;    // ملفات داخلية تخصك مش بتظهر للعميل
  storageKey: string;        // portal:file:{id}
  createdAt: string;
}
```

### 4.5 `Invoice` (فاتورة)

```ts
{
  id: string;                // inv_...
  number: string;            // SOL-2026-0001
  clientId: string;
  projectId?: string;
  items: { description: string; qty: number; unitPrice: number }[];
  subtotal: number;
  taxRate: number;           // 0.15 لو ضريبة، أو 0
  taxAmount: number;
  total: number;
  currency: "SAR" | "USD" | "EGP";
  status: "draft" | "sent" | "due" | "paid" | "overdue" | "cancelled";
  issueDate: string;
  dueDate: string;
  paidAt?: string;
  paymentMethod?: string;    // تحويل بنكي | STC Pay | Barq | Western Union
  publicToken?: string;      // رابط فاتورة للعميل بدون تسجيل دخول
  remindersSent: number;
  createdAt: string;
  updatedAt: string;
}
```

### 4.6 `Message` (رسالة داخل المشروع)

```ts
{
  id: string;                // msg_...
  projectId: string;
  clientId: string;
  authorRole: "client" | "admin";
  authorName: string;
  body: string;
  createdAt: string;
  readByAdmin: boolean;
  readByClient: boolean;
}
```

### 4.7 `EmailEvent` (حدث بريدي) — قلب النظام

```ts
{
  id: string;                // eml_...
  type: EmailEventType;
  clientId: string;
  projectId?: string;
  invoiceId?: string;
  recipient: string;         // إيميل العميل المسجّل
  template: string;
  payload: Record<string, unknown>;  // بيانات القالب (اسم المشروع، المرحلة، رقم الفاتورة...)
  status: "queued" | "sent" | "failed" | "skipped";
  providerId?: string;       // معرّف Resend
  dedupeKey: string;         // منع التكرار
  scheduledFor?: string;     // للمتابعات المؤجلة
  sentAt?: string;
  error?: string;
  createdAt: string;
}
```

**أنواع الأحداث:**

| النوع | متى | مين بيبعته |
|---|---|---|
| `welcome` | عند تفعيل حساب العميل | تلقائي |
| `file_uploaded` | ملف اترفع (للسلام عليك كأدمن، وللعميل لو الملف منك) | تلقائي |
| `stage_reached` | مرحلة بقت `active` أو `done` | تلقائي |
| `project_completed` | المشروع بقى `completed` | تلقائي |
| `invoice_issued` | فاتورة اتصدرت | تلقائي |
| `payment_due` | قبل تاريخ الاستحقاق (٣ أيام) | مجدول |
| `payment_reminder` | بعد الاستحقاق (يوم ١، ٤، ٨) | مجدول |
| `silence_followup` | ٧ أيام من غير أي نشاط والفاتورة لسه مفتوحة | مجدول |
| `upsell_prompt` | ١٤ يوم بعد التسليم | مجدول |

### 4.8 `ActivityEntry` (سجل النشاط)

```ts
{
  id: string;
  at: string;
  actorRole: "client" | "admin" | "system";
  actorId: string;
  actorName: string;
  action: string;            // project.created | stage.advanced | file.uploaded | invoice.issued | invoice.paid | login ...
  entityType: "project" | "file" | "invoice" | "user" | "message";
  entityId: string;
  projectId?: string;
  clientId?: string;
  meta?: Record<string, unknown>;
}
```

السجل ده مش للعرض بس: عليه شغّال كشف "السكوت" (مفيش نشاط ٧ أيام = متابعة).

---

## ٥. العلاقات

```
PortalUser 1 ──< Project 1 ──< ProjectStage (مدمجة)
                    │
                    ├──< FileRecord
                    ├──< Message
                    └──< Invoice 1 ──< EmailEvent
PortalUser 1 ──< Invoice
PortalUser 1 ──< EmailEvent
ActivityEntry ──> أي كيان (entityType + entityId)
```

---

## ٦. دورة حياة المشروع

```
draft ──> active ──> review ──> delivered ──> completed
             │                       
             └──> paused ──> active
cancelled من أي نقطة
```

- إنشاء مشروع = حالة `draft`، المرحلة الأولى `pending`.
- "ابدأ" = المشروع `active` + أول مرحلة `active` → إيميل `stage_reached`.
- كل مرحلة تخلص = المرحلة اللي بعدها بقت `active` → إيميل `stage_reached`.
- آخر مرحلة تخلص = المشروع `delivered` → إيميل `project_completed`.
- بعد ١٤ يوم من التسليم → إيميل `upsell_prompt` (عرض خدمة إضافية).

---

## ٧. دورة حياة الفاتورة

```
draft ──> sent ──> due ──> paid
              │       └──> overdue ──> paid
              └──> cancelled
```

- `sent`: اتبعتت للعميل (إيميل `invoice_issued`).
- `due`: قبل الاستحقاق ٣ أيام → `payment_due`.
- `overdue`: بعد الاستحقاق → `payment_reminder` يوم ١، ٤، ٨ (٣ تذكيرات، وبعدها توقف تلقائي).
- `paid`: تتسجل يدوي منك (تحويل/STC Pay/Barq) → إيميل شكر ووقف كل التذكيرات.
- رقم الفاتورة تسلسلي من `portal:meta:invoice_seq` بشكل `SOL-2026-0001`.

---

## ٨. محرك البريد

**المزوّد:** Resend (عندك حساب بالفعل). الإرسال عبر HTTP من `lib/portal/mailer.ts` بدون باكدج.

**التدفق:**

```
حدث في النظام ──> queueEmail() ──> EmailEvent(status=queued, dedupeKey)
                                        │
              /api/portal/cron/dispatch ┘ (محمي بـ CRON_SECRET)
                                        │
                     PORTAL_EMAILS_ENABLED=true ? ── لا ──> status=skipped (مسجّل، مش مبعت)
                                        │ أيوه
                                  Resend API ──> status=sent + providerId
```

**قواعد أمان في المرحلة ١:**
- `PORTAL_EMAILS_ENABLED` لازم يكون `true` عشان أي إيميل يطلع. افتراضياً `false`.
- لو `PORTAL_EMAILS_TEST_TO` متظبّط، كل الإيميلات تروح للعنوان ده بدل العميل (وضع تجربة).
- `dedupeKey` بيمنع نفس الإيميل يطلع مرتين لنفس الحدث.
- كل إيميل بيتسجل في `EmailEvent` سواء اتبعت أو لأ، فتقدر تشوف بالظبط إيه اللي كان هيطلع.

---

## ٩. الأمان

- باسورد العميل: bcrypt (١٠ rounds)، مفيش باسورد نص صريح في أي مكان.
- دعوة التفعيل: توكين عشوائي ٣٢ بايت، صلاحية ٧ أيام، يُستخدم مرة واحدة.
- الجلسة: JWT موقّع HS256 في كوكي httpOnly + secure + sameSite=lax.
- كل ملف بيتحمّل من `/api/portal/files/{id}` بعد التحقق إن الطالب مالك الملف أو أدمن — مفيش روابط مباشرة مكشوفة.
- رفع الملفات: حد أقصى ٥ ميجا، وفحص نوع الملف المسموح (صور، PDF، ZIP، مستندات Office).
- الأدمن مش بيتعمله إنشاء من الويب؛ بياناته من متغيّرات البيئة فقط.

---

## ١٠. الترحيل من النظام الحالي

| القديم | الجديد |
|---|---|
| `client:user:{id}` (ClientUser) | `portal:user:{id}` — نفس الباسورد المشفّر، `legacyId` بيتسجل |
| `client:orders:all` (ServiceOrder) | `portal:project:{id}` — `title`, `description`, `status` بتتحوّل |
| `order.statusHistory` | `ProjectStage[]` + `ActivityEntry` |
| `order.deliveredFiles` | `FileRecord` (kind=deliverable، uploaderRole=admin) |
| `client:invoices:*` | `Invoice` |

الترحيل بيتم مرة واحدة من مسار أدمن `POST /api/portal/admin/migrate` وهو Idempotent (بيتخطى المترحّل قبل كده). النظام القديم مش بيتمسح، فلو حصلت مشكلة فيه رجوع.

---

## ١١. المراحل

| المرحلة | المحتوى |
|---|---|
| **١ (خلص)** | المواصفات + دخول العميل والأدمن + عرض حالة المشروع + رفع الملفات + الترحيل (أوردرات وفواتير قديمة) + الفواتير (إنشاء، عرض للعميل، رابط عام، تسجيل السداد، إلغاء) + الرسائل داخل المشروع + حساب العميل وتغيير الباسورد + صفحة مسودات الإيميلات + صفحة النشاط وسجل الأحداث البريدية |
| ٢ | تفعيل البريد الحقيقي (Resend + تسجيل الدومين) + تشغيل المتابعات المجدولة على بيانات حقيقية |
| ٣ | عروض الخدمات الإضافية بشكل تفاعلي (اختيار العميل للعرض) + تقارير الأدمن + إلغاء اللوحة القديمة وتحويلها |

---

## ١٢. قرارات محتاج كلمتك فيها

1. **المراحل:** أسماء المراحل اللي فوق ماشية على شغلك، ولا عندك تسمية تانية بتستخدمها مع العملاء؟
2. **الضريبة:** الفواتير بضريبة ١٥٪ ولا بدون؟ وهل أنت مسجل ضريبة أصلاً؟
3. **العملة:** ريال سعودي افتراضياً للكل، ولا فيه عملات تانية (دولار لمشاريع برة)؟
4. **الإيميل المرسل:** يطلع من `info@solimanx.com` (محتاج نسجّل الدومين في Resend)، ولا من إيميلك الشخصي دلوقتي؟
5. **لغة الإيميلات:** عربي فصيح بسيط، ولا عامية مصرية زي كلامك مع العملاء؟
6. **بعد كام يوم سكوت** نبعت متابعة؟ أنا حاطط ٧ أيام، تقدر تغيّرها.
7. **عرض الخدمة الإضافية بعد التسليم:** إيه الخدمة اللي تحب تبيعها أول حاجة (تسويق؟ SEO؟ صيانة شهرية؟) وبكام؟
