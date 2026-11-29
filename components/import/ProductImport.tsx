/* Server component for /product-import. Built on the lawyer landing styles
   so the two page families read as one system. */

import Link from "next/link";
import { getWhatsAppLink } from "@/lib/utils";
import { COMPARE, EXTRA_PER_100, IMPORT_FAQ, IMPORT_PACKAGES, SEO_REWRITE_PER_PRODUCT, SOURCES, STEPS } from "@/lib/product-import";
import base from "@/components/legal/LegalLanding.module.css";
import styles from "./ProductImport.module.css";

type Lang = "ar" | "en";

const ui = {
  ar: {
    home: "الرئيسية",
    store: "المنتجات",
    crumb: "سحب المنتجات",
    kicker: "خدمة سحب ونقل المنتجات",
    h1: "سحب منتجات أي متجر إلى سلة أو زد — 100 منتج بـ 49 ر.س",
    lead: "نسحب المنتجات بصورها وأسعارها ومقاساتها وألوانها من أي متجر أو مورّد — سلة، زد، شوبيفاي، أمازون، نون، علي إكسبريس — ونرفعها لمتجرك جاهزة للبيع خلال 24 ساعة.",
    cta: "اطلب السحب على واتساب",
    ctaAlt: "شاهد الباقات",
    chips: ["خلال 24 ساعة", "متغيرات وSKU", "رفع مباشر", "عقد وفاتورة"],
    sources: "نسحب من",
    packs: "الباقات",
    packsTitle: "عدد أكبر، وسعر أقل من السوق.",
    products: "منتج",
    sar: "ر.س",
    within: (h: number) => (h <= 48 ? `خلال ${h} ساعة` : `خلال ${h / 24} أيام`),
    order: "اطلب هذه الباقة",
    best: "الأكثر طلبًا",
    extra: `كل 100 منتج إضافية: ${EXTRA_PER_100} ر.س · إعادة كتابة العنوان والوصف بكلمات مفتاحية: ${SEO_REWRITE_PER_PRODUCT} ر.س للمنتج`,
    compare: "مقارنة",
    compareTitle: "ما تدفعه في السوق، وما تدفعه عندنا.",
    colRow: "البند",
    colMarket: "متوسط عروض المستقلين",
    colUs: "AM Design",
    compareNote: "أسعار السوق من عروض منشورة على منصة خمسات لنفس الخدمة (نوفمبر 2026)، محوّلة بسعر 3.75 ر.س للدولار.",
    how: "طريقة العمل",
    howTitle: "ثلاث خطوات، وتستلم متجرًا ممتلئًا.",
    seoTitle: "لماذا لا تكتفي بالنسخ؟",
    seoBody: "الأوصاف المنسوخة حرفيًا موجودة في عشرات المتاجر، وجوجل يختار واحدة فقط ليعرضها. إعادة كتابة العنوان والوصف بكلمات يبحث بها عميلك تجعل صفحة منتجك هي التي تظهر — ولهذا نضيفها كخيار بسعر رمزي.",
    seoCta: "اطلب السحب مع إعادة الكتابة",
    faq: "أسئلة شائعة",
    product: "صفحة الخدمة في المتجر",
    related: "خدمات مرتبطة",
    relatedLinks: [
      ["/store/salla-store-setup", "تجهيز متجر سلة كامل"],
      ["/store/store-seo", "سيو المتاجر"],
      ["/store/ai-product-photography", "تصوير المنتجات بالذكاء الاصطناعي"],
      ["/store/store-products-analysis", "تحليل منتجات المتجر"],
    ],
    closeTitle: "متجرك فاضي؟ نملؤه لك اليوم.",
    closeBody: "أرسل رابط المتجر أو المورّد وعدد المنتجات، ونرد خلال ساعة بالسعر والموعد.",
    hello: "مرحبًا، أريد خدمة سحب المنتجات. رابط المصدر: ",
    pack: (n: string, c: number) => `مرحبًا، أريد باقة «${n}» لسحب ${c} منتج. رابط المصدر: `,
    seoMsg: "مرحبًا، أريد سحب المنتجات مع إعادة كتابة العناوين والأوصاف بكلمات مفتاحية. رابط المصدر: ",
  },
  en: {
    home: "Home",
    store: "Products",
    crumb: "Product import",
    kicker: "Product import & migration",
    h1: "Import products from any store to Salla or Zid — 100 products for 49 SAR",
    lead: "We pull products with images, prices, sizes and colours from any store or supplier — Salla, Zid, Shopify, Amazon, Noon, AliExpress — and upload them ready to sell within 24 hours.",
    cta: "Order on WhatsApp",
    ctaAlt: "See the packages",
    chips: ["Within 24 hours", "Variants & SKUs", "Direct upload", "Contract & invoice"],
    sources: "We import from",
    packs: "Packages",
    packsTitle: "More products, for less than the market.",
    products: "products",
    sar: "SAR",
    within: (h: number) => (h <= 48 ? `Within ${h} hours` : `Within ${h / 24} days`),
    order: "Order this package",
    best: "Most requested",
    extra: `Each extra 100 products: ${EXTRA_PER_100} SAR · Keyword-rich title and description rewrite: ${SEO_REWRITE_PER_PRODUCT} SAR per product`,
    compare: "Comparison",
    compareTitle: "What the market charges, and what we charge.",
    colRow: "Item",
    colMarket: "Typical freelancer offer",
    colUs: "AM Design",
    compareNote: "Market prices from published Khamsat listings for the same service (Nov 2026), converted at 3.75 SAR per USD.",
    how: "How it works",
    howTitle: "Three steps to a full store.",
    seoTitle: "Why not just copy?",
    seoBody: "Word-for-word descriptions exist on dozens of stores, and Google shows only one. Rewriting titles and descriptions around what your customers search makes your page the one that appears — so we offer it for a token price.",
    seoCta: "Order with SEO rewrite",
    faq: "Questions",
    product: "Service page in the store",
    related: "Related services",
    relatedLinks: [
      ["/store/salla-store-setup", "Complete Salla store setup"],
      ["/store/store-seo", "E-commerce SEO"],
      ["/store/ai-product-photography", "AI product photography"],
      ["/store/store-products-analysis", "Store product analysis"],
    ],
    closeTitle: "Empty store? We'll fill it today.",
    closeBody: "Send the store or supplier link and product count; we reply within the hour with price and timing.",
    hello: "Hello, I would like the product import service. Source link: ",
    pack: (n: string, c: number) => `Hello, I would like the "${n}" package to import ${c} products. Source link: `,
    seoMsg: "Hello, I would like product import with keyword-rich title and description rewrites. Source link: ",
  },
} as const;

export default function ProductImport({ lang }: { lang: Lang }) {
  const t = ui[lang];
  const p = (x: { ar: string; en: string }) => x[lang];
  const wa = getWhatsAppLink(t.hello);

  return (
    <div className={base.page}>
      <section className={base.hero} data-own-spacing>
        <div className={base.shell}>
          <nav className={base.crumbs} aria-label="Breadcrumb">
            <Link href={`/${lang}`}>{t.home}</Link>
            <span aria-hidden>/</span>
            <Link href={`/${lang}/store`}>{t.store}</Link>
            <span aria-hidden>/</span>
            <span aria-current="page">{t.crumb}</span>
          </nav>
          <p className={base.kicker}>{t.kicker}</p>
          <h1 className={base.h1}>{t.h1}</h1>
          <p className={base.lead}>{t.lead}</p>
          <div className={base.actions}>
            <a href={wa} target="_blank" rel="noopener noreferrer" className="btn-primary">
              <span className={base.dot} aria-hidden />
              {t.cta}
            </a>
            <a href="#packages" className="btn-secondary">{t.ctaAlt}</a>
          </div>
          <ul className={styles.chips}>
            {t.chips.map((c) => <li key={c}>✓ {c}</li>)}
          </ul>
        </div>
      </section>

      <section className={styles.sources} aria-label={t.sources} data-own-spacing>
        <span>{t.sources}</span>
        <div className={styles.sourceTrack}>
          {[0, 1].map((k) => (
            <div key={k} aria-hidden={k === 1 || undefined}>
              {SOURCES.map((s) => <b key={s}>{s}</b>)}
            </div>
          ))}
        </div>
      </section>

      <section id="packages" className={base.section} data-own-spacing>
        <div className={base.shell}>
          <p className={base.kicker}>{t.packs}</p>
          <h2 className={base.h2} data-reveal>{t.packsTitle}</h2>
          <div className={base.packs}>
            {IMPORT_PACKAGES.map((pack, i) => (
              <article key={pack.key} className={base.pack} data-best={pack.best || undefined} data-spot data-reveal data-reveal-delay={String(i * 60)}>
                {pack.best && <em className={base.best}>{t.best}</em>}
                <h3>{p(pack.name)}</h3>
                <p className={styles.count}><b dir="ltr">{pack.count.toLocaleString("en-US")}</b> {t.products}</p>
                <div className={base.price}>
                  <strong dir="ltr">{pack.price}</strong>
                  <small>{t.sar}</small>
                  <span>· {t.within(pack.hours)}</span>
                </div>
                <ul>{pack.includes.map((x) => <li key={x.en}>{p(x)}</li>)}</ul>
                <a href={getWhatsAppLink(t.pack(p(pack.name), pack.count))} target="_blank" rel="noopener noreferrer" className={base.packCta}>{t.order}</a>
              </article>
            ))}
          </div>
          <p className={styles.extra}>{t.extra}</p>
        </div>
      </section>

      <section className={`${base.section} ${base.alt}`} data-own-spacing>
        <div className={base.shell}>
          <p className={base.kicker}>{t.compare}</p>
          <h2 className={base.h2} data-reveal>{t.compareTitle}</h2>
          <div className={styles.tableWrap} data-reveal>
            <table className={styles.table}>
              <thead>
                <tr><th>{t.colRow}</th><th>{t.colMarket}</th><th>{t.colUs}</th></tr>
              </thead>
              <tbody>
                {COMPARE.map((r) => (
                  <tr key={r.row.en}><td>{p(r.row)}</td><td>{p(r.market)}</td><td>{p(r.us)}</td></tr>
                ))}
              </tbody>
            </table>
          </div>
          <p className={styles.note}>{t.compareNote}</p>
        </div>
      </section>

      <section className={base.section} data-own-spacing>
        <div className={base.shell}>
          <p className={base.kicker}>{t.how}</p>
          <h2 className={base.h2} data-reveal>{t.howTitle}</h2>
          <ol className={base.blueprint}>
            {STEPS.map((s, i) => (
              <li key={s.title.en} data-spot data-reveal data-reveal-delay={String(i * 60)}>
                <span>{String(i + 1).padStart(2, "0")}</span>
                <p><b>{p(s.title)}</b></p>
                <p className={base.muted}>{p(s.body)}</p>
              </li>
            ))}
          </ol>
          <div className={base.note} data-reveal>
            <b>{t.seoTitle}</b> {t.seoBody}{" "}
            <a href={getWhatsAppLink(t.seoMsg)} target="_blank" rel="noopener noreferrer" style={{ color: "var(--yellow)", fontWeight: 700 }}>{t.seoCta}</a>
          </div>
        </div>
      </section>

      <section className={`${base.section} ${base.alt}`} data-own-spacing>
        <div className={`${base.shell} ${base.split}`}>
          <h2 className={base.h2}>{t.faq}</h2>
          <div className={base.faq}>
            {IMPORT_FAQ.map((f) => (
              <details key={f.q.en}>
                <summary>{p(f.q)}</summary>
                <p>{p(f.a)}</p>
              </details>
            ))}
          </div>
        </div>
      </section>

      <section className={base.section} data-own-spacing>
        <div className={base.shell}>
          <div className={base.links}>
            <div>
              <h2 className={base.h3}>{t.related}</h2>
              <ul>
                <li><Link href={`/${lang}/store/product-import`}>{t.product}</Link></li>
                {t.relatedLinks.map(([href, label]) => <li key={href}><Link href={`/${lang}${href}`}>{label}</Link></li>)}
              </ul>
            </div>
          </div>
          <div className={base.closing} data-reveal>
            <h2>{t.closeTitle}</h2>
            <p>{t.closeBody}</p>
            <a href={wa} target="_blank" rel="noopener noreferrer" className={base.closingCta}>{t.cta}</a>
          </div>
        </div>
      </section>
    </div>
  );
}
