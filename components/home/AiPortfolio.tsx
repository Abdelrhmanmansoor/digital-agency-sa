"use client";

/* The AI portfolio — the first thing after the hero. A slow-turning wheel of
   real delivered creatives frames the pitch; below it, a filterable wall of
   the same pieces opens into a lightbox. Everything links to the AI product
   photography product or a WhatsApp chat that already names the request. */

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { AI_CATS, AI_PIECES, type AiCat } from "@/lib/ai-portfolio";
import { getWhatsAppLink } from "@/lib/utils";
import styles from "./AiPortfolio.module.css";

type Lang = "ar" | "en" | "fr";

const copy = {
  ar: {
    kicker: "بورتفوليو AI",
    title: ["إعلانات وصور منتجات", "بالذكاء الاصطناعي"],
    lead: "صور استوديو وإعلانات سوشيال لعلامات سعودية وخليجية — بدون جلسة تصوير، خلال 48 ساعة، وجاهزة لسناب وتيك توك وميتا.",
    primary: "اطلب صور لمنتجك",
    secondary: "شاهد الأعمال",
    msg: "مرحبًا، شاهدت بورتفوليو AI وأريد صورًا وإعلانات لمنتجي.",
    stats: [["48 س", "تسليم"], ["10", "صور لكل باقة"], ["249 ر.س", "تبدأ الباقة من"]],
    wallKicker: "معرض الأعمال",
    wallTitle: "كل صورة هنا سُلّمت لعميل حقيقي.",
    wallLead: "اضغط على أي عمل لتراه بحجمه الكامل. تريد نفس الأسلوب لمنتجك؟ أرسل لنا صورة من جوالك.",
    same: "أريد نفس الأسلوب",
    sameMsg: "مرحبًا، أريد تصميمًا بنفس أسلوب هذا العمل: ",
    product: "تفاصيل الباقة والسعر",
    media: "فيديوهات وصور AI كاملة",
    close: "إغلاق",
    prev: "السابق",
    next: "التالي",
  },
  en: {
    kicker: "AI portfolio",
    title: ["Product visuals and ads,", "made with AI"],
    lead: "Studio shots and social ads for Saudi and Gulf brands — no photo shoot, delivered in 48 hours, ready for Snap, TikTok and Meta.",
    primary: "Get visuals for your product",
    secondary: "See the work",
    msg: "Hello, I saw your AI portfolio and would like visuals and ads for my product.",
    stats: [["48 h", "Delivery"], ["10", "Images per pack"], ["249 SAR", "Packs from"]],
    wallKicker: "The wall",
    wallTitle: "Every image here went to a real client.",
    wallLead: "Tap any piece to see it full size. Want the same style for your product? Send us a phone photo.",
    same: "I want this style",
    sameMsg: "Hello, I would like a design in the style of this piece: ",
    product: "Package details and price",
    media: "Full AI videos and images",
    close: "Close",
    prev: "Previous",
    next: "Next",
  },
} as const;

/* Pieces are repeated round the wheel so it reads as full at any size. */
const WHEEL = [...AI_PIECES, ...AI_PIECES.slice(0, 5)];

export default function AiPortfolio({ lang: rawLang }: { lang: Lang }) {
  const lang = rawLang === "ar" ? "ar" : "en";
  const t = copy[lang];
  const arrow = lang === "ar" ? "←" : "→";
  const [cat, setCat] = useState<AiCat | "all">("all");
  const [open, setOpen] = useState<number | null>(null);
  const closeRef = useRef<HTMLButtonElement>(null);

  const shown = useMemo(() => (cat === "all" ? AI_PIECES : AI_PIECES.filter((p) => p.cat === cat)), [cat]);

  const openPiece = useCallback((src: string) => {
    setOpen(AI_PIECES.findIndex((p) => p.src === src));
  }, []);

  const step = useCallback(
    (d: number) => setOpen((i) => (i === null ? i : (i + d + AI_PIECES.length) % AI_PIECES.length)),
    []
  );

  useEffect(() => {
    if (open === null) return;
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    closeRef.current?.focus();
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(null);
      if (e.key === "ArrowRight") step(lang === "ar" ? -1 : 1);
      if (e.key === "ArrowLeft") step(lang === "ar" ? 1 : -1);
    };
    window.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = prev;
      window.removeEventListener("keydown", onKey);
    };
  }, [open, step, lang]);

  const piece = open === null ? null : AI_PIECES[open];

  return (
    <>
      <section id="ai-portfolio" className={styles.stageWrap} aria-labelledby="ai-title" data-own-spacing>
        <div className={styles.stage}>
          <div className={styles.ring} aria-hidden />
          <div className={styles.wheel} style={{ "--n": WHEEL.length } as React.CSSProperties}>
            {WHEEL.map((p, i) => (
              <button
                key={`${p.src}-${i}`}
                type="button"
                className={styles.card}
                style={{ "--i": i } as React.CSSProperties}
                onClick={() => openPiece(p.src)}
                tabIndex={i < AI_PIECES.length ? 0 : -1}
                aria-label={p.title[lang]}
              >
                {/* eslint-disable-next-line @next/next/no-img-element -- small, pre-sized webp */}
                <img src={p.src} alt="" width={p.w} height={p.h} loading={i < 8 ? "eager" : "lazy"} decoding="async" />
              </button>
            ))}
          </div>

          <div className={styles.copy}>
            <p className={styles.kicker}>
              <span className={styles.spark} aria-hidden>✦</span>
              {t.kicker}
            </p>
            <h2 id="ai-title" className={styles.title}>
              {t.title[0]}
              <br />
              <em>{t.title[1]}</em>
            </h2>
            <p className={styles.lead}>{t.lead}</p>
            <div className={styles.actions}>
              <a href={getWhatsAppLink(t.msg)} target="_blank" rel="noreferrer" className="btn-primary">
                {t.primary}
              </a>
              <a href="#ai-wall" className="btn-secondary">
                {t.secondary} <span aria-hidden>↓</span>
              </a>
            </div>
            <dl className={styles.stats}>
              {t.stats.map(([v, l]) => (
                <div key={l}>
                  <dt>{v}</dt>
                  <dd>{l}</dd>
                </div>
              ))}
            </dl>
          </div>
        </div>
      </section>

      <section id="ai-wall" className={styles.wallWrap} aria-labelledby="ai-wall-title" data-own-spacing>
        <div className={styles.shell}>
          <div className={styles.wallHead}>
            <div>
              <p className={styles.kicker}>{t.wallKicker}</p>
              <h2 id="ai-wall-title">{t.wallTitle}</h2>
            </div>
            <p>{t.wallLead}</p>
          </div>

          <div className={styles.filters} role="tablist" aria-label={t.wallKicker}>
            {AI_CATS.map((c) => {
              const count = c.key === "all" ? AI_PIECES.length : AI_PIECES.filter((p) => p.cat === c.key).length;
              return (
                <button
                  key={c.key}
                  type="button"
                  role="tab"
                  aria-selected={cat === c.key}
                  className={styles.filter}
                  onClick={() => setCat(c.key)}
                >
                  {c[lang]} <small>{count}</small>
                </button>
              );
            })}
          </div>

          <div className={styles.wall} key={cat}>
            {shown.map((p, i) => (
              <button
                key={p.src}
                type="button"
                className={styles.tile}
                style={{ "--d": `${Math.min(i, 10) * 40}ms` } as React.CSSProperties}
                onClick={() => openPiece(p.src)}
              >
                {/* eslint-disable-next-line @next/next/no-img-element -- small, pre-sized webp */}
                <img src={p.src} alt={p.title[lang]} width={p.w} height={p.h} loading="lazy" decoding="async" />
                <span className={styles.tileMeta}>
                  <b>{p.brand || AI_CATS.find((c) => c.key === p.cat)![lang]}</b>
                  <span>{p.title[lang]}</span>
                </span>
              </button>
            ))}
          </div>

          <div className={styles.wallCta}>
            <Link href={`/${lang}/store/ai-product-photography`} className="btn-gold">
              {t.product} <span aria-hidden>{arrow}</span>
            </Link>
            <Link href={`/${lang}/ai-media`} className={styles.ghost}>
              {t.media} <span aria-hidden>{arrow}</span>
            </Link>
          </div>
        </div>
      </section>

      {piece && (
        <div className={styles.lightbox} role="dialog" aria-modal="true" aria-label={piece.title[lang]} onClick={() => setOpen(null)}>
          <figure className={styles.lbFigure} onClick={(e) => e.stopPropagation()}>
            {/* eslint-disable-next-line @next/next/no-img-element -- full-size view of a small webp */}
            <img src={piece.src} alt={piece.title[lang]} width={piece.w} height={piece.h} />
            <figcaption>
              <div>
                <b>{piece.brand || AI_CATS.find((c) => c.key === piece.cat)![lang]}</b>
                <span>{piece.title[lang]}</span>
              </div>
              <a href={getWhatsAppLink(`${t.sameMsg}${piece.title[lang]}`)} target="_blank" rel="noreferrer" className="btn-gold">
                {t.same}
              </a>
            </figcaption>
          </figure>
          <button ref={closeRef} type="button" className={styles.lbClose} onClick={() => setOpen(null)} aria-label={t.close}>
            ✕
          </button>
          <button type="button" className={`${styles.lbNav} ${styles.lbPrev}`} onClick={(e) => { e.stopPropagation(); step(-1); }} aria-label={t.prev}>
            {lang === "ar" ? "›" : "‹"}
          </button>
          <button type="button" className={`${styles.lbNav} ${styles.lbNext}`} onClick={(e) => { e.stopPropagation(); step(1); }} aria-label={t.next}>
            {lang === "ar" ? "‹" : "›"}
          </button>
        </div>
      )}
    </>
  );
}
