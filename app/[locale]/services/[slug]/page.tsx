import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import SiteShell from "@/components/layout/SiteShell";
import { PageShell, PageHero, Section } from "@/components/layout/PageShell";
import { CATALOG, CATALOG_CATEGORIES, type CatalogService } from "@/lib/services-catalog";
import { SITE_URL, hreflangMap } from "@/lib/site";
import { getWhatsAppLink } from "@/lib/utils";

interface Props {
  params: Promise<{ locale: string; slug: string }>;
}

const bySlug = (slug: string): CatalogService | undefined => CATALOG.find((s) => s.slug === slug);

export async function generateStaticParams() {
  return CATALOG.flatMap((s) => ["ar", "en", "fr"].map((locale) => ({ locale, slug: s.slug })));
}

const copy = {
  ar: {
    brand: "سليمان",
    home: "الرئيسية",
    services: "الخدمات",
    get: "ما تحصل عليه",
    who: "لمن هذه الخدمة",
    how: "كيف تسير الخدمة",
    steps: [
      ["رسالة واتساب", "تفتح المحادثة باسم الخدمة، فنرد بأسئلة قصيرة عن متجرك."],
      ["عرض ونطاق", "نرسل عرضًا مكتوبًا بالنطاق والمدة والسعر قبل أي عمل."],
      ["تنفيذ ومراجعة", "ننفذ على مراحل، ولك مراجعة في كل مرحلة قبل التالية."],
    ],
    cta: "اطلب عرض سعر عبر واتساب",
    ctaNote: "لا يوجد سعر ثابت لهذه الخدمة: السعر يعتمد على حجم متجرك ونطاق العمل، ويُرسل مكتوبًا قبل البدء.",
    related: "خدمات قريبة",
    cost: "كم تكلفة تصميم متجر سلة أو زد؟ اقرأ دليل الأسعار",
    contact: "أو أرسل تفاصيل مشروعك من صفحة التواصل",
    msg: (name: string) => `مرحبًا، أريد عرض سعر لخدمة: ${name}.`,
  },
  en: {
    brand: "Solimanx",
    home: "Home",
    services: "Services",
    get: "What you get",
    who: "Who this is for",
    how: "How the work runs",
    steps: [
      ["A WhatsApp message", "The chat opens with the service named; we reply with a few short questions about your store."],
      ["A quote and a scope", "You get the scope, the timeline and the price in writing before any work starts."],
      ["Build and review", "We work in stages, and you review each one before the next begins."],
    ],
    cta: "Request a quote on WhatsApp",
    ctaNote: "This service has no fixed price: it depends on your store and the scope, and the price is sent in writing before work starts.",
    related: "Related services",
    cost: "How much does a Salla or Zid store cost? Read the pricing guide",
    contact: "Or send your project details from the contact page",
    msg: (name: string) => `Hello, I would like a quote for: ${name}.`,
  },
} as const;

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale, slug } = await params;
  const s = bySlug(slug);
  if (!s) return { title: "Not found", robots: { index: false, follow: false } };
  const ar = locale === "ar";
  const name = ar ? s.ar : s.en;
  const desc = ar ? s.promiseAr : s.promiseEn;
  const canonical = `${SITE_URL}/${locale}/services/${s.slug}`;
  return {
    title: `${name} | ${ar ? "سليمان" : "Solimanx"}`,
    description: desc,
    alternates: { canonical, languages: hreflangMap(`/services/${s.slug}`) },
    openGraph: {
      title: name,
      description: desc,
      url: canonical,
      siteName: "Solimanx",
      type: "website",
      locale: ar ? "ar_SA" : locale === "fr" ? "fr_FR" : "en_US",
      images: [{ url: `${SITE_URL}/og.png`, width: 1200, height: 630, alt: name }],
    },
    twitter: { card: "summary_large_image", title: name, description: desc, images: [`${SITE_URL}/og.png`] },
  };
}

export default async function CatalogServicePage({ params }: Props) {
  const { locale, slug } = await params;
  const s = bySlug(slug);
  if (!s) notFound();

  const ar = locale === "ar";
  const t = copy[ar ? "ar" : "en"];
  const cat = CATALOG_CATEGORIES.find((c) => c.id === s.cat)!;
  const name = ar ? s.ar : s.en;
  const deliverables = ar ? s.getAr : s.getEn;
  const related = CATALOG.filter((x) => x.cat === s.cat && x.slug !== s.slug).slice(0, 3);

  const jsonLd = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "Service",
        name,
        description: ar ? s.promiseAr : s.promiseEn,
        serviceType: name,
        url: `${SITE_URL}/${locale}/services/${s.slug}`,
        provider: { "@id": `${SITE_URL}/#agency` },
        areaServed: [
          { "@type": "Country", name: "Saudi Arabia" },
          { "@type": "Country", name: "United Arab Emirates" },
          { "@type": "Country", name: "Kuwait" },
          { "@type": "Country", name: "Qatar" },
          { "@type": "Country", name: "Bahrain" },
          { "@type": "Country", name: "Oman" },
        ],
      },
      {
        "@type": "BreadcrumbList",
        itemListElement: [
          { "@type": "ListItem", position: 1, name: t.home, item: `${SITE_URL}/${locale}` },
          { "@type": "ListItem", position: 2, name: t.services, item: `${SITE_URL}/${locale}/services` },
          { "@type": "ListItem", position: 3, name },
        ],
      },
    ],
  };

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
      <SiteShell>
        <PageShell>
          <PageHero
            kicker={ar ? cat.ar : cat.en}
            title={name}
            lead={ar ? s.promiseAr : s.promiseEn}
            crumbs={[
              { label: t.home, href: `/${locale}` },
              { label: t.services, href: `/${locale}/services` },
              { label: name },
            ]}
          />
          <Section tone="surface">
            <h2 style={{ fontSize: 24, marginTop: 0 }}>{t.get}</h2>
            <ul style={{ listStyle: "none", padding: 0, margin: 0, display: "grid", gap: 12 }}>
              {deliverables.map((d) => (
                <li key={d} style={{ display: "flex", gap: 10, fontSize: 15, lineHeight: 1.8 }}>
                  <span aria-hidden style={{ color: "#8A6400" }}>◆</span>
                  <span>{d}</span>
                </li>
              ))}
            </ul>
            <p style={{ marginTop: 22, fontSize: 15, lineHeight: 1.85, color: "#4a463f" }}>
              <strong>{t.who}: </strong>
              {ar ? s.forAr : s.forEn}
            </p>
          </Section>
          <Section>
            <h2 style={{ fontSize: 24, marginTop: 0 }}>{t.how}</h2>
            <ol style={{ paddingInlineStart: 20, display: "grid", gap: 12, lineHeight: 1.8 }}>
              {t.steps.map(([step, body]) => (
                <li key={step}>
                  <strong>{step}.</strong> {body}
                </li>
              ))}
            </ol>
            <p style={{ marginTop: 26 }}>
              <a href={getWhatsAppLink(t.msg(name))} target="_blank" rel="noopener noreferrer" className="btn-gold">
                {t.cta}
              </a>
            </p>
            <p style={{ marginTop: 12, fontSize: 14, lineHeight: 1.8, color: "#6e6a61" }}>{t.ctaNote}</p>
            <p style={{ marginTop: 18, fontSize: 14 }}>
              <Link href={`/${locale}/salla-store-cost`} style={{ textDecoration: "underline" }}>{t.cost}</Link>
              {" · "}
              <Link href={`/${locale}/contact`} style={{ textDecoration: "underline" }}>{t.contact}</Link>
            </p>
          </Section>
          {related.length > 0 && (
            <Section tone="surface">
              <h2 style={{ fontSize: 22, marginTop: 0 }}>{t.related}</h2>
              <ul style={{ listStyle: "none", padding: 0, margin: 0, display: "grid", gap: 14, gridTemplateColumns: "repeat(auto-fill, minmax(240px, 1fr))" }}>
                {related.map((r) => (
                  <li key={r.slug} style={{ border: "1px solid #e6e2d8", background: "#fff", padding: 18 }}>
                    <h3 style={{ fontSize: 16, margin: "0 0 6px" }}>
                      <Link href={`/${locale}/services/${r.slug}`}>{ar ? r.ar : r.en}</Link>
                    </h3>
                    <p style={{ margin: 0, fontSize: 13.5, lineHeight: 1.7, color: "#6e6a61" }}>{ar ? r.promiseAr : r.promiseEn}</p>
                  </li>
                ))}
              </ul>
            </Section>
          )}
        </PageShell>
      </SiteShell>
    </>
  );
}
