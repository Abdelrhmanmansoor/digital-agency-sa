import { Metadata } from "next";
import { notFound } from "next/navigation";
import Link from "next/link";
import LeadForm from "@/components/shared/LeadForm";
import SiteShell from "@/components/layout/SiteShell";
import ProductDetail from "./ProductDetail";
import { toLang } from "@/components/store/product-copy";
import { getProductBySlug, PRODUCTS } from "@/lib/store-data";
import { relatedArticles, serviceFaq } from "@/lib/service-faq";
import { SITE_URL, hreflangMap } from "@/lib/site";

interface Props {
  params: Promise<{ locale: string; slug: string }>;
}

/* ─── Generate Static Params ────────────────────────────────────────────────── */
export async function generateStaticParams() {
  return PRODUCTS.flatMap((product) =>
    ["ar", "en", "fr"].map((locale) => ({
      locale,
      slug: product.slug,
    }))
  );
}

/* ─── SEO Metadata ──────────────────────────────────────────────────────────── */
export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale, slug } = await params;
  const product = getProductBySlug(slug);

  if (!product) {
    return { title: "Not Found", robots: { index: false, follow: false } };
  }

  const isAr = locale === "ar";
  const title = isAr ? product.nameAr : product.nameEn;
  const description = isAr ? product.shortDescAr : product.shortDescEn;
  /* The suffix was a hard-coded Arabic string appended to English and French
     titles too, and the page carried neither canonical nor hreflang. */
  const suffix = isAr ? "منتجات سليمان" : "Solimanx";
  const canonical = `${SITE_URL}/${locale}/store/${product.slug}`;

  return {
    title: `${title} | ${suffix}`,
    description,
    alternates: {
      canonical,
      languages: hreflangMap(`/store/${product.slug}`),
    },
    openGraph: {
      title,
      description,
      url: canonical,
      siteName: "Solimanx",
      type: "website",
      locale: isAr ? "ar_SA" : locale === "fr" ? "fr_FR" : "en_US",
      images: [{ url: `${SITE_URL}/og.png`, width: 1200, height: 630, alt: title }],
    },
    twitter: { card: "summary_large_image", title, description, images: [`${SITE_URL}/og.png`] },
  };
}

/* ─── Page Component ────────────────────────────────────────────────────────── */
export default async function ProductPage({ params }: Props) {
  const { locale, slug } = await params;
  const product = getProductBySlug(slug);

  if (!product) {
    notFound();
  }

  const isAr = locale === "ar";
  const lang = toLang(locale);
  const faq = serviceFaq(product, lang);
  const reading = relatedArticles(product).map((a) => ({
    id: a.id,
    title: isAr ? a.titleAr : a.titleEn,
  }));
  const jsonLd = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "Product",
        name: isAr ? product.nameAr : product.nameEn,
        description: isAr ? product.shortDescAr : product.shortDescEn,
        sku: product.id,
        url: `${SITE_URL}/${locale}/store/${product.slug}`,
        /* Google requires `image` for a Product to be eligible for product
           snippets; the store has no per-product photography yet, so the
           brand card stands in until it does. */
        image: [product.image ? `${SITE_URL}${product.image}` : `${SITE_URL}/og.png`],
        brand: { "@type": "Brand", name: "Solimanx" },
        /* No aggregateRating. It used to be emitted from two hard-coded
           numbers in store-data.ts with no review system anywhere behind
           them. Google requires ratings in Product markup to come from
           genuine, first-party reviews; fabricated ones are a policy
           violation that risks a manual action against the whole domain.
           `offers` stays — the price and availability below are real. */
        offers: {
          "@type": "Offer",
          price: String(product.price),
          priceCurrency: "SAR",
          availability: product.inStock
            ? "https://schema.org/InStock"
            : "https://schema.org/OutOfStock",
          url: `${SITE_URL}/${locale}/store/${product.slug}`,
          seller: { "@type": "Organization", name: "Solimanx", url: SITE_URL },
        },
      },
      /* The questions are rendered on the page as well as described here;
         Google requires the two to match, and they are built from the same
         array so they cannot drift. */
      {
        "@type": "FAQPage",
        "@id": `${SITE_URL}/${locale}/store/${product.slug}#faq`,
        inLanguage: locale,
        mainEntity: faq.map(([question, answer]) => ({
          "@type": "Question",
          name: question,
          acceptedAnswer: { "@type": "Answer", text: answer },
        })),
      },
      {
        "@type": "BreadcrumbList",
        itemListElement: [
          { "@type": "ListItem", position: 1, name: isAr ? "الرئيسية" : "Home", item: `${SITE_URL}/${locale}` },
          { "@type": "ListItem", position: 2, name: isAr ? "المنتجات" : "Products", item: `${SITE_URL}/${locale}/store` },
          { "@type": "ListItem", position: 3, name: isAr ? product.nameAr : product.nameEn },
        ],
      },
    ],
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />
      <SiteShell>
        <ProductDetail product={product} lang={lang} faq={faq} reading={reading} />
        {product.slug === "ai-product-photography" && (
          <div style={{ maxWidth: 960, margin: "0 auto", padding: "24px 20px 0" }}>
            <Link href={"/" + locale + "/ai-media#work"} className="btn-primary">
              {isAr ? "شاهد نماذج تصوير المنتجات وإعلانات الذكاء الاصطناعي" : locale === "fr" ? "Voir les photos et publicités réalisées par IA" : "See AI product photography and ad work"}
            </Link>
          </div>
        )}
        <section aria-labelledby="product-lead" style={{ maxWidth: 960, margin: "0 auto", padding: "48px 20px 72px" }}>
          <h2 id="product-lead" style={{ fontSize: 24, margin: "0 0 8px" }}>
            {isAr ? "عندك سؤال عن هذه الخدمة؟" : "Questions about this service?"}
          </h2>
          <p style={{ margin: "0 0 20px", color: "#6e6a61", lineHeight: 1.8 }}>
            {isAr
              ? "اكتب لنا تفاصيل متجرك وسنرد عليك. تعرف أكثر عن ما يحدد السعر في "
              : "Send us your store details and we will reply. Learn what sets the price in "}
            <Link href={`/${locale}/salla-store-cost`} style={{ textDecoration: "underline" }}>
              {isAr ? "دليل تكلفة تصميم متجر سلة" : "our store cost guide"}
            </Link>
            .
          </p>
          {(product.slug === "salla-store-setup" || product.slug === "salla-custom-theme" || product.slug === "store-seo") && (
            <p style={{ margin: "0 0 20px", color: "#6e6a61", lineHeight: 1.8 }}>
              {isAr ? "تبي تشتري ثيم أول؟ عندنا كوبون خصم لكل ثيم في متجر ثيمات سلة، وخصم 70% على تصميم المتجر إذا شريت الثيم من عندنا — " : "Buying a theme first? We keep a coupon for every theme in the Salla theme store, and 70% off the store design when you buy the theme through us — "}
              <Link href={`/${locale}/salla-theme-coupons`} style={{ textDecoration: "underline" }}>
                {isAr ? "شف أكواد خصم ثيمات سلة" : "see the Salla theme coupons"}
              </Link>
              .
            </p>
          )}
          <LeadForm locale={locale} source={`product:${product.slug}`} />
        </section>
      </SiteShell>
    </>
  );
}
