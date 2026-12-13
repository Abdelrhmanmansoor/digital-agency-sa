import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import SiteShell from "@/components/layout/SiteShell";
import { PageShell, PageHero, Section, SectionHead, ui } from "@/components/layout/PageShell";
import LeadForm from "@/components/shared/LeadForm";
import { SITE_URL, hreflangMap } from "@/lib/site";
import { getWhatsAppLink } from "@/lib/utils";
import styles from "@/components/courses/CoursePage.module.css";

/* One course, one page. Everything here is either a topic he named himself
   or an arithmetic fact about the two packages (2 × 399 = 798, so the
   two-seat bundle at 649 saves 149). Nothing else is asserted: no duration,
   no schedule, no certificate, no student counts, no testimonials. */

const PRICE_SINGLE = 399;
const PRICE_BUNDLE = 649;
const BUNDLE_SAVING = PRICE_SINGLE * 2 - PRICE_BUNDLE;

/* Real screenshots of stores he designed, already published on the site
   (same assets the homepage showcase uses). Each of these four was checked
   on its live HTML for the Salla platform before it was called a Salla
   store: all four serve Salla markup and none serves Zid. */
const STORES = [
  {
    key: "haraer",
    name: { ar: "حرائر", en: "Haraer" },
    note: { ar: "عبايات", en: "Abayas" },
    domain: "haraer.com",
    url: "https://haraer.com/ar/",
    img: "/course/store-haraer.webp",
  },
  {
    key: "marent",
    name: { ar: "مارنت", en: "Marent" },
    note: { ar: "عبايات سعودية", en: "Saudi abayas" },
    domain: "marent.sa",
    url: "https://marent.sa/",
    img: "/course/store-marent.webp",
  },
  {
    key: "madakaest",
    name: { ar: "Saboreo", en: "Saboreo" },
    note: { ar: "أكواب كورن فليكس جاهزة", en: "Ready-to-eat cereal cups" },
    domain: "madakaest.com",
    url: "https://madakaest.com/",
    img: "/course/store-madakaest.webp",
  },
];

/* One stroked icon per module, drawn in the same 24px / 1.7 stroke language
   the header and footer use, so the set belongs to the site. */
const MODULE_ICONS = [
  "M4 4h7v7H4zM13 4h7v7h-7zM4 13h7v7H4zM13 13h7v7h-7z",
  "M3 10h18M3 10l2-5h14l2 5M5 10v9h14v-9M9 19v-5h6v5",
  "M12 3 4 7v10l8 4 8-4V7l-8-4zM4 7l8 4 8-4M12 11v10",
  "M7 3h10v18l-2-1.5-2 1.5-2-1.5-2 1.5-2-1.5V3zM9.5 8h5M9.5 12h5",
  "M12 3 3 8l9 5 9-5-9-5zM3 13l9 5 9-5",
  "M12 4v3M12 17v3M4 12h3M17 12h3M6.7 6.7l2.1 2.1M15.2 15.2l2.1 2.1M17.3 6.7l-2.1 2.1M8.8 15.2l-2.1 2.1",
  "M4 7h9M18 7h2M4 17h5M14 17h6M16 4v6M10 14v6",
  "M21 12a8 8 0 0 1-11.7 7.1L4 21l1.9-5.4A8 8 0 1 1 21 12z",
];

function ModuleIcon({ d }: { d: string }) {
  return (
    <span className={styles.icon} aria-hidden>
      <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" focusable="false">
        <path d={d} />
      </svg>
    </span>
  );
}

type Copy = {
  title: string;
  description: string;
  kicker: string;
  h1: string;
  lead: string;
  crumbs: [string, string];
  asideLabel: string;
  asideSingle: string;
  asideBundle: string;
  asideNote: string;
  asideCta: string;
  asideWa: string;
  chipsTitle: string;
  chips: string[];
  heroShotAlt: string;
  heroShotCaption: string;
  heroShotLink: string;
  storesKicker: string;
  storesTitle: string;
  storesLead: string;
  storesVisit: string;
  audienceKicker: string;
  audienceTitle: string;
  audience: [string, string][];
  modulesKicker: string;
  modulesTitle: string;
  modulesLead: string;
  modules: [string, string][];
  outcomesKicker: string;
  outcomesTitle: string;
  outcomesLead: string;
  outcomes: [string, string][];
  packagesKicker: string;
  packagesTitle: string;
  packagesLead: string;
  pkgSingleName: string;
  pkgSingleDesc: string;
  pkgSingleFeatures: string[];
  pkgBundleName: string;
  pkgBundleDesc: string;
  pkgBundleFeatures: string[];
  recommended: string;
  saveLabel: string;
  currency: string;
  pkgCta: string;
  pkgNote: string;
  stepsKicker: string;
  stepsTitle: string;
  steps: [string, string][];
  faqKicker: string;
  faqTitle: string;
  faq: [string, string][];
  formKicker: string;
  formTitle: string;
  waMsg: string;
};

const ar: Copy = {
  title: "دورة تصميم متاجر سلة: من لوحة التحكم إلى أول عميل | سليمان",
  description:
    "دورة عملية في تصميم وإدارة متاجر سلة: المنصة، تصميم المتجر، إدارة المنتجات والطلبات والمخزون، الذكاء الاصطناعي في التنفيذ، واختيار الأسلوب المناسب، والتعامل مع العميل. 399 ر.س للمقعد، و649 ر.س لمقعدين.",
  kicker: "دورة تدريبية",
  h1: "صمّم متاجر سلة كما يصمّمها المحترفون.",
  lead:
    "دورة واحدة تأخذك من فهم منصة سلة إلى تسليم متجر كامل لعميل: التصميم، المنتجات، الطلبات، المخزون، والذكاء الاصطناعي في التنفيذ — ثم كيف تتعامل مع العميل من أول رسالة إلى التسليم.",
  crumbs: ["الرئيسية", "دورة تصميم متاجر سلة"],
  asideLabel: "الباقات",
  asideSingle: "الدورة الكاملة",
  asideBundle: "باقة مقعدين",
  asideNote: "الأسعار بالريال السعودي",
  asideCta: "شاهد الباقات",
  asideWa: "اسأل على واتساب",
  chipsTitle: "ما تغطيه الدورة",
  chips: ["منصة سلة", "تصميم المتجر", "المنتجات", "الطلبات", "المخزون", "الذكاء الاصطناعي", "اختيار الأسلوب", "التعامل مع العميل"],
  heroShotAlt: "لقطة من واجهة متجر مرفأ الطيب على منصة سلة",
  heroShotCaption: "متجر مرفأ الطيب — عود وأدهان. من متاجر بنيناها على سلة.",
  heroShotLink: "زيارة المتجر",
  storesKicker: "أعمالنا",
  storesTitle: "متاجر تعمل الآن على سلة.",
  storesLead: "لقطات حقيقية من متاجر مبنية على سلة، لا صور تجريبية ولا نماذج.",
  storesVisit: "زيارة",
  audienceKicker: "لمن هذه الدورة",
  audienceTitle: "ثلاث حالات تبدأ منها، ومسار واحد يناسبها.",
  audience: [
    ["تبدأ من الصفر", "لمن لم يعمل على سلة من قبل ويريد مسارًا واضحًا يبدأ من لوحة التحكم وينتهي بمتجر منشور يستطيع تسليمه."],
    ["تدير متجرك بنفسك", "لصاحب متجر يريد ضبط التصميم والمنتجات والطلبات بنفسه، بدل انتظار طرف ثالث عند كل تعديل."],
    ["مصمم أو فريلانسر", "لمن يعمل على منصات أخرى ويريد إضافة تصميم متاجر سلة إلى خدماته وتسعيره بثقة."],
  ],
  modulesKicker: "المحتوى",
  modulesTitle: "ثماني وحدات، من المنصة إلى العميل.",
  modulesLead: "كل وحدة تنتهي بشيء مبني فعليًا على المتجر، لا بمحاضرة نظرية.",
  modules: [
    ["منصة سلة من الداخل", "لوحة التحكم، إعدادات المتجر، الصلاحيات، والربط الأساسي الذي يبدأ منه كل شيء."],
    ["تصميم المتجر", "بنية الصفحة الرئيسية والأقسام وصفحة المنتج، والثيمات، وكيف تجعل الواجهة تخدم البيع لا الذوق وحده."],
    ["إدارة المنتجات", "إضافة المنتجات والخيارات والتصنيفات، وكتابة أوصاف تُقرأ وتُفهرس في البحث."],
    ["إدارة الطلبات", "دورة الطلب من السلة إلى التسليم، وحالات الطلب والإلغاء والاسترجاع، وما يجب أن يعرفه العميل في كل خطوة."],
    ["إدارة المخزون", "الكميات والفروع والتنبيهات، وضبط المخزون قبل أن يتحول إلى طلب متأخر."],
    ["الذكاء الاصطناعي في العمل", "كيف تستخدم أدوات الذكاء الاصطناعي في صور المنتجات والنصوص وتعديل الواجهة، وأين لا تصلح."],
    ["كيف تختار الأسلوب الصحيح", "اختيار الثيم والأقسام والخطة بحسب نوع النشاط وحجم الكتالوج وجمهور المتجر، بدل نسخ شكل متجر آخر."],
    ["التعامل مع العميل", "البريف، حدود النطاق، العرض والسعر، الملاحظات والتعديلات، والتسليم الذي لا يعود بعده العميل بطلب جديد."],
  ],
  outcomesKicker: "بعد الدورة",
  outcomesTitle: "ما تخرج به فعليًا.",
  outcomesLead: "أربع نتائج ملموسة، كل واحدة تُبنى داخل الدورة لا تُشرح فقط.",
  outcomes: [
    ["متجر مبني بيدك", "تكون قد بنيت متجرًا كاملًا: الأقسام، صفحة المنتج، التصنيفات، والإعدادات الأساسية."],
    ["تشغيل يومي بلا ارتباك", "تعرف كيف تضيف منتجًا، تتابع طلبًا، وتضبط مخزونًا دون أن تسأل أحدًا."],
    ["أدوات ذكاء اصطناعي في يدك", "تستخدمها في صور المنتجات والنصوص وتعديل الواجهة، وتعرف أين تتوقف."],
    ["عميل تفهمه وتسلّمه", "تأخذ بريفًا، تحدد النطاق والسعر، وتسلّم عملًا لا يعود بعده العميل بتعديل جديد."],
  ],
  packagesKicker: "الباقات",
  packagesTitle: "مقعد واحد، أو مقعدان تبدأ بهما معًا.",
  packagesLead: "السعر واحد لكل الوحدات: لا تُقسَّم الدورة إلى مستويات مدفوعة لاحقًا.",
  pkgSingleName: "الدورة الكاملة",
  pkgSingleDesc: "مقعد واحد على الوحدات الثماني، من منصة سلة إلى التعامل مع العميل.",
  pkgSingleFeatures: ["الوحدات الثماني كاملة", "مقعد واحد", "التطبيق على متجر أثناء الدورة"],
  pkgBundleName: "باقة مقعدين",
  pkgBundleDesc: "مقعدان معًا على الدورة الكاملة: لشريكين، أو لصاحب متجر وموظف يدير المتجر معه.",
  pkgBundleFeatures: ["مقعدان على الوحدات الثماني", "مناسب لشريكين أو لفريق من شخصين", "تُرسل المواعيد عند تأكيد المقعد"],
  recommended: "الأكثر اختيارًا",
  saveLabel: "توفير",
  currency: "ر.س",
  pkgCta: "احجز المقعد",
  pkgNote: "الأسعار بالريال السعودي. تُرسل المواعيد وطريقة الحضور عند تأكيد المقعد، قبل أي دفع.",
  stepsKicker: "كيف تبدأ",
  stepsTitle: "ثلاث خطوات قبل أول وحدة.",
  steps: [
    ["أرسل طلبك", "واتساب أو النموذج، واذكر إن كنت تبدأ من الصفر أو تدير متجرًا بالفعل."],
    ["نؤكد المقعد والمواعيد", "نرسل لك تفاصيل المواعيد وطريقة الحضور والسعر النهائي قبل أي دفع."],
    ["تبدأ من الوحدة الأولى", "نبدأ من منصة سلة، ونبني حتى تسليم متجر كامل."],
  ],
  faqKicker: "أسئلة شائعة",
  faqTitle: "قبل أن تحجز.",
  faq: [
    ["هل السعر لكل شخص أم للمجموعة؟", `السعر لكل مقعد: ${PRICE_SINGLE} ر.س للمقعد الواحد، وباقة المقعدين ${PRICE_BUNDLE} ر.س لمقعدين معًا، أي بتوفير ${BUNDLE_SAVING} ر.س.`],
    ["كيف أسجّل وأعرف المواعيد؟", "أرسل لنا على واتساب أو من النموذج أدناه، ونرسل لك المواعيد وطريقة الحضور قبل أي دفع."],
    ["هل أحتاج خبرة سابقة في التصميم؟", "الدورة تبدأ من منصة سلة نفسها، فالبداية لا تفترض عملًا سابقًا على سلة. أخبرنا بخبرتك عند الطلب لنضعك في المسار المناسب."],
  ],
  formKicker: "الحجز",
  formTitle: "اطلب مقعدك",
  waMsg: "مرحبًا، أريد الاستفسار عن دورة تصميم متاجر سلة.",
};

const en: Copy = {
  title: "Salla Store Design Course: from the dashboard to your first client | Solimanx",
  description:
    "A practical course in designing and running Salla stores: the platform, store design, products, orders and inventory, AI in the workflow, choosing the right approach, and handling the client. 399 SAR per seat, 649 SAR for two.",
  kicker: "Training course",
  h1: "Design Salla stores the way professionals do.",
  lead:
    "One course that takes you from understanding the Salla platform to handing over a complete store to a client: design, products, orders, inventory, and AI in the workflow, then how to handle the client from first message to delivery.",
  crumbs: ["Home", "Salla store design course"],
  asideLabel: "Packages",
  asideSingle: "Full course",
  asideBundle: "Two seats",
  asideNote: "Prices in Saudi riyals",
  asideCta: "See the packages",
  asideWa: "Ask on WhatsApp",
  chipsTitle: "What the course covers",
  chips: ["Salla platform", "Store design", "Products", "Orders", "Inventory", "AI in the workflow", "Choosing the approach", "Handling the client"],
  heroShotAlt: "Screenshot of the Marfa Al-Teeb storefront on Salla",
  heroShotCaption: "Marfa Al-Teeb, oud and oils, from the stores we built on Salla.",
  heroShotLink: "Visit the store",
  storesKicker: "Work",
  storesTitle: "Stores running on Salla right now.",
  storesLead: "Real screenshots of stores built on Salla, not mock-ups or templates.",
  storesVisit: "Visit",
  audienceKicker: "Who it is for",
  audienceTitle: "Three starting points, one path that fits them.",
  audience: [
    ["Starting from zero", "For anyone who has not worked on Salla and wants a clear path from the dashboard to a published store they can hand over."],
    ["Running your own store", "For a store owner who wants to handle design, products and orders directly instead of waiting on someone else for every change."],
    ["Designer or freelancer", "For someone working on other platforms who wants to add Salla store design to their services and price it with confidence."],
  ],
  modulesKicker: "Curriculum",
  modulesTitle: "Eight modules, from the platform to the client.",
  modulesLead: "Every module ends with something actually built on the store, not a theory session.",
  modules: [
    ["The Salla platform from the inside", "The dashboard, store settings, permissions, and the basic integrations everything else starts from."],
    ["Store design", "Home page structure, sections, the product page, themes, and making the interface serve the sale rather than taste alone."],
    ["Product management", "Adding products, options and categories, and writing descriptions that read well and get indexed."],
    ["Order management", "The order cycle from cart to delivery, order statuses, cancellations and returns, and what the customer must know at each step."],
    ["Inventory management", "Quantities, branches and alerts, and keeping stock straight before it turns into a late order."],
    ["AI in the workflow", "Using AI tools for product images, copy and interface edits, and where they do not belong."],
    ["Choosing the right approach", "Choosing the theme, sections and plan by business type, catalogue size and audience, instead of copying another store's look."],
    ["Handling the client", "The brief, the scope, the quote and price, feedback rounds, and a handover the client does not come back to renegotiate."],
  ],
  outcomesKicker: "After the course",
  outcomesTitle: "What you walk away with.",
  outcomesLead: "Four concrete outcomes, each built during the course rather than only described.",
  outcomes: [
    ["A store you built yourself", "A complete store: sections, product page, categories and the basic settings behind them."],
    ["Day-to-day running without guesswork", "You can add a product, follow an order and set stock without asking anyone."],
    ["AI tools you actually use", "For product images, copy and interface edits, and you know where they stop being useful."],
    ["A client you understand and hand over to", "You take a brief, set the scope and the price, and deliver work the client does not come back to renegotiate."],
  ],
  packagesKicker: "Packages",
  packagesTitle: "One seat, or two to start together.",
  packagesLead: "One price for every module: the course is not split into paid levels later.",
  pkgSingleName: "Full course",
  pkgSingleDesc: "One seat on all eight modules, from the Salla platform to handling the client.",
  pkgSingleFeatures: ["All eight modules", "One seat", "Applied on a store during the course"],
  pkgBundleName: "Two seats",
  pkgBundleDesc: "Two seats together on the full course: for two partners, or an owner and the person running the store with them.",
  pkgBundleFeatures: ["Two seats on all eight modules", "Built for two partners or a two-person team", "Dates are sent when the seat is confirmed"],
  recommended: "Most chosen",
  saveLabel: "Save",
  currency: "SAR",
  pkgCta: "Book the seat",
  pkgNote: "Prices in Saudi riyals. Dates and how to attend are sent when the seat is confirmed, before any payment.",
  stepsKicker: "How to start",
  stepsTitle: "Three steps before the first module.",
  steps: [
    ["Send your request", "WhatsApp or the form, and say whether you are starting from zero or already run a store."],
    ["We confirm the seat and dates", "You get the dates, how to attend and the final price before any payment."],
    ["You start with module one", "We begin with the Salla platform and build through to a complete handover."],
  ],
  faqKicker: "FAQ",
  faqTitle: "Before you book.",
  faq: [
    ["Is the price per person or for the group?", `The price is per seat: ${PRICE_SINGLE} SAR for one seat, and ${PRICE_BUNDLE} SAR for the two-seat bundle, a saving of ${BUNDLE_SAVING} SAR.`],
    ["How do I register and get the dates?", "Message us on WhatsApp or use the form below. We send the dates, how to attend and the price before any payment."],
    ["Do I need design experience first?", "The course starts from the Salla platform itself, so it does not assume previous work on Salla. Tell us your background when you ask and we will point you to the right starting point."],
  ],
  formKicker: "Enrolment",
  formTitle: "Request your seat",
  waMsg: "Hello, I would like to ask about the Salla store design course.",
};

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }): Promise<Metadata> {
  const { locale } = await params;
  const d = locale === "ar" ? ar : en;
  return {
    title: d.title,
    description: d.description,
    alternates: {
      canonical: `${SITE_URL}/${locale}/courses/salla-store-designer`,
      languages: hreflangMap("/courses/salla-store-designer"),
    },
    openGraph: {
      title: d.title,
      description: d.description,
      url: `${SITE_URL}/${locale}/courses/salla-store-designer`,
      siteName: "Solimanx",
      type: "website",
    },
    robots: { index: true, follow: true },
  };
}

export default async function CoursePage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  const d = locale === "ar" ? ar : en;
  const arrow = locale === "ar" ? "←" : "→";
  const wa = getWhatsAppLink(d.waMsg);

  const jsonLd = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "Course",
        name: d.h1,
        description: d.description,
        inLanguage: locale === "ar" ? "ar" : "en",
        provider: { "@type": "Organization", name: "Solimanx", url: SITE_URL },
        offers: [
          {
            "@type": "Offer",
            name: d.pkgSingleName,
            category: "single seat",
            price: String(PRICE_SINGLE),
            priceCurrency: "SAR",
            availability: "https://schema.org/InStock",
            url: `${SITE_URL}/${locale}/courses/salla-store-designer`,
          },
          {
            "@type": "Offer",
            name: d.pkgBundleName,
            category: "two seats",
            price: String(PRICE_BUNDLE),
            priceCurrency: "SAR",
            availability: "https://schema.org/InStock",
            url: `${SITE_URL}/${locale}/courses/salla-store-designer`,
          },
        ],
      },
      {
        "@type": "FAQPage",
        inLanguage: locale === "ar" ? "ar" : "en",
        mainEntity: d.faq.map(([q, a]) => ({
          "@type": "Question",
          name: q,
          acceptedAnswer: { "@type": "Answer", text: a },
        })),
      },
    ],
  };

  return (
    <SiteShell>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
      <PageShell>
        <PageHero
          kicker={d.kicker}
          title={d.h1}
          lead={d.lead}
          crumbs={[{ label: d.crumbs[0], href: `/${locale}` }, { label: d.crumbs[1] }]}
          aside={
            <div className={styles.asideCard}>
              <p className={styles.asideLabel}>{d.asideLabel}</p>
              <div className={styles.asideRow}>
                <span>{d.asideSingle}</span>
                <b>
                  {PRICE_SINGLE} <small>{d.currency}</small>
                </b>
              </div>
              <div className={styles.asideRow}>
                <span>{d.asideBundle}</span>
                <b>
                  {PRICE_BUNDLE} <small>{d.currency}</small>
                </b>
              </div>
              <p className={styles.note}>{d.asideNote}</p>
              <div className={styles.asideActions}>
                <Link href="#packages" className={ui.pillLink}>
                  {d.asideCta} <span aria-hidden>{arrow}</span>
                </Link>
                <a href={wa} target="_blank" rel="noreferrer" className={ui.pillLink}>
                  {d.asideWa}
                </a>
              </div>
            </div>
          }
        />

        <Section tight>
          <figure className={styles.showcase}>
            <a
              href="https://marfaalteeb.com/"
              target="_blank"
              rel="noopener noreferrer"
              className={styles.frameLink}
              aria-label={`${d.heroShotCaption} — ${d.heroShotLink}`}
            >
            <div className={styles.frame}>
              <span className={styles.frameBar} aria-hidden>
                <i />
                <i />
                <i />
              </span>
              <div className={styles.frameShot}>
                <Image
                  src="/course/store-marfaalteeb.webp"
                  alt={d.heroShotAlt}
                  width={1600}
                  height={1000}
                  priority
                  sizes="(max-width: 820px) 100vw, 1080px"
                />
              </div>
            </div>
            </a>
            <figcaption className={styles.caption}>
              <span>{d.heroShotCaption}</span>
              <a href="https://marfaalteeb.com/" target="_blank" rel="noopener noreferrer">
                {d.heroShotLink} · marfaalteeb.com <span aria-hidden>{arrow}</span>
              </a>
            </figcaption>
          </figure>
        </Section>

        <Section tone="surface" tight>
          <SectionHead kicker={d.audienceKicker} title={d.audienceTitle} />
          <ul className={ui.grid}>
            {d.audience.map(([t, x]) => (
              <li key={t} className={ui.card}>
                <h3>{t}</h3>
                <p>{x}</p>
              </li>
            ))}
          </ul>
        </Section>

        <Section>
          <SectionHead kicker={d.modulesKicker} title={d.modulesTitle} lead={d.modulesLead} />
          <ul className={ui.grid} aria-label={d.chipsTitle}>
            {d.modules.map(([t, x], i) => (
              <li key={t} className={ui.cardGrey}>
                <span className={styles.moduleTop}>
                  <ModuleIcon d={MODULE_ICONS[i]} />
                  <span className={ui.num}>{String(i + 1).padStart(2, "0")}</span>
                </span>
                <h3>{t}</h3>
                <p>{x}</p>
              </li>
            ))}
          </ul>
        </Section>

        <Section tone="surface">
          <SectionHead kicker={d.outcomesKicker} title={d.outcomesTitle} lead={d.outcomesLead} />
          <ul className={ui.grid2}>
            {d.outcomes.map(([t, x]) => (
              <li key={t} className={ui.card}>
                <h3>{t}</h3>
                <p>{x}</p>
              </li>
            ))}
          </ul>
        </Section>

        <Section>
          <SectionHead kicker={d.storesKicker} title={d.storesTitle} lead={d.storesLead} />
          <ul className={styles.stores}>
            {STORES.map((store) => (
              <li key={store.key} className={styles.store}>
                <a href={store.url} target="_blank" rel="noopener noreferrer" className={styles.storeLink}>
                  <span className={styles.storeShot}>
                    <Image
                      src={store.img}
                      alt={`${d.storesTitle} — ${store.domain}`}
                      width={800}
                      height={500}
                      loading="lazy"
                      sizes="(max-width: 820px) 100vw, 360px"
                    />
                  </span>
                  <span className={styles.storeMeta}>
                    <b>{store.name[locale === "ar" ? "ar" : "en"]}</b>
                    <small>
                      {store.note[locale === "ar" ? "ar" : "en"]} · {store.domain}
                    </small>
                    <em>
                      {d.storesVisit} {store.domain} <span aria-hidden>{arrow}</span>
                    </em>
                  </span>
                </a>
              </li>
            ))}
          </ul>
        </Section>

        <div id="packages" style={{ scrollMarginTop: 110 }}>
        <Section>
          <SectionHead kicker={d.packagesKicker} title={d.packagesTitle} lead={d.packagesLead} />
          <div className={styles.packages}>
            <article className={styles.pkg}>
              <span className={styles.badgeSlot} aria-hidden />
              <h3 className={styles.pkgName}>{d.pkgSingleName}</h3>
              <p className={styles.pkgDesc}>{d.pkgSingleDesc}</p>
              <div className={styles.priceRow}>
                <span className={styles.price}>{PRICE_SINGLE}</span>
                <span className={styles.currency}>{d.currency}</span>
              </div>
              <ul className={styles.features}>
                {d.pkgSingleFeatures.map((f) => (
                  <li key={f}>{f}</li>
                ))}
              </ul>
              <div className={styles.pkgFoot}>
                <a href={wa} target="_blank" rel="noreferrer" className="btn-primary">
                  {d.pkgCta} <span aria-hidden>{arrow}</span>
                </a>
              </div>
            </article>

            <article className={`${styles.pkg} ${styles.pkgRec}`}>
              <span className={styles.badgeSlot}>
                <span className={styles.badge}>{d.recommended}</span>
              </span>
              <h3 className={styles.pkgName}>{d.pkgBundleName}</h3>
              <p className={styles.pkgDesc}>{d.pkgBundleDesc}</p>
              <div className={styles.priceRow}>
                <span className={styles.price}>{PRICE_BUNDLE}</span>
                <span className={styles.currency}>{d.currency}</span>
                <span className={styles.save}>
                  {d.saveLabel} {BUNDLE_SAVING} {d.currency}
                </span>
              </div>
              <ul className={styles.features}>
                {d.pkgBundleFeatures.map((f) => (
                  <li key={f}>{f}</li>
                ))}
              </ul>
              <div className={styles.pkgFoot}>
                <a href={wa} target="_blank" rel="noreferrer" className="btn-gold">
                  {d.pkgCta} <span aria-hidden>{arrow}</span>
                </a>
              </div>
            </article>
          </div>
          <p className={styles.note}>{d.pkgNote}</p>
        </Section>
        </div>

        <Section>
          <SectionHead kicker={d.stepsKicker} title={d.stepsTitle} />
          <ol className={ui.grid}>
            {d.steps.map(([t, x], i) => (
              <li key={t} className={ui.card}>
                <span className={ui.num}>{String(i + 1).padStart(2, "0")}</span>
                <h3>{t}</h3>
                <p>{x}</p>
              </li>
            ))}
          </ol>
        </Section>

        <Section tone="surface">
          <SectionHead kicker={d.faqKicker} title={d.faqTitle} />
          <div className={ui.grid2}>
            {d.faq.map(([q, a]) => (
              <div key={q} className={ui.card}>
                <h3>{q}</h3>
                <p>{a}</p>
              </div>
            ))}
          </div>
        </Section>

        <Section>
          <SectionHead kicker={d.formKicker} title={d.formTitle} centered />
          <LeadForm locale={locale} source="course-salla-store-designer" />
        </Section>
      </PageShell>
    </SiteShell>
  );
}
