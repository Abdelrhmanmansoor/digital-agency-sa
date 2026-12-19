import type { Metadata } from "next";
import Link from "next/link";
import SiteShell from "@/components/layout/SiteShell";
import { PageShell, PageHero, Section, SectionHead, ui } from "@/components/layout/PageShell";
import { SITE_URL, hreflangMap } from "@/lib/site";
import { AGENCY_INFO, getWhatsAppLink } from "@/lib/utils";

/* The one page a first-time buyer looks for and the site did not have: who is
   behind it, how the work runs, and what the studio will not do. Everything
   here is either a fact already declared elsewhere on the site (location,
   languages, markets, payment terms) or a working rule, so nothing needs a
   number nobody can verify. */

const copy = {
  ar: {
    title: "من نحن | استوديو تصميم متاجر سلة وزد | سليمان",
    description: "استوديو يخدم تجار سلة وزد في السعودية والخليج: تصميم وتطوير المتاجر، الهوية، السيو والتسويق. كيف نعمل، وما لا نفعله.",
    kicker: "من نحن",
    h1: "استوديو متخصص في متاجر سلة وزد",
    lead: "لا نعمل في كل شيء. نعمل في شيء واحد: أن يبدو المتجر محترمًا، وأن يعمل بلا أخطاء، وأن يأتي بطلبات.",
    crumbs: ["الرئيسية", "من نحن"],
    whatTitle: "ما نفعله",
    what: [
      "نصمم ونطور متاجر سلة وزد: من تجهيز المتجر من الصفر إلى ثيم مخصص مبني حول علامتك.",
      "نبني الهوية التي تُستخدم في المتجر والإعلان والتغليف، حتى لا تظهر العلامة بشكل مختلف في كل مكان.",
      "نعمل على الظهور في البحث: صفحات المنتجات والتصنيفات، البنية التقنية، والكلمات التي يبحث بها من ينوي الشراء.",
      "نربط الأنظمة ببعضها حتى يتوقف الفريق عن نسخ الأرقام بين الشاشات.",
    ],
    howTitle: "كيف نعمل",
    how: [
      ["نطاق مكتوب", "كل عمل يبدأ بعرض مكتوب: ما سينفذ، وما لن ينفذ، والمدة والسعر. لا يبدأ شيء قبل موافقتك."],
      ["مراحل", "التسليم على مراحل، ولك مراجعة في كل مرحلة قبل أن تبدأ التي بعدها."],
      ["قرارات موثقة", "نوضح لماذا اخترنا كل حل، وما البديل، حتى تستطيع متابعة العمل بدوننا."],
      ["تسليم نظيف", "ملفات منظمة، ودليل استخدام لما سلمناه، ودعم بعد التسليم."],
    ],
    noTitle: "ما لا نفعله",
    no: [
      "لا نكتب تقييمات أو أرقامًا لم نرها بأعيننا، ولا نضيف شهادات عملاء بدون إذنهم.",
      "لا نعد بنتائج بحث أو مبيعات بأرقام مضمونة، لأن أحدًا لا يملكها.",
      "لا نبدأ عملًا قبل عرض مكتوب وموافقتك عليه.",
      "لا نستخدم محتوى أو صورًا من مواقع أخرى بدون حق.",
    ],
    whereTitle: "أين نعمل",
    where: "نعمل مع تجار في السعودية والإمارات والكويت وقطر والبحرين وعُمان. نعمل بالعربية والإنجليزية والفرنسية، والدفع بعقد وفاتورة على مراحل.",
    faqTitle: "أسئلة سريعة",
    faq: [
      ["من ينفذ العمل؟", "الاستوديو يعمل مباشرة معك من أول رسالة إلى التسليم، ولا يمر مشروعك عبر وسطاء."],
      ["كيف أبدأ؟", "أرسل رابط متجرك وما تريده على واتساب، ونرد بأسئلة قصيرة ثم عرض مكتوب بالنطاق والمدة والسعر."],
      ["هل تعملون مع متاجر خارج السعودية؟", "نعم، نعمل مع متاجر سلة وزد في الخليج، ومع متاجر على منصات أخرى عند الحاجة."],
    ],
    cta: "تحدث معنا على واتساب",
    services: "تصفح كل الخدمات",
    contact: "أو أرسل تفاصيل مشروعك",
    msg: "مرحبًا، قرأت صفحة من نحن وأريد أن أعرف كيف نبدأ.",
  },
  en: {
    title: "About | A studio for Salla and Zid stores | Solimanx",
    description: "A studio working with Salla and Zid merchants across Saudi Arabia and the Gulf: store design and build, identity, SEO and marketing. How we work, and what we will not do.",
    kicker: "About",
    h1: "A studio that only works on Salla and Zid stores",
    lead: "We do not do everything. We do one thing: make the store look credible, work without faults, and bring orders.",
    crumbs: ["Home", "About"],
    whatTitle: "What we do",
    what: [
      "We design and build Salla and Zid stores: from a store set up from scratch to a custom theme built around your brand.",
      "We build the identity that holds across the store, the ads and the packaging, so the brand does not look different everywhere it appears.",
      "We work on search visibility: product and category pages, technical structure, and the phrases people use when they intend to buy.",
      "We connect systems so your team stops copying numbers between screens.",
    ],
    howTitle: "How we work",
    how: [
      ["A written scope", "Every job starts with a written offer: what will be done, what will not, the timeline and the price. Nothing starts before you approve it."],
      ["In stages", "Delivery runs in stages, and you review each one before the next begins."],
      ["Documented decisions", "We explain why each choice was made and what the alternative was, so you can carry on without us."],
      ["A clean handover", "Organised files, a guide to what was delivered, and support after handover."],
    ],
    noTitle: "What we will not do",
    no: [
      "We do not write reviews or numbers we have not seen ourselves, and we do not publish client testimonials without permission.",
      "We do not promise guaranteed rankings or sales figures, because nobody owns those.",
      "We do not start work before a written offer is approved.",
      "We do not use copy or images from other sites without the right to use them.",
    ],
    whereTitle: "Where we work",
    where: "We work with merchants in Saudi Arabia, the UAE, Kuwait, Qatar, Bahrain and Oman. We work in Arabic, English and French, and payment runs on a contract and an invoice, in stages.",
    faqTitle: "Quick questions",
    faq: [
      ["Who does the work?", "The studio works with you directly, from the first message to handover. Your project does not pass through middlemen."],
      ["How do I start?", "Send your store link and what you want on WhatsApp; we reply with a few short questions and then a written offer with scope, timeline and price."],
      ["Do you work with stores outside Saudi Arabia?", "Yes. We work with Salla and Zid stores across the Gulf, and with stores on other platforms where it makes sense."],
    ],
    cta: "Talk to us on WhatsApp",
    services: "Browse every service",
    contact: "Or send your project details",
    msg: "Hello, I read the About page and I would like to know how we start.",
  },
} as const;

/* French reads the English page body; the metadata is written for French
   readers so the tab and the search result are not in English. */
const frMeta = {
  title: "À propos | Un studio pour les boutiques Salla et Zid | Solimanx",
  description:
    "Un studio pour les marchands Salla et Zid en Arabie saoudite et dans le Golfe : boutiques, identité, référencement, marketing. Notre méthode et nos limites.",
} as const;

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }): Promise<Metadata> {
  const { locale } = await params;
  const d = locale === "fr" ? { ...copy.en, ...frMeta } : copy[locale === "ar" ? "ar" : "en"];
  const canonical = `${SITE_URL}/${locale}/about`;
  return {
    title: d.title,
    description: d.description,
    alternates: { canonical, languages: hreflangMap("/about") },
    openGraph: {
      title: d.title,
      description: d.description,
      url: canonical,
      siteName: "Solimanx",
      type: "website",
      locale: locale === "ar" ? "ar_SA" : locale === "fr" ? "fr_FR" : "en_US",
      images: [{ url: `${SITE_URL}/og.png`, width: 1200, height: 630, alt: "Solimanx" }],
    },
    twitter: { card: "summary_large_image", title: d.title, description: d.description, images: [`${SITE_URL}/og.png`] },
  };
}

export default async function AboutPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  const ar = locale === "ar";
  const d = copy[ar ? "ar" : "en"];

  const jsonLd = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "AboutPage",
        url: `${SITE_URL}/${locale}/about`,
        inLanguage: locale,
        about: { "@id": `${SITE_URL}/#agency` },
        description: d.description,
      },
      {
        "@type": "FAQPage",
        "@id": `${SITE_URL}/${locale}/about#faq`,
        inLanguage: locale,
        mainEntity: d.faq.map(([q, a]) => ({
          "@type": "Question",
          name: q,
          acceptedAnswer: { "@type": "Answer", text: a },
        })),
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
            <SectionHead kicker={d.kicker} title={d.whatTitle} />
            <ul className={ui.grid2}>
              {d.what.map((x, i) => (
                <li key={x} className={ui.card}>
                  <span className={ui.num}>{String(i + 1).padStart(2, "0")}</span>
                  <p style={{ color: "inherit", fontSize: 15 }}>{x}</p>
                </li>
              ))}
            </ul>
          </Section>
          <Section>
            <SectionHead kicker={ar ? "طريقة العمل" : "Process"} title={d.howTitle} />
            <ol className={ui.grid}>
              {d.how.map(([head, body], i) => (
                <li key={head} className={ui.cardGrey}>
                  <span className={ui.num}>{String(i + 1).padStart(2, "0")}</span>
                  <h3>{head}</h3>
                  <p>{body}</p>
                </li>
              ))}
            </ol>
          </Section>
          <Section tone="surface">
            <SectionHead kicker={ar ? "حدودنا" : "Our limits"} title={d.noTitle} />
            <ul className={ui.grid2}>
              {d.no.map((x) => (
                <li key={x} className={ui.card} style={{ flexDirection: "row", alignItems: "flex-start", gap: 14 }}>
                  <span aria-hidden style={{ flex: "none", width: 28, height: 28, borderRadius: "50%", display: "grid", placeItems: "center", background: "#FBEDE7", color: "#B4451F", fontSize: 12 }}>✕</span>
                  <p style={{ color: "inherit", fontSize: 15 }}>{x}</p>
                </li>
              ))}
            </ul>
          </Section>
          <Section>
            <div className={ui.panel}>
              <SectionHead kicker={ar ? "الأسواق" : "Markets"} title={d.whereTitle} lead={d.where} />
              <div className={ui.grid}>
                {d.faq.map(([q, a]) => (
                  <div key={q} className={ui.cardGrey}>
                    <h3>{q}</h3>
                    <p>{a}</p>
                  </div>
                ))}
              </div>
            </div>
          </Section>
          <Section tight>
            <div className={ui.cta}>
              <div>
                <h2>{ar ? "جاهز نبدأ؟" : "Ready to start?"}</h2>
                <p>{d.lead}</p>
              </div>
              <div className={ui.ctaActions}>
                <a href={getWhatsAppLink(d.msg)} target="_blank" rel="noopener noreferrer" className="btn-gold">{d.cta}</a>
                <Link href={`/${locale}/services`} className={ui.pillLink}>{d.services}</Link>
              </div>
            </div>
          </Section>
        </PageShell>
      </SiteShell>
    </>
  );
}
