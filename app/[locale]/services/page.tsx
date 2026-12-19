import type { Metadata } from "next";
import Link from "next/link";
import SiteShell from "@/components/layout/SiteShell";
import { PageHero, PageShell, Section, SectionHead, ui } from "@/components/layout/PageShell";
import { PRODUCTS } from "@/lib/store-data";
import { CATALOG_CATEGORIES } from "@/lib/services-catalog";
import { readServices } from "@/lib/services-store";
import { SITE_URL, hreflangMap } from "@/lib/site";
import { getWhatsAppLink } from "@/lib/utils";
import CatalogBrowser from "@/components/services/CatalogBrowser";

const seo = {
  ar: {
    title: "خدمات تصميم متاجر سلة وزد والسيو | سليمان",
    description: "كل خدماتنا في مكان واحد: تجهيز متجر سلة، ثيم مخصص، تحسين التحويل وSEO، هوية بصرية، تسويق وأتمتة. اطلب مباشرة أو راسلنا.",
    kicker: "الخدمات",
    h1: "خدمات متاجر سلة وزد",
    lead: "ابدأ بالخدمات ذات السعر المعلن، أو انزل إلى الدليل الكامل وابحث فيه بالكلمة أو الفئة. وإن لم تكن متأكدًا، أرسل لنا مشروعك ونقترح عليك الأنسب.",
    cta: "لم تجد ما تبحث عنه؟ أرسل لنا طلبك",
    crumbs: ["الرئيسية", "الخدمات"],
    cost: "كم تكلفة تصميم متجر سلة؟ اقرأ الدليل",
    catalogTitle: "دليل الخدمات الكامل",
    catalogLead: (n: number) => `${n.toLocaleString("ar-SA")} خدمة مرتبة كما يبحث عنها التاجر. ابحث باسم ما تحتاجه أو اختر فئة. الخدمات ذات السعر المعلن في القائمة أعلاه، وهذه تُسعَّر بعرض مكتوب بعد معرفة النطاق.`,
    quote: "اطلب عرض سعر",
  },
  en: {
    title: "Salla & Zid Store Design and SEO Services | Solimanx",
    description: "All our services in one place: Salla store setup, custom themes, conversion and SEO, branding, marketing and automation. Order directly or message us.",
    kicker: "Services",
    h1: "Salla and Zid store services",
    lead: "Start with the priced services, or go down to the full catalogue and search it by word or category. Not sure? Send us your project and we will suggest the right fit.",
    cta: "Can't find what you need? Send us your request",
    crumbs: ["Home", "Services"],
    cost: "How much does a Salla store cost? Read the guide",
    catalogTitle: "The full service catalogue",
    catalogLead: (n: number) => `${n} services, grouped the way merchants look for them. Search for what you need or pick a category. The services with a listed price are above; these are quoted in writing once the scope is known.`,
    quote: "Request a quote",
  },
} as const;

/* French reads the English page body, but a French tab, search result and shared
   link should not be in English, so the metadata is written for French readers. */
const frMeta = {
  title: "Services : design de boutiques Salla et Zid, référencement | Solimanx",
  description:
    "Boutique Salla clé en main, thème sur mesure, conversion, référencement, identité visuelle et automatisation. Commandez directement ou écrivez-nous.",
} as const;

/* دليل الخدمات من المخزن: لكل طلب، وإلا بقي الزائر على نسخة البناء. */
/* دليل الخدمات من المخزن: كاش حافة يُبطل عند الحفظ. */
export const revalidate = 300;

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }): Promise<Metadata> {
  const { locale } = await params;
  const d = locale === "fr" ? frMeta : seo[locale === "ar" ? "ar" : "en"];
  return {
    title: d.title,
    description: d.description,
    alternates: { canonical: `${SITE_URL}/${locale}/services`, languages: hreflangMap("/services") },
    robots: { index: true, follow: true },
  };
}

export default async function ServicesPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  const ar = locale === "ar";
  const d = seo[ar ? "ar" : "en"];
  /* الخدمات من المخزن مع الكود، والمخفي منها لا يظهر للزائر. */
  const catalog = await readServices();
  const items = [...PRODUCTS].filter((p) => p.inStock).sort((a, b) => a.order - b.order);
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "ItemList",
    name: d.h1,
    itemListElement: items.map((p, i) => ({
      "@type": "ListItem",
      position: i + 1,
      url: `${SITE_URL}/${locale}/store/${p.slug}`,
      name: ar ? p.nameAr : p.nameEn,
    })),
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
          crumbsLabel={ar ? "مسار التنقل" : "Breadcrumb"}
          aside={
            <a href="#catalog" className={ui.pillLink}>
              {ar ? `تصفّح الدليل الكامل (${catalog.length.toLocaleString("ar-SA")} خدمة)` : `Browse the full catalogue (${catalog.length} services)`}
            </a>
          }
        />
        <Section tone="surface">
          <ul className={ui.grid}>
            {items.map((p) => (
              <li key={p.slug} className={ui.card}>
                <h2>
                  <Link href={`/${locale}/store/${p.slug}`}>{ar ? p.nameAr : p.nameEn}</Link>
                </h2>
                <p>{ar ? p.shortDescAr : p.shortDescEn}</p>
                <span className={ui.cardArrow} aria-hidden>{ar ? "←" : "→"}</span>
              </li>
            ))}
          </ul>
          <div className={ui.linkRow}>
            <Link href={`/${locale}/contact`} className={ui.pillLink}>{d.cta}</Link>
            <Link href={`/${locale}/salla-store-cost`} className={ui.pillLink}>{d.cost}</Link>
          </div>
        </Section>

        <Section id="catalog">
          <SectionHead kicker={ar ? "الدليل" : "Catalog"} title={d.catalogTitle} lead={d.catalogLead(catalog.length)} />
          <CatalogBrowser
            locale={ar ? "ar" : "en"}
            whatsappBase={getWhatsAppLink()}
            categories={CATALOG_CATEGORIES.map((c) => ({ id: c.id, name: ar ? c.ar : c.en, blurb: ar ? c.blurbAr : c.blurbEn }))}
            services={catalog.map((x) => ({
              slug: x.slug,
              cat: x.cat,
              name: ar ? x.ar : x.en,
              promise: ar ? x.promiseAr : x.promiseEn,
              forWho: ar ? x.forAr : x.forEn,
            }))}
          />
        </Section>
      </PageShell>
    </SiteShell>
  );
}
