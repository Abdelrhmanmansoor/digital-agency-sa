import Link from "next/link";
import { ACTIVE_COUPONS, DETAILED_COUPONS, FEATURED_COUPONS, MORE_COUPONS, SECTORS, afterCoupon } from "@/lib/theme-coupons";
import { getWhatsAppLink } from "@/lib/utils";
import CouponGrid from "./CouponGrid";
import Featured from "./Featured";
import AllCoupons from "./AllCoupons";
import { COPY, type Lang } from "./copy";
import styles from "./ThemeCoupons.module.css";

/* Landing page for merchants who searched "كود خصم ثيمات سلة". It answers
   three things in order: is there a working code for the theme I want, how
   do I use it, and which theme fits my store. The same banner and rhythm as
   the market pages, so it reads as part of the site. */

const fmt = (n: number, lang: Lang) => n.toLocaleString(lang === "ar" ? "ar-SA" : "en-US", { maximumFractionDigits: 2 });

export default function ThemeCoupons({ lang, locale }: { lang: Lang; locale: string }) {
  const t = COPY[lang];
  const arrow = lang === "ar" ? "←" : "→";

  return (
    <div className={styles.page}>
      {/* ═══ HERO ═══ */}
      <section className={styles.hero} data-own-spacing>
        <picture className={styles.banner}>
          <source media="(max-width: 760px)" srcSet="/hero/hero-mobile.webp" width={1086} height={1448} />
          <img src="/hero/hero-desktop.webp" width={1672} height={941} alt="" fetchPriority="high" decoding="async" />
        </picture>
        <div className={`${styles.shell} ${styles.heroInner}`}>
          <div className={styles.heroCopy}>
            <nav className={styles.crumbs} aria-label="Breadcrumb">
              <Link href={`/${locale}`}>{t.crumbsHome}</Link>
              <span aria-hidden>/</span>
              <span aria-current="page">{t.crumbsHere}</span>
            </nav>
            <p className={styles.eyebrow}>
              <span aria-hidden />
              {t.eyebrow}
            </p>
            <h1>{t.h1}</h1>
            <p className={styles.hook}>{t.hook}</p>
            <p className={styles.lead}>{t.lead}</p>
            <div className={styles.actions}>
              <a href="#themes" className="btn-primary">
                <span className={styles.dot} aria-hidden />
                {t.ctaThemes}
              </a>
              <a href={getWhatsAppLink(t.helpHello)} target="_blank" rel="noreferrer" className="btn-secondary">
                {t.ctaHelp}
              </a>
            </div>

            {/* The offer, above the fold: good news first, one line, one button. */}
            <aside className={styles.offer} aria-label={t.offer.kicker}>
              <p className={styles.offerKicker}>
                <span aria-hidden>✦</span>
                {t.offer.kicker}
              </p>
              <p className={styles.offerTitle}>{t.offer.title}</p>
              <p className={styles.offerBody}>{t.offer.body}</p>
              <a href={getWhatsAppLink(t.offer.hello)} target="_blank" rel="noreferrer" className="btn-gold">
                {t.offer.cta}
              </a>
            </aside>
          </div>
        </div>
      </section>

      {/* ═══ FACTS ═══ */}
      <section className={styles.factsWrap} data-own-spacing>
        <div className={styles.shell}>
          <dl className={styles.facts}>
            {t.facts.map(([k, v]) => (
              <div key={k}>
                <dt>{k}</dt>
                <dd>{v}</dd>
              </div>
            ))}
          </dl>
          <p className={styles.tags}>
            {FEATURED_COUPONS.map((x) => (
              <a key={x.slug} href={`#theme-${x.slug}`}>
                {lang === "ar" ? `ثيم ${x.name}` : x.latin}
              </a>
            ))}
          </p>
        </div>
      </section>

      {/* ═══ FEATURED ═══ */}
      <section id="themes" className={`${styles.section} ${styles.stage}`} data-own-spacing>
        <div className={styles.shell}>
          <div className={styles.headCenter} data-reveal>
            <p className={styles.pill}>
              <span aria-hidden>✦</span>
              {t.featuredKicker}
            </p>
            <h2>{t.featuredTitle}</h2>
            <p>{t.featuredLead}</p>
          </div>
          <Featured lang={lang} />
        </div>
      </section>

      {/* ═══ DETAILED THEMES ═══ */}
      <section className={styles.section} data-own-spacing>
        <div className={styles.shell}>
          <div className={styles.headSplit}>
            <div>
              <p className={styles.kicker}>{t.gridKicker}</p>
              <h2>{t.gridTitle}</h2>
            </div>
            <p>{t.gridLead}</p>
          </div>
          <CouponGrid lang={lang} />
        </div>
      </section>

      {/* ═══ ALL COUPONS ═══ */}
      <section id="all-coupons" className={`${styles.section} ${styles.soft}`} data-own-spacing>
        <div className={styles.shell}>
          <div className={styles.headCenter}>
            <p className={styles.pill}>
              <span aria-hidden>✦</span>
              {t.allKicker}
            </p>
            <h2>{t.allTitle(MORE_COUPONS.length)}</h2>
            <p>{t.allLead}</p>
          </div>
          <AllCoupons lang={lang} />
        </div>
      </section>

      {/* ═══ STEPS ═══ */}
      <section className={`${styles.section} ${styles.soft}`} data-own-spacing>
        <div className={styles.shell}>
          <div className={styles.head}>
            <p className={styles.kicker}>{t.stepsKicker}</p>
            <h2>{t.stepsTitle}</h2>
          </div>
          <ol className={styles.steps}>
            {t.steps.map(([n, title, body]) => (
              <li key={n}>
                <span>{n}</span>
                <h3>{title}</h3>
                <p>{body}</p>
              </li>
            ))}
          </ol>
        </div>
      </section>

      {/* ═══ FREE VS PAID ═══ */}
      <section id="free-vs-paid" className={`${styles.section} ${styles.soft}`} data-own-spacing>
        <div className={styles.shell}>
          <div className={styles.headSplit}>
            <div>
              <p className={styles.kicker}>{t.freeKicker}</p>
              <h2>{t.freeTitle}</h2>
            </div>
            <p>{t.freeLead}</p>
          </div>
          <div className={styles.split}>
            {t.freeCards.map(([title, body]) => (
              <article key={title}>
                <h3>{title}</h3>
                <p>{body}</p>
              </article>
            ))}
          </div>
          <div className={styles.checks}>
            <h3>{t.checksTitle}</h3>
            <ul>
              {t.checks.map((c) => (
                <li key={c}>{c}</li>
              ))}
            </ul>
          </div>
        </div>
      </section>

      {/* ═══ PRICES ═══ */}
      <section id="prices" className={styles.section} data-own-spacing>
        <div className={styles.shell}>
          <div className={styles.headSplit}>
            <div>
              <p className={styles.kicker}>{t.pricesKicker}</p>
              <h2>{t.pricesTitle}</h2>
            </div>
            <p>{t.pricesLead}</p>
          </div>
          <dl className={styles.stats}>
            {t.priceStats.map(([k, v]) => (
              <div key={k}>
                <dt>{k}</dt>
                <dd>{v}</dd>
              </div>
            ))}
          </dl>
          <div className={styles.notes}>
            {t.priceNotes.map(([title, body]) => (
              <article key={title}>
                <h3>{title}</h3>
                <p>{body}</p>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* ═══ SECTORS ═══ */}
      <section id="by-store-type" className={`${styles.section} ${styles.soft}`} data-own-spacing>
        <div className={styles.shell}>
          <div className={styles.headSplit}>
            <div>
              <p className={styles.kicker}>{t.guideKicker}</p>
              <h2>{t.guideTitle}</h2>
            </div>
            <p>{t.guideLead}</p>
          </div>
          <div className={styles.guide}>
            {t.sectors.map((g) => (
              <article key={g.title}>
                <h3>{g.title}</h3>
                <p>{g.body}</p>
                {g.sector && (
                  <div className={styles.guideLinks}>
                    {ACTIVE_COUPONS.filter((x) => x.sector === g.sector)
                      .sort((a, b) => b.reviews - a.reviews)
                      .map((x) => (
                        <a key={x.slug} href={`#theme-${x.slug}`}>
                          {lang === "ar" ? `كود خصم ثيم ${x.name}` : `${x.latin} coupon`}
                        </a>
                      ))}
                  </div>
                )}
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* ═══ COMPARISON ═══ */}
      <section id="compare" className={styles.section} data-own-spacing>
        <div className={styles.shell}>
          <div className={styles.headSplit}>
            <div>
              <p className={styles.kicker}>{t.compareKicker}</p>
              <h2>{t.compareTitle}</h2>
            </div>
            <p>{t.compareLead}</p>
          </div>
          <div className={styles.compareWrap}>
            <table className={styles.compare}>
              <thead>
                <tr>
                  {t.compareCols.map((c) => (
                    <th key={c} scope="col">
                      {c}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {[...DETAILED_COUPONS, ...FEATURED_COUPONS].map((th) => (
                  <tr key={th.slug}>
                    <th scope="row">
                      <a href={`#theme-${th.slug}`}>{lang === "ar" ? `ثيم ${th.name}` : th.latin}</a>
                    </th>
                    <td>{SECTORS[th.sector][lang]}</td>
                    <td>{th.reviews > 0 ? `★ ${fmt(th.rating, lang)} (${fmt(th.reviews, lang)})` : t.newTheme}</td>
                    <td>
                      <s>{fmt(th.price, lang)}</s> {fmt(afterCoupon(th.price), lang)} {t.sar}
                    </td>
                    <td>{th.code ? <code>{th.code}</code> : t.linkOnlyShort}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <p className={styles.compareNote}>{t.compareNote}</p>
        </div>
      </section>

      {/* ═══ CUSTOM ═══ */}
      <section className={styles.section} data-own-spacing>
        <div className={styles.shell}>
          <div className={styles.custom}>
            <div>
              <p className={styles.kickerLight}>{t.customKicker}</p>
              <h2>{t.customTitle}</h2>
              <p>{t.customBody}</p>
            </div>
            <ul>
              {t.customLinks.map(([href, label]) => (
                <li key={href}>
                  <Link href={`/${locale}${href}`}>
                    {label} <span aria-hidden>{arrow}</span>
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </section>

      {/* ═══ FAQ ═══ */}
      <section className={`${styles.section} ${styles.soft}`} data-own-spacing>
        <div className={`${styles.shell} ${styles.faqGrid}`}>
          <div>
            <p className={styles.kicker}>{t.faqKicker}</p>
            <h2>{t.faqTitle}</h2>
          </div>
          <div className={styles.faq}>
            {t.faq.map(([q, a]) => (
              <details key={q}>
                <summary>{q}</summary>
                <p>{a}</p>
              </details>
            ))}
          </div>
        </div>
      </section>

      {/* ═══ FINAL ═══ */}
      <section className={styles.section} data-own-spacing>
        <div className={styles.shell}>
          <div className={styles.final}>
            <div>
              <h2>{t.finalTitle}</h2>
              <p>{t.finalBody}</p>
            </div>
            <a href={getWhatsAppLink(t.finalHello)} target="_blank" rel="noreferrer" className="btn-gold">
              {t.finalCta}
            </a>
          </div>
          <p className={styles.disclaimer}>{t.disclaimer}</p>
        </div>
      </section>
    </div>
  );
}
