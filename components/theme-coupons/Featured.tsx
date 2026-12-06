import Image from "next/image";
import { FEATURED_COUPONS, SECTORS, afterCoupon } from "@/lib/theme-coupons";
import { CopyCode } from "./CouponGrid";
import { COPY, type Lang } from "./copy";
import styles from "./Showcase.module.css";

/* The four themes the agency recommends first, as large glass cards: the
   storefront fills the card, name, rating and price sit on a frosted panel
   over it, and the coupon and buy button sit below. */

const fmt = (n: number, lang: Lang) => n.toLocaleString(lang === "ar" ? "ar-SA" : "en-US", { maximumFractionDigits: 2 });

export default function Featured({ lang }: { lang: Lang }) {
  const t = COPY[lang];
  return (
    <div className={styles.featured}>
      {FEATURED_COUPONS.map((th, i) => {
        const name = lang === "ar" ? th.name : th.latin;
        return (
          <article key={th.slug} id={`theme-${th.slug}`} className={styles.fCard} data-reveal data-reveal-delay={String(i * 80)}>
            <figure className={styles.fShot}>
              <Image src={`/themes/coupons/${th.slug}.webp`} alt={t.altFor(name, th.sector)} width={th.width} height={th.height} sizes="(max-width: 760px) 92vw, 560px" priority={i < 2} />
              <span className={styles.fRank}>{t.pick} · {String(i + 1).padStart(2, "0")}</span>
              <span className={styles.fOff}>{t.off}</span>
              <div className={styles.fGlass}>
                <div className={styles.fRow}>
                  <h3>
                    {t.themePrefix} {name}
                  </h3>
                  {th.reviews > 0 && (
                    <span className={styles.fRate}>
                      <b aria-hidden>★</b> {fmt(th.rating, lang)} <small>({fmt(th.reviews, lang)})</small>
                    </span>
                  )}
                </div>
                <div className={styles.fRow}>
                  <span className={styles.fSector}>{SECTORS[th.sector][lang]}</span>
                  <span className={styles.fPrice}>
                    <s>{fmt(th.price, lang)}</s>
                    <strong>{fmt(afterCoupon(th.price), lang)}</strong>
                    <small>{t.sar}</small>
                  </span>
                </div>
              </div>
            </figure>
            <div className={styles.fActions}>
              {th.code ? <CopyCode code={th.code} lang={lang} /> : <p className={styles.linkOnly}>{t.linkOnly}</p>}
              <a href={th.link} target="_blank" rel="sponsored noopener" className={styles.fBuy}>
                {t.buy}
              </a>
              <a href={th.demo} target="_blank" rel="nofollow noopener" className={styles.fDemo}>
                {t.demo}
              </a>
            </div>
          </article>
        );
      })}
    </div>
  );
}
