import Link from "next/link";
import { Breadcrumbs, Container } from "@/components/layout/PageShell";
import { AI_PROJECTS, aiImage } from "@/lib/ai-media-samples";
import type { AiCopy } from "@/lib/ai-media-copy";
import { SITE_URL, type Locale } from "@/lib/site";
import { getWhatsAppLink } from "@/lib/utils";
import { OPT_MEDIA, optSrcSet } from "@/lib/responsive";
import { ProjectGallery, ShareButton } from "./ProjectGallery";
import { GalleryController, type GalleryData } from "./GalleryController";
import styles from "./AiPortfolio.module.css";
import WorkIndex from "./WorkIndex";

const copy = {
  ar: {
    brand: "سليمان إكس · استوديو الذكاء الاصطناعي",
    title: "تصوير منتجات وإعلانات بالذكاء الاصطناعي",
    lead: "من ملمس العباية إلى انعكاس الضوء على زجاجة العطر. تصفّح أعمال سليمان إكس في تصوير المنتجات، وحملات الأزياء، وإنتاج الفيديو للمتاجر والعلامات التجارية.",
    browse: "تصفّح الأعمال",
    heading: "معرض أعمال سليمان إكس",
    description: "اختر نوع العمل، وافتح المجموعة لمشاهدة الصور والفيديوهات. شارك أي مجموعة برابط مباشر أو اطلب تنفيذ فكرة مشابهة.",
    workNav: "أقسام معرض الأعمال",
    crumb: "مسار التنقل",
    perfume: "زجاجة عطر بإضاءة استوديو دافئة",
    abaya: "عباية عنابية بتفاصيل دانتيل",
    fashion: "إطلالة بنفسجية في مشهد خارجي",
    project: "ابدأ مشروعك على واتساب",
    contact: "أي نوع من المحتوى يحتاجه متجرك؟",
    prompt: "أرسل رابط متجرك وعدد المنتجات والمنصات التي تنشر عليها، لنحدد معك نوع الصور والفيديوهات المناسب.",
  },
  en: {
    brand: "Solimanx · AI Studio",
    title: "AI product photography and ad films",
    lead: "From the drape of an abaya to warm light across a perfume bottle. Explore Solimanx product photography, fashion campaigns and ad films for brands and online stores.",
    browse: "Explore the work",
    heading: "The Solimanx portfolio",
    description: "Choose a collection and open it to view images and films. Share a direct link or ask about a similar project.",
    workNav: "Portfolio collections",
    crumb: "Breadcrumbs",
    perfume: "Perfume bottle in warm studio light",
    abaya: "Burgundy abaya with lace detail",
    fashion: "Lavender look in an outdoor setting",
    project: "Start a project on WhatsApp",
    contact: "What does your store need?",
    prompt: "Send your store link, the number of products and where you plan to publish. We’ll help you choose the right mix of images and videos.",
  },
  fr: {
    brand: "Solimanx · Studio IA",
    title: "Photos produits et films publicitaires par IA",
    lead: "Du tombé d’une abaya aux reflets sur un flacon de parfum. Découvrez les photos produits, les campagnes de mode et les films de Solimanx pour les marques et boutiques.",
    browse: "Découvrir les réalisations",
    heading: "Le portfolio Solimanx",
    description: "Ouvrez une série pour voir ses photos et vidéos. Partagez son lien direct ou demandez un projet similaire.",
    workNav: "Séries du portfolio",
    crumb: "Fil d’Ariane",
    perfume: "Flacon de parfum en lumière chaude",
    abaya: "Abaya bordeaux avec détail en dentelle",
    fashion: "Tenue lavande en extérieur",
    project: "Parlons de votre projet sur WhatsApp",
    contact: "De quoi votre boutique a-t-elle besoin ?",
    prompt: "Envoyez le lien de votre boutique, le nombre de produits et vos canaux de diffusion pour choisir les photos et vidéos adaptées.",
  },
};

export const portfolioCopy = (locale: Locale) => copy[locale];

export function interestLink(locale: Locale, topic: string, url?: string) {
  const message = {
    ar: `مرحبًا سليمان إكس، أريد عرض سعر لخدمة «${topic}» لمتجري.`,
    en: `Hello Solimanx, I'd like a quote for ${topic} for my store.`,
    fr: `Bonjour Solimanx, je souhaite un devis pour « ${topic} » pour ma boutique.`,
  }[locale];

  return getWhatsAppLink(url ? `${message}\n${url}` : message);
}

export function PortfolioHero({ locale, details }: { locale: Locale; details: AiCopy }) {
  const t = copy[locale];
  const canonical = `${SITE_URL}/${locale}/ai-media`;
  return (
    <section className={styles.hero} data-own-spacing>
      <Container>
        <Breadcrumbs items={[{ label: details.crumbs[0], href: `/${locale}` }, { label: details.crumbs[1] }]} label={t.crumb} />
        <div className={styles.heroInner}>
          <div className={styles.heroText}>
            <p className={styles.brand}>{t.brand}</p>
            <h1>{t.title}</h1>
            <p className={styles.lead}>{t.lead}</p>
            <div className={styles.heroActions}>
              <a className={styles.primary} href="#work">{t.browse} <span aria-hidden>↓</span></a>
              <a className={styles.outline} href={getWhatsAppLink(details.ctaMsg)} target="_blank" rel="noopener noreferrer">{details.cta}</a>
              <ShareButton title={t.heading} url={canonical} locale={locale} />
            </div>
          </div>
          <div className={styles.heroImages}>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              className={styles.heroMain}
              src={aiImage("abaya-hero")}
              srcSet={optSrcSet(aiImage("abaya-hero"), OPT_MEDIA)}
              sizes="(max-width: 760px) 92vw, 550px"
              alt={t.abaya}
              fetchPriority="high"
              decoding="async"
            />
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={aiImage("perfume-hero")}
              srcSet={optSrcSet(aiImage("perfume-hero"), OPT_MEDIA)}
              sizes="(max-width: 760px) 46vw, 275px"
              alt={t.perfume}
              loading="lazy"
              decoding="async"
            />
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={aiImage("fashion-hero")}
              srcSet={optSrcSet(aiImage("fashion-hero"), OPT_MEDIA)}
              sizes="(max-width: 760px) 46vw, 275px"
              alt={t.fashion}
              loading="lazy"
              decoding="async"
            />
          </div>
        </div>
      </Container>
    </section>
  );
}

export function PortfolioWork({ locale }: { locale: Locale }) {
  const t = copy[locale];
  const galleries: GalleryData = Object.fromEntries(
    AI_PROJECTS.map((project) => [project.id, {
      title: project.title[locale],
      samples: project.samples.map((s) => ({ file: s.file, video: s.video, alt: s.alt[locale] })),
    }]),
  );
  return (
    <section id="work" className={styles.work} data-own-spacing aria-labelledby="portfolio-title">
      <Container>
        <header className={styles.workIntro} data-reveal>
          <h2 id="portfolio-title">{t.heading}</h2>
          <p>{t.description}</p>
        </header>
        <WorkIndex label={t.workNav} items={AI_PROJECTS.map((p) => ({ id: p.id, label: p.category[locale] }))} />
        <div className={styles.projects}>
          {AI_PROJECTS.map((project) => {
            const url = `${SITE_URL}/${locale}/ai-media#${project.id}`;
            return (
              <article id={project.id} key={project.id} className={styles.project} aria-labelledby={`${project.id}-title`}>
                <div className={styles.projectCopy} data-reveal>
                  <p className={styles.brand}>{project.category[locale]}</p>
                  <h3 id={`${project.id}-title`}>{project.title[locale]}</h3>
                  <p className={styles.projectDescription}>{project.description[locale]}</p>
                  <ul className={styles.keywords}>
                    {project.keywords.map((keyword) => (
                      <li key={keyword[locale]}>
                        <a href={interestLink(locale, keyword[locale], url)} target="_blank" rel="noopener noreferrer">
                          {keyword[locale]}
                        </a>
                      </li>
                    ))}
                  </ul>
                </div>
                <div className={styles.projectMedia} data-reveal data-reveal-delay="120">
                  <ProjectGallery
                    id={project.id}
                    samples={project.samples.map((s) => ({ file: s.file, video: s.video, alt: s.alt[locale] }))}
                    locale={locale}
                  />
                  <ShareButton title={project.title[locale]} url={url} locale={locale} />
                </div>
              </article>
            );
          })}
        </div>
        <GalleryController locale={locale} galleries={galleries} />
      </Container>
    </section>
  );
}

export function PortfolioContact({ locale, details }: { locale: Locale; details: AiCopy }) {
  const t = copy[locale];
  return (
    <div className={styles.contact}>
      <div>
        <h2>{t.contact}</h2>
        <p>{t.prompt}</p>
      </div>
      <div className={styles.contactActions}>
        <a className={styles.primary} href={getWhatsAppLink(details.ctaMsg)} target="_blank" rel="noopener noreferrer">{t.project}</a>
        <Link className={styles.outline} href={`/${locale}/store/ai-product-photography`}>{details.seeProduct}</Link>
      </div>
    </div>
  );
}
