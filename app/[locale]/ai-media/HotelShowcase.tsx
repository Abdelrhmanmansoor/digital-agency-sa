/* Featured hospitality work: one fanned stack of posters per hotel campaign.
   Hovering a card spreads its posters; the card opens the full collection
   in the gallery below. */

import { OPT_MEDIA, optSrcSet } from "@/lib/responsive";
import { AI_PROJECTS, aiImage } from "@/lib/ai-media-samples";
import { AI_DIMS } from "@/lib/ai-media-dims";
import type { Locale } from "@/lib/site";
import styles from "./HotelShowcase.module.css";

const copy = {
  ar: { kicker: "مميز · قطاع الضيافة", title: "حملات فنادق بمستوى الخمس نجوم", lead: "أربع حملات سوشيال كاملة لفنادق فاخرة في الرياض ومكة — كل تصميم بهوية الفندق وعناوين عربية وإنجليزية.", open: "افتح الحملة", pieces: "تصميم" },
  en: { kicker: "Featured · Hospitality", title: "Five-star hotel campaigns", lead: "Four complete social campaigns for luxury hotels in Riyadh and Makkah — every piece in the hotel’s identity, with Arabic and English headlines.", open: "Open the campaign", pieces: "pieces" },
  fr: { kicker: "À la une · Hôtellerie", title: "Campagnes pour hôtels cinq étoiles", lead: "Quatre campagnes sociales complètes pour des hôtels de luxe à Riyad et à La Mecque, dans l’identité de chaque hôtel.", open: "Voir la campagne", pieces: "visuels" },
};

const ORDER = ["hotel-stregis", "hotel-sofitel", "hotel-narcissus", "hotel-swissotel"];
const CITY: Record<string, Record<Locale, string>> = {
  "hotel-stregis": { ar: "الرياض", en: "Riyadh", fr: "Riyad" },
  "hotel-sofitel": { ar: "الرياض", en: "Riyadh", fr: "Riyad" },
  "hotel-narcissus": { ar: "الرياض", en: "Riyadh", fr: "Riyad" },
  "hotel-swissotel": { ar: "مكة المكرمة", en: "Makkah", fr: "La Mecque" },
};

export default function HotelShowcase({ locale }: { locale: Locale }) {
  const t = copy[locale];
  const hotels = ORDER.map((id) => AI_PROJECTS.find((p) => p.id === id)!).filter(Boolean);

  return (
    <section className={styles.root} data-own-spacing aria-labelledby="hotels-title">
      <div className={styles.head} data-reveal>
        <p className={styles.kicker}>
          <span aria-hidden>✦</span>
          {t.kicker}
        </p>
        <h2 id="hotels-title">{t.title}</h2>
        <p>{t.lead}</p>
      </div>

      <div className={styles.grid}>
        {hotels.map((h, i) => {
          /* Three tall posters for the fan. */
          const tall = h.samples.filter((s) => (AI_DIMS[s.file]?.[1] ?? 0) > (AI_DIMS[s.file]?.[0] ?? 1));
          const fan = [tall[1], tall[0], tall[2]].filter(Boolean);
          return (
            <a key={h.id} href={`#${h.id}`} className={styles.card} data-reveal data-reveal-delay={String(i * 90)}>
              <span className={styles.stage} aria-hidden>
                {fan.map((s, k) => (
                  <span key={s.file} className={styles.poster} data-pos={k}>
                    <img
                      src={aiImage(s.file)}
                      srcSet={optSrcSet(aiImage(s.file), OPT_MEDIA)}
                      sizes="(max-width: 760px) 46vw, 220px"
                      alt=""
                      width={AI_DIMS[s.file][0]}
                      height={AI_DIMS[s.file][1]}
                      loading="lazy"
                      decoding="async"
                    />
                  </span>
                ))}
              </span>
              <span className={styles.meta}>
                <span>
                  <b>{h.category[locale]}</b>
                  <small>
                    {CITY[h.id][locale]} · {h.samples.length} {t.pieces}
                  </small>
                </span>
                <i>
                  {t.open} <span aria-hidden>{locale === "ar" ? "←" : "→"}</span>
                </i>
              </span>
            </a>
          );
        })}
      </div>
    </section>
  );
}
