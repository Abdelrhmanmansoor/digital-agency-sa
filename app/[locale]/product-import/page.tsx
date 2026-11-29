import type { Metadata } from "next";
import SiteShell from "@/components/layout/SiteShell";
import ProductImport from "@/components/import/ProductImport";
import { IMPORT_FAQ, IMPORT_KEYWORDS, IMPORT_PACKAGES } from "@/lib/product-import";
import { SITE_URL, hreflangMap } from "@/lib/site";

const seo = {
  ar: {
    title: "سحب منتجات أي متجر إلى سلة أو زد | 100 منتج بـ 49 ر.س | AM Design",
    description: "خدمة سحب ونقل المنتجات من أي متجر: سلة، زد، شوبيفاي، أمازون، نون، علي إكسبريس. الصور والأسعار والمقاسات وSKU، رفع مباشر خلال 24 ساعة. 100 منتج بـ 49 ر.س و500 منتج بـ 149 ر.س.",
  },
  en: {
    title: "Import Products from Any Store to Salla or Zid | 100 for 49 SAR | AM Design",
    description: "Product import and migration from any store — Salla, Zid, Shopify, Amazon, Noon, AliExpress — with images, prices, variants and SKUs, uploaded within 24 hours. 100 products 49 SAR, 500 products 149 SAR.",
  },
} as const;

type Params = { params: Promise<{ locale: string }> };
const langOf = (l: string) => (l === "ar" ? "ar" : "en") as "ar" | "en";

export function generateStaticParams() {
  return ["ar", "en", "fr"].map((locale) => ({ locale }));
}

export async function generateMetadata({ params }: Params): Promise<Metadata> {
  const { locale } = await params;
  const lang = langOf(locale);
  const data = seo[lang];
  const canonical = `${SITE_URL}/${locale}/product-import`;
  return {
    title: data.title,
    description: data.description,
    keywords: [...IMPORT_KEYWORDS[lang]],
    alternates: { canonical, languages: hreflangMap("/product-import") },
    openGraph: { title: data.title, description: data.description, url: canonical, siteName: "AM Design", type: "website", locale: lang === "ar" ? "ar_SA" : "en_US", images: [{ url: `${SITE_URL}/og.png`, width: 1200, height: 630, alt: "AM Design" }] },
    twitter: { card: "summary_large_image", title: data.title, description: data.description, images: [`${SITE_URL}/og.png`] },
  };
}

export default async function ProductImportPage({ params }: Params) {
  const { locale } = await params;
  const lang = langOf(locale);
  const url = `${SITE_URL}/${locale}/product-import`;
  const jsonLd = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "Service",
        "@id": `${url}#service`,
        name: lang === "ar" ? "سحب ونقل المنتجات إلى سلة وزد" : "Product import to Salla and Zid",
        description: seo[lang].description,
        url,
        serviceType: lang === "ar" ? "سحب منتجات ونقلها بين المتاجر" : "Product import and store migration",
        provider: { "@id": `${SITE_URL}/#agency` },
        areaServed: [{ "@type": "Country", name: "Saudi Arabia" }, { "@type": "Place", name: "GCC" }],
        offers: IMPORT_PACKAGES.map((p) => ({
          "@type": "Offer",
          name: `${p.name[lang]} — ${p.count} ${lang === "ar" ? "منتج" : "products"}`,
          price: p.price,
          priceCurrency: "SAR",
          availability: "https://schema.org/InStock",
          url: `${url}#packages`,
        })),
      },
      {
        "@type": "FAQPage",
        "@id": `${url}#faq`,
        inLanguage: locale,
        mainEntity: IMPORT_FAQ.map((f) => ({ "@type": "Question", name: f.q[lang], acceptedAnswer: { "@type": "Answer", text: f.a[lang] } })),
      },
      {
        "@type": "BreadcrumbList",
        itemListElement: [
          { "@type": "ListItem", position: 1, name: "AM Design", item: `${SITE_URL}/${locale}` },
          { "@type": "ListItem", position: 2, name: lang === "ar" ? "المنتجات" : "Products", item: `${SITE_URL}/${locale}/store` },
          { "@type": "ListItem", position: 3, name: lang === "ar" ? "سحب المنتجات" : "Product import", item: url },
        ],
      },
    ],
  };

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
      <SiteShell>
        <ProductImport lang={lang} />
      </SiteShell>
    </>
  );
}
