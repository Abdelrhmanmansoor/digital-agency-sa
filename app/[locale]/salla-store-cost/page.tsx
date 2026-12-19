import type { Metadata } from "next";
import Link from "next/link";
import SiteShell from "@/components/layout/SiteShell";
import { PageShell, PageHero, Section, SectionHead, ui } from "@/components/layout/PageShell";
import LeadForm from "@/components/shared/LeadForm";
import { SITE_URL, hreflangMap } from "@/lib/site";

type Copy = {
  title: string; description: string; kicker: string; h1: string; lead: string;
  crumbs: [string, string]; factorsTitle: string; factors: [string, string][];
  faqTitle: string; faq: [string, string][]; priceCta: string; formTitle: string;
};

const ar: Copy = {
  title: "كم تكلفة تصميم متجر سلة أو زد؟ دليل الأسعار والعوامل | سليمان",
  description: "ما الذي يحدد سعر تصميم متجر سلة أو زد: عدد الأقسام والمنتجات، الثيم المخصص، الهوية، الربط. دليل عملي لتعرف ماذا تدفع ولماذا.",
  kicker: "دليل الأسعار",
  h1: "كم تكلفة تصميم متجر سلة أو زد؟",
  lead: "السعر يختلف حسب حجم المتجر ومستوى التخصيص. هذا الدليل يوضح العوامل التي تحدد السعر حتى تقارن العروض بوعي.",
  crumbs: ["الرئيسية", "دليل الأسعار"],
  factorsTitle: "ما الذي يحدد سعر تصميم المتجر؟",
  factors: [
    ["عدد الأقسام والصفحات", "كلما زاد عدد الأقسام في الصفحة الرئيسية وصفحات المنتج والتصنيفات زاد العمل المطلوب."],
    ["عدد المنتجات", "رفع المنتجات وكتابة الأوصاف وضبط التصنيفات يستغرق وقتًا يتناسب مع الحجم."],
    ["ثيم جاهز أم مخصص", "تعديل ثيم موجود أسرع وأقل تكلفة، والثيم المبني من الصفر على هوية علامتك أعلى تكلفة لكنه يميّز متجرك."],
    ["الهوية البصرية والشعار", "إن لم تكن لديك هوية، فتصميم الشعار والألوان والخطوط خدمة مستقلة."],
    ["الربط والإعدادات", "بوابات الدفع وشركات الشحن والتقسيط وأدوات التتبع تُضبط عادةً ضمن التجهيز، وتختلف حسب احتياجك."],
    ["اشتراك المنصة", "اشتراك سلة أو زد نفسه يُدفع للمنصة مباشرة وهو منفصل عن أجر التصميم."],
  ],
  faqTitle: "أسئلة شائعة عن تكلفة المتجر",
  faq: [
    ["هل السعر ثابت لكل المتاجر؟", "لا. يُحدد بحسب عدد الأقسام والمنتجات ومتطلبات التصميم، ويمكن أن يتغير بعد مراجعة تفاصيل متجرك."],
    ["هل أدفع اشتراك سلة أو زد لكم؟", "لا. الاشتراك يُدفع للمنصة مباشرة، وأجر التصميم والتجهيز منفصل عنه."],
    ["كيف أعرف السعر المناسب لمتجري؟", "اطّلع على خدماتنا وأسعارها المعلنة، أو أرسل لنا رابط متجرك وما تريده ونرد عليك بعرض واضح."],
  ],
  priceCta: "شاهد الخدمات والأسعار المعلنة",
  formTitle: "احصل على عرض لمتجرك",
};

const en: Copy = {
  title: "How Much Does a Salla or Zid Store Design Cost? Pricing Guide | Solimanx",
  description: "What sets the price of a Salla or Zid store design: sections, products, custom theme, branding, integrations. A practical guide to what you pay for and why.",
  kicker: "Pricing guide",
  h1: "How much does a Salla or Zid store design cost?",
  lead: "The price depends on store size and level of customisation. This guide explains the factors so you can compare quotes with confidence.",
  crumbs: ["Home", "Pricing guide"],
  factorsTitle: "What sets the price of a store design?",
  factors: [
    ["Number of sections and pages", "More sections on the home page, product pages and category pages means more design and build work."],
    ["Number of products", "Uploading products, writing descriptions and organising categories takes time in proportion to the catalogue size."],
    ["Ready theme or custom theme", "Adapting an existing theme is faster and cheaper. A theme built from scratch on your brand costs more and sets your store apart."],
    ["Branding and logo", "If you do not have a brand identity yet, logo, colours and typography are a separate service."],
    ["Integrations and setup", "Payment gateways, shipping carriers, instalments and tracking are normally configured during setup and vary with your needs."],
    ["Platform subscription", "The Salla or Zid plan itself is paid to the platform directly and is separate from the design fee."],
  ],
  faqTitle: "Common questions about store cost",
  faq: [
    ["Is the price the same for every store?", "No. It depends on sections, products and design requirements, and can change after we review your store details."],
    ["Do I pay the Salla or Zid subscription to you?", "No. The plan is paid to the platform directly. Design and setup are billed separately."],
    ["How do I know the right price for my store?", "Browse our services and listed prices, or send your store link and requirements and we will reply with a clear quote."],
  ],
  priceCta: "See services and listed prices",
  formTitle: "Get a quote for your store",
};

/* French reads the English guide; the metadata is French and promises exactly
   what the page holds: the factors behind the price, not a price list. */
const frMeta = {
  title: "Coût d'une boutique Salla ou Zid : guide des tarifs | Solimanx",
  description:
    "Ce qui fait varier le prix d'une boutique Salla ou Zid : sections, produits, thème, langues et intégrations, avec les fourchettes pratiquées.",
} as const;

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }): Promise<Metadata> {
  const { locale } = await params;
  const d = locale === "fr" ? frMeta : locale === "ar" ? ar : en;
  return {
    title: d.title,
    description: d.description,
    alternates: { canonical: `${SITE_URL}/${locale}/salla-store-cost`, languages: hreflangMap("/salla-store-cost") },
    robots: { index: true, follow: true },
  };
}

export default async function CostGuidePage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  const d = locale === "ar" ? ar : en;
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    inLanguage: locale === "ar" ? "ar" : "en",
    mainEntity: d.faq.map(([q, a]) => ({ "@type": "Question", name: q, acceptedAnswer: { "@type": "Answer", text: a } })),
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
          <SectionHead kicker={locale === "ar" ? "عوامل السعر" : "Price factors"} title={d.factorsTitle} />
          <ol className={ui.grid}>
            {d.factors.map(([t, x], i) => (
              <li key={t} className={ui.cardGrey}>
                <span className={ui.num}>{String(i + 1).padStart(2, "0")}</span>
                <h3>{t}</h3>
                <p>{x}</p>
              </li>
            ))}
          </ol>
          <div className={ui.linkRow}>
            <Link href={`/${locale}/store`} className={ui.pillLink}>{d.priceCta} <span aria-hidden>{locale === "ar" ? "←" : "→"}</span></Link>
          </div>
        </Section>
        <Section>
          <SectionHead kicker={locale === "ar" ? "أسئلة شائعة" : "FAQ"} title={d.faqTitle} />
          <div className={ui.grid2}>
            {d.faq.map(([q, a]) => (
              <div key={q} className={ui.card}>
                <h3>{q}</h3>
                <p>{a}</p>
              </div>
            ))}
          </div>
        </Section>
        <Section tone="surface">
          <SectionHead kicker={locale === "ar" ? "عرض سعر" : "Get a quote"} title={d.formTitle} centered />
          <LeadForm locale={locale} source="cost-guide" />
        </Section>
      </PageShell>
    </SiteShell>
  );
}
