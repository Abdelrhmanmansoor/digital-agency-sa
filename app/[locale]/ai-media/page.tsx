import type { Metadata } from "next";
import Link from "next/link";
import SiteShell from "@/components/layout/SiteShell";
import { PageShell, PageHero, Section, SectionHead } from "@/components/layout/PageShell";
import LeadForm from "@/components/shared/LeadForm";
import { SITE_URL, hreflangMap } from "@/lib/site";
import { getWhatsAppLink } from "@/lib/utils";
import { AI_COPY, type AiCopy } from "@/lib/ai-media-copy";
import { AI_SAMPLES } from "@/lib/ai-media-samples";

/* The AI images and video expertise page. Copy only describes what the studio
   does and how it checks the work: no counts, clients, results or prices.
   Real samples go in lib/ai-media-samples.ts; until there are some, the
   gallery is simply not rendered. */

const pickLoc = (locale: string): "ar" | "en" | "fr" => (locale === "ar" || locale === "fr" ? locale : "en");

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }): Promise<Metadata> {
  const { locale } = await params;
  const d = AI_COPY[pickLoc(locale)];
  const canonical = `${SITE_URL}/${locale}/ai-media`;
  return {
    title: d.title,
    description: d.description,
    alternates: { canonical, languages: hreflangMap("/ai-media") },
    openGraph: { title: d.title, description: d.description, url: canonical, siteName: "Solimanx", type: "website", images: [{ url: `${SITE_URL}/og.png`, width: 1200, height: 630, alt: "Solimanx" }] },
    twitter: { card: "summary_large_image", title: d.title, description: d.description, images: [`${SITE_URL}/og.png`] },
  };
}

function Cards({ items }: { items: [string, string][] }) {
  return (
    <div style={{ display: "grid", gap: 16, gridTemplateColumns: "repeat(auto-fit, minmax(260px, 1fr))" }}>
      {items.map(([h, b]) => (
        <article key={h} style={{ background: "#fff", border: "1px solid var(--border)", borderRadius: 16, padding: 22 }}>
          <h3 style={{ fontSize: 17, margin: "0 0 8px" }}>{h}</h3>
          <p style={{ margin: 0, fontSize: 15, lineHeight: 1.85 }}>{b}</p>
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
        areaServed: [{ "@type": "Country", name: "Saudi Arabia" }, { "@type": "Country", name: "Egypt" }],
        serviceType: "AI product images and videos for online stores",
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
      <SiteShell>
        <PageShell>
          <PageHero
            kicker={d.kicker}
            title={d.h1}
            lead={d.lead}
            crumbs={[{ label: d.crumbs[0], href: `/${locale}` }, { label: d.crumbs[1] }]}
            aside={
              <div style={{ display: "grid", gap: 12 }}>
                <a className="btn-primary" href={getWhatsAppLink(d.ctaMsg)} target="_blank" rel="noopener noreferrer">{d.cta}</a>
                <Link href={`/${locale}/store/ai-product-photography`} style={{ textDecoration: "underline", fontWeight: 600 }}>{d.seeProduct}</Link>
              </div>
            }
          />
          <Section tone="surface">
            <SectionHead kicker={d.kicker} title={d.offerTitle} lead={d.offerLead} />
            <h3 style={{ fontSize: 22, margin: "8px 0 16px" }}>{d.videoTitle}</h3>
            <Cards items={d.video} />
            <h3 style={{ fontSize: 22, margin: "40px 0 16px" }}>{d.imageTitle}</h3>
            <Cards items={d.image} />
          </Section>
          {AI_SAMPLES.length > 0 && (
            <Section>
              <h2 style={{ fontSize: 24, marginTop: 0 }}>{d.galleryTitle}</h2>
              <div style={{ display: "grid", gap: 16, gridTemplateColumns: "repeat(auto-fit, minmax(240px, 1fr))" }}>
                {AI_SAMPLES.map((s) =>
                  s.kind === "video" ? (
                    <video key={s.src} src={s.src} poster={s.poster} controls preload="none" playsInline style={{ width: "100%", borderRadius: 14 }} aria-label={s.alt[loc]} />
                  ) : (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img key={s.src} src={s.src} alt={s.alt[loc]} loading="lazy" style={{ width: "100%", borderRadius: 14 }} />
                  ),
                )}
              </div>
            </Section>
          )}
          <Section>
            <h2 style={{ fontSize: 24, marginTop: 0 }}>{d.whereTitle}</h2>
            <Cards items={d.where} />
          </Section>
          <Section tone="surface">
            <h2 style={{ fontSize: 24, marginTop: 0 }}>{d.processTitle}</h2>
            <ol style={{ paddingInlineStart: 22, display: "grid", gap: 14, lineHeight: 1.85 }}>
              {d.process.map(([h, b]) => (
                <li key={h}><strong>{h}.</strong> {b}</li>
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
            <h2 style={{ fontSize: 24, marginTop: 0 }}>{d.faqTitle}</h2>
            <div style={{ display: "grid", gap: 16 }}>
              {d.faq.map(([q, a]) => (
                <div key={q}><h3 style={{ fontSize: 17, margin: "0 0 6px" }}>{q}</h3><p style={{ margin: 0, lineHeight: 1.8 }}>{a}</p></div>
              ))}
            </div>
          </Section>
          <Section>
            <h2 style={{ fontSize: 24, marginTop: 0 }}>{d.formTitle}</h2>
            <LeadForm locale={locale} source="ai-media" />
          </Section>
        </PageShell>
      </SiteShell>
    </>
  );
}
