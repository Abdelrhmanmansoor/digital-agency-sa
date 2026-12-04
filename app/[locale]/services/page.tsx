import type { Metadata } from "next";
import Link from "next/link";
import SiteShell from "@/components/layout/SiteShell";
import { PageShell, PageHero, Section } from "@/components/layout/PageShell";
import { PRODUCTS } from "@/lib/store-data";
import { CATALOG, CATALOG_CATEGORIES } from "@/lib/services-catalog";
import { SITE_URL, hreflangMap } from "@/lib/site";

const seo = {
  ar: {
    title: "خدمات تصميم متاجر سلة وزد والسيو | سليمان",
    description: "كل خدماتنا في مكان واحد: تجهيز متجر سلة، ثيم مخصص، تحسين التحويل وSEO، هوية بصرية، تسويق وأتمتة. اطلب مباشرة أو راسلنا.",
    kicker: "الخدمات",
    h1: "خدمات متاجر سلة وزد",
    lead: "اختر الخدمة التي تحتاجها وافتح صفحتها لتعرف ما تشمله وسعرها ومدتها. وإن لم تكن متأكدًا، أرسل لنا مشروعك ونقترح عليك الأنسب.",
    cta: "لم تجد ما تبحث عنه؟ أرسل لنا طلبك",
    crumbs: ["الرئيسية", "الخدمات"],
    cost: "كم تكلفة تصميم متجر سلة؟ اقرأ الدليل",
    catalogTitle: "دليل الخدمات الكامل",
    catalogLead: "١٠٠ خدمة مرتبة كما يبحث عنها التاجر. الخدمات ذات السعر المعلن في القائمة أعلاه، وهذه تُسعَّر بعرض مكتوب بعد معرفة النطاق.",
    quote: "اطلب عرض سعر",
  },
  en: {
    title: "Salla & Zid Store Design and SEO Services | Solimanx",
    description: "All our services in one place: Salla store setup, custom themes, conversion and SEO, branding, marketing and automation. Order directly or message us.",
    kicker: "Services",
    h1: "Salla and Zid store services",
    lead: "Pick the service you need and open its page to see what it includes, its price and turnaround. Not sure? Send us your project and we will suggest the right fit.",
    cta: "Can't find what you need? Send us your request",
    crumbs: ["Home", "Services"],
    cost: "How much does a Salla store cost? Read the guide",
    catalogTitle: "The full service catalogue",
    catalogLead: "One hundred services, grouped the way merchants look for them. The services with a listed price are above; these are quoted in writing once the scope is known.",
    quote: "Request a quote",
  },
} as const;

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }): Promise<Metadata> {
  const { locale } = await params;
  const d = seo[locale === "ar" ? "ar" : "en"];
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
        />
        <Section tone="surface">
          <ul style={{ listStyle: "none", padding: 0, margin: 0, display: "grid", gap: 16, gridTemplateColumns: "repeat(auto-fill, minmax(260px, 1fr))" }}>
            {items.map((p) => (
              <li key={p.slug} style={{ border: "1px solid #e6e2d8", padding: 20, background: "#fff" }}>
                <h2 style={{ fontSize: 18, margin: "0 0 8px" }}>
                  <Link href={`/${locale}/store/${p.slug}`}>{ar ? p.nameAr : p.nameEn}</Link>
                </h2>
                <p style={{ margin: 0, color: "#6e6a61", fontSize: 14, lineHeight: 1.7 }}>{ar ? p.shortDescAr : p.shortDescEn}</p>
              </li>
            ))}
          </ul>
          <p style={{ marginTop: 28 }}>
            <Link href={`/${locale}/contact`} style={{ fontWeight: 600, textDecoration: "underline" }}>{d.cta}</Link>
            {" · "}
            <Link href={`/${locale}/salla-store-cost`} style={{ textDecoration: "underline" }}>{d.cost}</Link>
          </p>
        </Section>
      </PageShell>

      <Section>
        <h2 style={{ fontSize: 28, marginTop: 0 }}>{d.catalogTitle}</h2>
        <p style={{ maxWidth: 720, lineHeight: 1.85, color: "#4a463f" }}>{d.catalogLead}</p>
        {CATALOG_CATEGORIES.map((cat) => {
          const catItems = CATALOG.filter((x) => x.cat === cat.id);
          if (!catItems.length) return null;
          return (
            <div key={cat.id} style={{ marginTop: 40 }}>
              <h3 style={{ fontSize: 20, margin: "0 0 6px" }}>{ar ? cat.ar : cat.en}</h3>
              <p style={{ margin: "0 0 16px", fontSize: 14, lineHeight: 1.7, color: "#6e6a61" }}>{ar ? cat.blurbAr : cat.blurbEn}</p>
              <ul style={{ listStyle: "none", padding: 0, margin: 0, display: "grid", gap: 14, gridTemplateColumns: "repeat(auto-fill, minmax(280px, 1fr))" }}>
                {catItems.map((x) => (
                  <li key={x.slug} style={{ border: "1px solid #e6e2d8", background: "#fff", padding: 18 }}>
                    <h4 style={{ fontSize: 16, margin: "0 0 6px" }}>
                      <Link href={`/${locale}/services/${x.slug}`}>{ar ? x.ar : x.en}</Link>
                    </h4>
                    <p style={{ margin: 0, fontSize: 13.5, lineHeight: 1.7, color: "#6e6a61" }}>{ar ? x.promiseAr : x.promiseEn}</p>
                  </li>
                ))}
              </ul>
            </div>
          );
        })}
      </Section>
    </SiteShell>
  );
}
