import type { Metadata } from "next";
import SiteShell from "@/components/layout/SiteShell";
import { PageShell, Section, SectionHead } from "@/components/layout/PageShell";
import LeadForm from "@/components/shared/LeadForm";
import { SITE_URL, hreflangMap } from "@/lib/site";
import { AI_COPY, type AiCopy } from "@/lib/ai-media-copy";
import { AI_PROJECTS, aiImage } from "@/lib/ai-media-samples";
import { interestLink, portfolioCopy, PortfolioWork } from "./AiPortfolio";
import styles from "./AiMore.module.css";
import AiStudio from "./AiStudio";
import HotelShowcase from "./HotelShowcase";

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
          <HotelShowcase locale={loc} />
          <PortfolioWork locale={loc} />
          {/* What we make — titles only, one tap to ask about any of them. */}
          <Section tone="surface">
            <SectionHead kicker={d.kicker} title={d.offerTitle} lead={d.offerLead} centered />
            <div className={styles.offer}>
              {([[d.videoTitle, d.video, "▶"], [d.imageTitle, d.image, "◐"]] as const).map(([title, list, icon]) => (
                <article key={title} className={styles.offerCard} data-reveal>
                  <header>
                    <i aria-hidden>{icon}</i>
                    <h3>{title}</h3>
                  </header>
                  <ul>
                    {list.map(([h]) => (
                      <li key={h}>
                        <a href={interestLink(loc, h)} target="_blank" rel="noopener noreferrer">
                          <span aria-hidden>✓</span>
                          {h}
                          <em aria-hidden>↗</em>
                        </a>
                      </li>
                    ))}
                  </ul>
                </article>
              ))}
            </div>
          </Section>

          {/* How it works — one line of numbered steps. */}
          <Section>
            <SectionHead kicker={d.kicker} title={d.processTitle} centered />
            <ol className={styles.steps}>
              {d.process.map(([h], i) => (
                <li key={h} data-reveal data-reveal-delay={String(i * 60)}>
                  <b>{String(i + 1).padStart(2, "0")}</b>
                  <span>{h}</span>
                </li>
              ))}
            </ol>
          </Section>

          {/* Who it is for, what you get, our rules — three short lists. */}
          <Section tone="surface">
            <div className={styles.trio}>
              {([[d.forTitle, d.forWho.slice(0, 4), "◆"], [d.deliverTitle, d.deliver.slice(0, 4), "✓"], [d.rulesTitle, d.rules.map(([h]) => h).slice(0, 4), "★"]] as const).map(([title, list, mark], i) => (
                <article key={title} className={styles.trioCard} data-reveal data-reveal-delay={String(i * 80)}>
                  <h3>{title}</h3>
                  <ul>
                    {list.map((x) => (
                      <li key={x}>
                        <span aria-hidden>{mark}</span>
                        {x}
                      </li>
                    ))}
                  </ul>
                </article>
              ))}
            </div>
          </Section>

          {/* FAQ as a quiet accordion. */}
          <Section>
            <SectionHead kicker={d.kicker} title={d.faqTitle} centered />
            <div className={styles.faq}>
              {d.faq.map(([q, a], i) => (
                <details key={q} open={i === 0}>
                  <summary>{q}</summary>
                  <p>{a}</p>
                </details>
              ))}
            </div>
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
