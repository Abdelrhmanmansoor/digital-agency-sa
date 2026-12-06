import type { Metadata } from "next";
import SiteShell from "@/components/layout/SiteShell";
import { PageShell, Section, SectionHead, ui } from "@/components/layout/PageShell";
import LeadForm from "@/components/shared/LeadForm";
import { SITE_URL, hreflangMap } from "@/lib/site";
import { AI_COPY, type AiCopy } from "@/lib/ai-media-copy";
import { AI_PROJECTS, aiImage } from "@/lib/ai-media-samples";
import { interestLink, portfolioCopy, PortfolioContact, PortfolioWork } from "./AiPortfolio";
import styles from "./AiPortfolio.module.css";
import AiStudio from "./AiStudio";

const pickLoc = (locale: string): "ar" | "en" | "fr" => (locale === "ar" || locale === "fr" ? locale : "en");

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }): Promise<Metadata> {
  const { locale } = await params;
  const loc = pickLoc(locale);
  const t = portfolioCopy(loc);
  const shareImage = { url: SITE_URL + "/ai-media/share.jpg", width: 1200, height: 630, alt: t.heading };
  const canonical = `${SITE_URL}/${locale}/ai-media`;
  return {
    title: t.title + " | Solimanx",
    description: t.lead,
    alternates: { canonical, languages: hreflangMap("/ai-media") },
    openGraph: { title: t.title, description: t.lead, url: canonical, siteName: "Solimanx", type: "website", images: [shareImage] },
    twitter: { card: "summary_large_image", title: t.title, description: t.lead, images: [shareImage.url] },
  };
}

function Cards({ items, contactLocale }: { items: [string, string][]; contactLocale?: "ar" | "en" | "fr" }) {
  const cta = { ar: "استفسر على واتساب", en: "Ask on WhatsApp", fr: "Demander sur WhatsApp" };
  return (
    <div style={{ display: "grid", gap: 16, gridTemplateColumns: "repeat(auto-fit, minmax(260px, 1fr))" }}>
      {items.map(([h, b]) => (
        <article key={h} style={{ background: "#fff", border: "1px solid var(--border)", borderRadius: 16, padding: 22 }}>
          <h3 style={{ fontSize: 17, margin: "0 0 8px" }}>{h}</h3>
          <p style={{ margin: 0, fontSize: 15, lineHeight: 1.85 }}>{b}</p>
          {contactLocale && <a className={styles.serviceLink} href={interestLink(contactLocale, h)} aria-label={cta[contactLocale] + " · " + h} target="_blank" rel="noopener noreferrer">{cta[contactLocale]} <span aria-hidden>↗</span></a>}
        </article>
      ))}
    </div>
  );
}

function Bullets({ items, mark, color }: { items: string[]; mark: string; color: string }) {
  return (
    <ul style={{ listStyle: "none", padding: 0, margin: 0, display: "grid", gap: 12 }}>
      {items.map((x) => (
        <li key={x} style={{ display: "flex", gap: 10, fontSize: 15, lineHeight: 1.85 }}>
          <span aria-hidden style={{ color }}>{mark}</span>
          <span>{x}</span>
        </li>
      ))}
    </ul>
  );
}

export default async function AiMediaPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  const loc = pickLoc(locale);
  const d: AiCopy = AI_COPY[loc];

  const jsonLd = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "Service",
        "@id": `${SITE_URL}/${locale}/ai-media#service`,
        name: d.h1,
        description: d.description,
        inLanguage: loc,
        provider: { "@id": `${SITE_URL}/#agency` },
        areaServed: [{ "@type": "Country", name: "Saudi Arabia" }, { "@type": "Country", name: "United Arab Emirates" }, { "@type": "Country", name: "Kuwait" }, { "@type": "Country", name: "Qatar" }, { "@type": "Country", name: "Bahrain" }, { "@type": "Country", name: "Oman" }],
        serviceType: "AI product images and videos for online stores",
      },
      {
        "@type": "ItemList",
        name: portfolioCopy(loc).heading,
        inLanguage: loc,
        itemListElement: AI_PROJECTS.map((project, index) => ({
          "@type": "ListItem",
          position: index + 1,
          item: {
            "@type": "CreativeWork",
            name: project.title[loc],
            description: project.description[loc],
            url: SITE_URL + "/" + locale + "/ai-media#" + project.id,
            image: project.samples.slice(0, 3).map((sample) => SITE_URL + aiImage(sample.file)),
          },
        })),
      },
      {
        "@type": "FAQPage",
        inLanguage: loc,
        mainEntity: d.faq.map(([q, a]) => ({ "@type": "Question", name: q, acceptedAnswer: { "@type": "Answer", text: a } })),
      },
      {
        "@type": "BreadcrumbList",
        itemListElement: [
          { "@type": "ListItem", position: 1, name: d.crumbs[0], item: `${SITE_URL}/${locale}` },
          { "@type": "ListItem", position: 2, name: d.crumbs[1] },
        ],
      },
    ],
  };

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
      <SiteShell showOffer={false}>
        <PageShell>
          <AiStudio locale={loc} />
          <PortfolioWork locale={loc} />
          <Section tone="surface">
            <SectionHead kicker={d.kicker} title={d.offerTitle} lead={d.offerLead} />
            <h3 style={{ fontSize: 22, margin: "8px 0 16px" }}>{d.videoTitle}</h3>
            <Cards items={d.video} contactLocale={loc} />
            <h3 style={{ fontSize: 22, margin: "40px 0 16px" }}>{d.imageTitle}</h3>
            <Cards items={d.image} contactLocale={loc} />
          </Section>
          <Section>
            <h2 style={{ fontSize: 24, marginTop: 0 }}>{d.whereTitle}</h2>
            <Cards items={d.where} contactLocale={loc} />
          </Section>
          <Section tone="surface">
            <SectionHead kicker={d.kicker} title={d.processTitle} />
            <ol className={ui.grid}>
              {d.process.map(([h, b], i) => (
                <li key={h} className={ui.cardGrey}>
                  <span className={ui.num}>{String(i + 1).padStart(2, "0")}</span>
                  <h3>{h}</h3>
                  <p>{b}</p>
                </li>
              ))}
            </ol>
          </Section>
          <Section>
            <h2 style={{ fontSize: 24, marginTop: 0 }}>{d.rulesTitle}</h2>
            <Cards items={d.rules} />
          </Section>
          <Section tone="surface">
            <div style={{ display: "grid", gap: 40, gridTemplateColumns: "repeat(auto-fit, minmax(300px, 1fr))" }}>
              <div>
                <h2 style={{ fontSize: 24, marginTop: 0 }}>{d.forTitle}</h2>
                <Bullets items={d.forWho} mark="◆" color="#8A6400" />
              </div>
              <div>
                <h2 style={{ fontSize: 24, marginTop: 0 }}>{d.deliverTitle}</h2>
                <Bullets items={d.deliver} mark="✓" color="#1F7A4D" />
              </div>
            </div>
          </Section>
          <Section>
            <h2 style={{ fontSize: 24, marginTop: 0 }}>{d.noTitle}</h2>
            <Bullets items={d.no} mark="✕" color="#B4451F" />
          </Section>
          <Section tone="surface">
            <SectionHead kicker={d.kicker} title={d.faqTitle} />
            <div className={ui.grid2}>
              {d.faq.map(([q, a]) => (
                <div key={q} className={ui.card}><h3>{q}</h3><p>{a}</p></div>
              ))}
            </div>
          </Section>
          <Section tight>
            <PortfolioContact locale={loc} details={d} />
          </Section>
          <Section tone="surface">
            <SectionHead kicker={d.kicker} title={d.formTitle} centered />
            <LeadForm locale={locale} source="ai-media" />
          </Section>
        </PageShell>
      </SiteShell>
    </>
  );
}
