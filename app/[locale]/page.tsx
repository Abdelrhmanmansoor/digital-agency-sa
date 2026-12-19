import type { Metadata } from "next";
import { setRequestLocale } from "next-intl/server";
import HomeExperience from "@/components/home/HomeExperience";
import { readWorkEntries } from "@/lib/work-showcase";
import SiteShell from "@/components/layout/SiteShell";
import { HOME_FAQ } from "@/lib/home-faq";
import { SITE_URL } from "@/lib/site";

const seo = {
  ar: {
    title: "تصميم متاجر سلة وزد في السعودية | Solimanx",
    description: "تصميم متجر سلة وزد احترافي بخصم 50% لفترة محدودة: متجر كامل بهوية علامتك، دفع وتقسيط وشحن مفعّل، عقد وفاتورة ورد خلال ساعة. تحسين التحويل وSEO والتسويق للمتاجر في السعودية والخليج.",
    keywords: ["تصميم متجر سلة", "أسعار تصميم متجر سلة", "تكلفة تصميم متجر سلة", "شركة تصميم متاجر سلة وزد", "تصميم متجر زد", "تطوير متجر إلكتروني", "تحسين متاجر سلة", "SEO للمتاجر الإلكترونية", "تصميم هوية تجارية", "تسويق المتاجر الإلكترونية", "شركة تصميم متاجر في السعودية", "عرض تصميم متجر سلة", "تصميم متجر إلكتروني بسعر مناسب", "مصمم متاجر سلة", "تصميم ثيم سلة"],
  },
  en: {
    title: "Salla & Zid Store Design Saudi Arabia | Solimanx",
    description: "Salla and Zid store design at 50% off for a limited time: a complete branded store with payments, BNPL and shipping live, a contract and a reply within the hour. Plus CRO, SEO and marketing across Saudi Arabia and the Gulf.",
    keywords: ["Salla store design", "Zid store design", "ecommerce agency Saudi Arabia", "ecommerce SEO Saudi Arabia", "conversion rate optimization", "digital marketing agency Saudi Arabia"],
  },
  fr: {
    title: "Design de boutiques Salla & Zid en Arabie saoudite | Solimanx",
    description: "Design et développement e-commerce Salla et Zid, optimisation de conversion, SEO, identité et marketing digital.",
    keywords: ["design boutique Salla", "design boutique Zid", "agence e-commerce Arabie saoudite", "SEO e-commerce", "marketing digital Arabie saoudite"],
  },
} as const;

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }): Promise<Metadata> {
  const { locale } = await params;
  const lang = locale in seo ? (locale as keyof typeof seo) : "en";
  const data = seo[lang];
  const canonical = `${SITE_URL}/${lang}`;
  return {
    title: data.title,
    description: data.description,
    keywords: [...data.keywords],
    alternates: { canonical, languages: { "ar-SA": `${SITE_URL}/ar`, "en": `${SITE_URL}/en`, "fr": `${SITE_URL}/fr`, "x-default": `${SITE_URL}/ar` } },
    openGraph: { title: data.title, description: data.description, url: canonical, siteName: "Solimanx", type: "website", locale: lang === "ar" ? "ar_SA" : lang === "fr" ? "fr_FR" : "en_US", images: [{ url: `${SITE_URL}/og.png`, width: 1200, height: 630, alt: "Solimanx — E-commerce built to grow" }] },
    twitter: { card: "summary_large_image", title: data.title, description: data.description, images: [`${SITE_URL}/og.png`] },
  };
}

/* الصفحة الرئيسية تعرض بيانات من المخزن (الإعدادات ومعرض الأعمال لاحقًا)،
   فتُرسم لكل طلب حتى لا يبقى الزائر على نسخة البناء بعد أي حفظ. */
/* الرئيسية تعرض من المخزن (الإعدادات والمعرض)، فتُخدَم من كاش الحافة ويُبطلها كل حفظ. */
export const revalidate = 300;

export default async function HomePage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  const lang = (locale in seo ? locale : "en") as keyof typeof seo;
  /* Pins the locale to the route segment so this page can be prerendered
     instead of rendered on every request. */
  setRequestLocale(lang);
  const faq = HOME_FAQ[lang] ?? HOME_FAQ.en;

  const jsonLd = {
    "@context": "https://schema.org",
    "@graph": [
      /* The agency is declared by the market it serves (areaServed). */
      { "@type": "ProfessionalService", "@id": `${SITE_URL}/#agency`, name: "Solimanx", url: SITE_URL, logo: `${SITE_URL}/icon-512.png`, image: `${SITE_URL}/og.png`, telephone: "+966541807586", email: "mansoor77soliman@gmail.com", priceRange: "$$", hasOfferCatalog: { "@id": `${SITE_URL}/#offers` }, knowsLanguage: ["ar", "en", "fr"], areaServed: [{ "@type": "Country", name: "Saudi Arabia" }, { "@type": "Country", name: "United Arab Emirates" }, { "@type": "Country", name: "Kuwait" }, { "@type": "Country", name: "Qatar" }, { "@type": "Country", name: "Bahrain" }, { "@type": "Country", name: "Oman" }], sameAs: ["https://www.instagram.com/amdesign.ksa/", "https://x.com/am_designing", "https://www.tiktok.com/@amdesigne.sa"] },
      { "@type": "OfferCatalog", "@id": `${SITE_URL}/#offers`, name: lang === "ar" ? "عروض سليمان" : "Solimanx offers", itemListElement: [{ "@type": "Offer", name: lang === "ar" ? "خصم 50% على تصميم متجر سلة أو زد" : "50% off Salla or Zid store design", url: `${SITE_URL}/${lang}`, seller: { "@id": `${SITE_URL}/#agency` }, areaServed: { "@type": "Country", name: "Saudi Arabia" }, itemOffered: { "@type": "Service", name: "Salla and Zid Store Design & Development", provider: { "@id": `${SITE_URL}/#agency` } } }] },
      { "@type": "WebSite", "@id": `${SITE_URL}/#website`, url: SITE_URL, name: "Solimanx", publisher: { "@id": `${SITE_URL}/#agency` }, inLanguage: ["ar", "en", "fr"] },
      /* The service list now mirrors the eight tracks the page actually
         renders; it used to name four, half of which were not on the page. */
      { "@type": "ItemList", name: "Solimanx Services", itemListElement: ["Salla and Zid Store Design & Development", "Brand Identity and Creative Design", "E-commerce SEO and Conversion Optimization", "Digital Marketing and Campaign Management", "Custom Apps and Dashboards", "Automation and Systems Integration", "AI Product Photography and Content", "Exhibition Booth Design"].map((name, index) => ({ "@type": "ListItem", position: index + 1, item: { "@type": "Service", name, provider: { "@id": `${SITE_URL}/#agency` }, areaServed: { "@type": "Country", name: "Saudi Arabia" } } })) },
      /* The FAQ section was rendered but never described, so it could never
         qualify for an FAQ rich result. */
      { "@type": "FAQPage", "@id": `${SITE_URL}/${lang}#faq`, inLanguage: lang, mainEntity: faq.map(([question, answer]) => ({ "@type": "Question", name: question, acceptedAnswer: { "@type": "Answer", text: answer } })) },
      { "@type": "BreadcrumbList", itemListElement: [{ "@type": "ListItem", position: 1, name: "Solimanx", item: `${SITE_URL}/${lang}` }] },
    ],
  };
  /* المعرض من المخزن فوق الكود: الأعمال الثلاثة عشر كما هي حتى يعدّلها،
     وسجل بلا أصل في الكود يبقى مخفيًا حتى ينشره هو. */
  const entries = await readWorkEntries();
  const showcase = entries
    .filter((entry) => entry.published)
    .map((entry) => ({
      key: entry.key,
      name: entry.name,
      note: entry.note,
      url: entry.url,
      domain: entry.domain,
      shot: entry.shot ?? entry.fallback ?? "",
      fallback: entry.fallback,
      noSeo: entry.noSeo,
    }));

  return <><script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} /><SiteShell><HomeExperience locale={lang} showcase={showcase} /></SiteShell></>;
}
