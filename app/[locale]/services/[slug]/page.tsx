import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import SiteShell from "@/components/layout/SiteShell";
import { PageShell, PageHero, Section, SectionHead, ui } from "@/components/layout/PageShell";
import { CATALOG, CATALOG_CATEGORIES } from "@/lib/services-catalog";
import { readPublishedServiceFresh, readServices } from "@/lib/services-store";
import { SITE_URL, hreflangMap } from "@/lib/site";
import { getWhatsAppLink } from "@/lib/utils";

interface Props {
  params: Promise<{ locale: string; slug: string }>;
}

/* صفحة الخدمة تقرأ خدمتها بمفتاحها وقت الطلب: لا قائمة ولا كاش بيانات أمامها،
   فالحفظ يظهر في الطلب التالي لصفحته. الفهرس يبقى على كاشه القصير. */
export const dynamic = "force-dynamic";
export const revalidate = 0;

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
    heroCta: "اطلب عرض سعر",
    heroNote: "يصلك العرض مكتوبًا بالنطاق والمدة والسعر قبل أي التزام.",
    allInCat: (c: string) => `كل خدمات ${c}`,
    crumbsLabel: "مسار التنقل",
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
    heroCta: "Request a quote",
    heroNote: "You get the scope, timeline and price in writing before you commit.",
    allInCat: (c: string) => `All ${c} services`,
    crumbsLabel: "Breadcrumb",
  },
} as const;

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale, slug } = await params;
  const s = await readPublishedServiceFresh(slug);
  if (!s) return { title: "Not found", robots: { index: false, follow: false } };
  const ar = locale === "ar";
  const name = ar ? s.ar : s.en;
  const desc = ar ? s.promiseAr : s.promiseEn;
  /* Entries written with their own SEO fields use them; older entries keep the
     title pattern and the promise line exactly as before. */
  const metaTitle = (ar ? s.metaTitleAr : s.metaTitleEn) ?? `${name} | ${ar ? "سليمان" : "Solimanx"}`;
  const metaDesc = (ar ? s.metaDescAr : s.metaDescEn) ?? desc;
  const canonical = `${SITE_URL}/${locale}/services/${s.slug}`;
  return {
    title: metaTitle,
    description: metaDesc,
    alternates: { canonical, languages: hreflangMap(`/services/${s.slug}`) },
    openGraph: {
      title: metaTitle,
      description: metaDesc,
      url: canonical,
      siteName: "Solimanx",
      type: "website",
      locale: ar ? "ar_SA" : locale === "fr" ? "fr_FR" : "en_US",
      images: [{ url: `${SITE_URL}/og.png`, width: 1200, height: 630, alt: name }],
    },
    twitter: { card: "summary_large_image", title: metaTitle, description: metaDesc, images: [`${SITE_URL}/og.png`] },
  };
}

export default async function CatalogServicePage({ params }: Props) {
  const { locale, slug } = await params;
  /* الدليل من المخزن إن وُجد، وإلا من الكود. المخفي لا صفحة له. */
  const catalog = await readServices();
  const s = catalog.find((item) => item.slug === slug);
  if (!s) notFound();

  const ar = locale === "ar";
  const t = copy[ar ? "ar" : "en"];
  const cat = CATALOG_CATEGORIES.find((c) => c.id === s.cat)!;
  const name = ar ? s.ar : s.en;
  const deliverables = ar ? s.getAr : s.getEn;
  const body = ar ? s.bodyAr : s.bodyEn;
  const catName = ar ? cat.ar : cat.en;
  const catHref = `/${locale}/services#cat-${cat.id}`;
  /* Neighbours in the catalogue first (the services listed around this one
     are the closest in scope), then the rest of the category. */
  const siblings = catalog.filter((x) => x.cat === s.cat && x.slug !== s.slug);
  const at = catalog.filter((x) => x.cat === s.cat).findIndex((x) => x.slug === s.slug);
  const related = [...siblings.slice(at), ...siblings.slice(0, at)].slice(0, 3);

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
            kicker={catName}
            title={name}
            lead={ar ? s.promiseAr : s.promiseEn}
            crumbs={[
              { label: t.home, href: `/${locale}` },
              { label: t.services, href: `/${locale}/services` },
              { label: name },
            ]}
            crumbsLabel={t.crumbsLabel}
            aside={
              <>
                <a href={getWhatsAppLink(t.msg(name))} target="_blank" rel="noopener noreferrer" className="btn-primary">
                  {t.heroCta}
                </a>
                <p style={{ margin: 0, fontSize: 13.5, lineHeight: 1.7, color: "#5c5850" }}>{t.heroNote}</p>
                <Link href={catHref} className={ui.pillLink}>{t.allInCat(catName)}</Link>
              </>
            }
          />
          <Section tone="surface">
            <div className={ui.panel}>
              {body ? (
                <p style={{ margin: "0 0 28px", maxWidth: 760, fontSize: 15.5, lineHeight: 1.9, color: "#3f3c36" }}>
                  {body}
                </p>
              ) : null}
              <SectionHead kicker={ar ? "النطاق" : "Scope"} title={t.get} lead={`${t.who}: ${ar ? s.forAr : s.forEn}`} />
              <ul className={ui.grid}>
                {deliverables.map((d, i) => (
                  <li key={d} className={ui.cardGrey}>
                    <span className={ui.num}>{String(i + 1).padStart(2, "0")}</span>
                    <h3>{d}</h3>
                  </li>
                ))}
              </ul>
            </div>
          </Section>
          <Section>
            <SectionHead kicker={ar ? "طريقة العمل" : "Process"} title={t.how} />
            <ol className={ui.grid}>
              {t.steps.map(([step, body], i) => (
                <li key={step} className={ui.card}>
                  <span className={ui.num}>{String(i + 1).padStart(2, "0")}</span>
                  <h3>{step}</h3>
                  <p>{body}</p>
                </li>
              ))}
            </ol>
            <div className={ui.cta} style={{ marginTop: 40 }}>
              <div>
                <h2>{ar ? "جاهز نبدأ؟" : "Ready to start?"}</h2>
                <p>{t.ctaNote}</p>
              </div>
              <div className={ui.ctaActions}>
                <a href={getWhatsAppLink(t.msg(name))} target="_blank" rel="noopener noreferrer" className="btn-gold">
                  {t.cta}
                </a>
                <Link href={`/${locale}/salla-store-cost`} className={ui.pillLink}>{t.cost}</Link>
                <Link href={`/${locale}/contact`} className={ui.pillLink}>{t.contact}</Link>
              </div>
            </div>
          </Section>
          {related.length > 0 && (
            <Section tone="surface">
              <SectionHead kicker={ar ? "قد يهمك" : "Related"} title={t.related} />
              <ul className={ui.grid}>
                {related.map((r) => (
                  <li key={r.slug} className={ui.card}>
                    <h3>
                      <Link href={`/${locale}/services/${r.slug}`}>{ar ? r.ar : r.en}</Link>
                    </h3>
                    <p>{ar ? r.promiseAr : r.promiseEn}</p>
                    <span className={ui.cardArrow} aria-hidden>{ar ? "←" : "→"}</span>
                  </li>
                ))}
              </ul>
              <div className={ui.linkRow}>
                <Link href={catHref} className={ui.pillLink}>{t.allInCat(catName)}</Link>
                <Link href={`/${locale}/services#catalog`} className={ui.pillLink}>{ar ? "الدليل الكامل للخدمات" : "The full service catalogue"}</Link>
              </div>
            </Section>
          )}
        </PageShell>
      </SiteShell>
    </>
  );
}
