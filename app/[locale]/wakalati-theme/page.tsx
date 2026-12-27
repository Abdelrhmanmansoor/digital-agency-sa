import type { Metadata } from "next";
import SiteShell from "@/components/layout/SiteShell";
import WakalatiTheme from "@/components/wakalati/WakalatiTheme";
import { BLOCKS, FAQ } from "@/lib/wakalati/data";
import { SITE_URL } from "@/lib/site";

/* The guide is written in Arabic; the other locales open the same text and
   point search engines at the Arabic address. */
const url = `${SITE_URL}/ar/wakalati-theme`;
const title = "ثيم وكالتي لمتاجر سلة | شرح العناصر والتركيب وأدوات مجانية";
const description = `دليل ثيم وكالتي على سلة: ${BLOCKS.length} عنصرًا بالصور، ترتيبات جاهزة، خطوات التركيب، مساعد CSS مجاني، قارئ المتجر، وأداة رفع الفيديو.`;
const cover = { url: `${SITE_URL}/wakalati/blocks/hero-studio.webp`, width: 960, height: 600, alt: "ثيم وكالتي" };

export const metadata: Metadata = {
  title,
  description,
  alternates: { canonical: url },
  openGraph: { title, description, url, siteName: "Solimanx", type: "website", locale: "ar_SA", images: [cover] },
  twitter: { card: "summary_large_image", title, description, images: [cover.url] },
};

export default function WakalatiThemePage() {
  const jsonLd = {
    "@context": "https://schema.org",
    "@graph": [
      { "@type": "WebPage", "@id": `${url}#page`, url, name: title, description, inLanguage: "ar", publisher: { "@id": `${SITE_URL}/#agency` } },
      { "@type": "FAQPage", "@id": `${url}#faq`, inLanguage: "ar", mainEntity: FAQ.map(([q, a]) => ({ "@type": "Question", name: q, acceptedAnswer: { "@type": "Answer", text: a } })) },
    ],
  };
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
      <SiteShell showOffer={false}>
        <WakalatiTheme />
      </SiteShell>
    </>
  );
}