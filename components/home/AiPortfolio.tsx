"use client";

/* The AI portfolio — the first thing after the hero. A slow-turning wheel of
   real delivered films and visuals frames the pitch; below it, a wall with a
   tab per project plays each film on hover and opens it in a lightbox.
   The data comes from the /ai-media library, flattened on the server. */

import { useCallback, useEffect, useRef, useState } from "react";
import Link from "next/link";
import type { FeedGroup, FeedItem } from "@/lib/ai-portfolio";
import { OPT_GALLERY, fallbackToOriginal, optSrc, optSrcSet } from "@/lib/responsive";
import { getWhatsAppLink } from "@/lib/utils";
import styles from "./AiPortfolio.module.css";

type Lang = "ar" | "en";

const copy = {
  ar: {
    kicker: "بورتفوليو AI",
    title: ["فيديوهات وصور إعلانية", "بالذكاء الاصطناعي"],
    lead: "أفلام أزياء، إعلانات عطور، تصوير عبايات وريلز إطلاق لعلامات سعودية وخليجية — بدون جلسة تصوير، وجاهزة لسناب وتيك توك وميتا.",
    primary: "اطلب فيديو أو صور لمنتجك",
    secondary: "شاهد الأعمال",
    msg: "مرحبًا، شاهدت بورتفوليو AI وأريد فيديوهات وصورًا لمنتجي.",
    works: "فيديو وصورة",
    delivery: "تسليم",
    from: "ر.س تبدأ من",
    wallKicker: "معرض الأعمال",
    wallTitle: "كل عمل هنا سُلّم لعميل حقيقي.",
    wallLead: "مرّر على أي بطاقة ليبدأ الفيديو، واضغط لتراه بحجمه الكامل. اختر المجال لترى المشروع كاملًا.",
    all: "الكل",
    more: "عرض المزيد",
    project: "المشروع كاملًا",
    same: "أريد نفس الأسلوب",
    sameMsg: "مرحبًا، أريد عملًا بنفس أسلوب: ",
    product: "باقات التصوير والأسعار",
    media: "صفحة أعمال AI كاملة",
    close: "إغلاق",
    prev: "السابق",
    next: "التالي",
  },
  en: {
    kicker: "AI portfolio",
    title: ["Ad films and visuals,", "made with AI"],
    lead: "Fashion films, perfume ads, abaya shoots and launch reels for Saudi and Gulf brands — no photo shoot, ready for Snap, TikTok and Meta.",
    primary: "Get films or visuals for your product",
    secondary: "See the work",
    msg: "Hello, I saw your AI portfolio and would like films and visuals for my product.",
    works: "Films and images",
    delivery: "Delivery",
    from: "SAR, from",
    wallKicker: "The wall",
    wallTitle: "Every piece here went to a real client.",
    wallLead: "Hover a card to play it, tap to see it full size. Pick a field to see the whole project.",
    all: "All",
    more: "Show more",
    project: "Whole project",
    same: "I want this style",
    sameMsg: "Hello, I would like something in the style of: ",
    product: "Packages and prices",
    media: "Full AI work page",
    close: "Close",
    prev: "Previous",
    next: "Next",
  },
} as const;


/* A poster that turns into its film while hovered (fine pointers only). */
function Media({ item, sizes, eager }: { item: FeedItem; sizes: string; eager?: boolean }) {
  const [live, setLive] = useState(false);
  const canHover = useRef(false);
  useEffect(() => {
    canHover.current = window.matchMedia("(hover: hover) and (pointer: fine)").matches;
  }, []);
  return (
    <span
      className={styles.media}
      onMouseEnter={() => item.video && canHover.current && setLive(true)}
      onMouseLeave={() => setLive(false)}
    >
      <img
        src={optSrc(item.poster, 400)}
        srcSet={optSrcSet(item.poster, OPT_GALLERY)}
        sizes={sizes}
        alt={item.alt}
        width={item.w}
        height={item.h}
        loading={eager ? "eager" : "lazy"}
        decoding="async"
        onError={fallbackToOriginal(item.poster)}
      />
      {live && item.video && <video src={item.video} poster={item.poster} autoPlay muted loop playsInline preload="auto" aria-hidden />}
      {item.video && (
        <i className={styles.play} aria-hidden>
          <svg viewBox="0 0 16 16" width="12" height="12"><path d="M5 3.5v9l7.5-4.5z" fill="currentColor" /></svg>
        </i>
      )}
    </span>
  );
}

export default function AiPortfolio({
  lang: rawLang,
  groups,
  wheel,
  all,
}: {
  lang: string;
  groups: FeedGroup[];
  wheel: FeedItem[];
  all: FeedItem[];
}) {
  const lang: Lang = rawLang === "ar" ? "ar" : "en";
  const t = copy[lang];
  const arrow = lang === "ar" ? "←" : "→";
  const [box, setBox] = useState<{ list: FeedItem[]; i: number } | null>(null);
  const closeRef = useRef<HTMLButtonElement>(null);


  const step = useCallback((d: number) => setBox((b) => (b ? { ...b, i: (b.i + d + b.list.length) % b.list.length } : b)), []);

  useEffect(() => {
    if (!box) return;
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    closeRef.current?.focus();
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setBox(null);
      if (e.key === "ArrowRight") step(lang === "ar" ? -1 : 1);
      if (e.key === "ArrowLeft") step(lang === "ar" ? 1 : -1);
    };
    window.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = prev;
      window.removeEventListener("keydown", onKey);
    };
  }, [box, step, lang]);

  const piece = box ? box.list[box.i] : null;

  return (
    <>
      <section id="ai-portfolio" className={styles.stageWrap} aria-labelledby="ai-title" data-own-spacing>
        <div className={styles.stage}>
          <div className={styles.ring} aria-hidden />
          <div className={styles.wheel} style={{ "--n": wheel.length } as React.CSSProperties}>
            {wheel.map((p, i) => (
              <button
                key={p.key}
                type="button"
                className={styles.card}
                style={{ "--i": i } as React.CSSProperties}
                onClick={() => setBox({ list: wheel, i })}
                aria-label={p.alt}
              >
                <Media item={p} sizes="(max-width: 760px) 100px, 180px" />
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
              <a href={`/${lang}/ai-media`} className="btn-secondary">
                {t.secondary} <span aria-hidden>{arrow}</span>
              </a>
            </div>
            <dl className={styles.stats}>
              <div>
                <dt>+{Math.floor(all.length / 10) * 10}</dt>
                <dd>{t.works}</dd>
              </div>
              <div>
                <dt>{lang === "ar" ? "48 س" : "48 h"}</dt>
                <dd>{t.delivery}</dd>
              </div>
              <div>
                <dt>249</dt>
                <dd>{t.from}</dd>
              </div>
            </dl>
          </div>
        </div>
      </section>

      {/* Compact strip: one card per project, each opening its section on /ai-media */}
      <section id="ai-wall" className={styles.strip} aria-label={t.wallKicker} data-own-spacing>
        <div className={styles.shell}>
          <div className={styles.stripHead}>
            <p>
              <b>{t.wallKicker}</b> · {groups.filter((g) => g.href).length} {lang === "ar" ? "مجالًا" : "fields"}
            </p>
            <Link href={`/${lang}/ai-media`} className={styles.stripAll}>
              {t.media} <span aria-hidden>{arrow}</span>
            </Link>
          </div>
          <div className={styles.stripRow}>
            {groups
              .filter((g) => g.href)
              .map((g) => (
                <Link key={g.id} href={`/${lang}${g.href}`} className={styles.chip}>
                  <span className={styles.chipThumb}>
                    <img
                      src={optSrc(g.items[0].poster, 160)}
                      srcSet={optSrcSet(g.items[0].poster, OPT_GALLERY)}
                      alt=""
                      width={g.items[0].w}
                      height={g.items[0].h}
                      sizes="56px"
                      loading="lazy"
                      decoding="async"
                      onError={fallbackToOriginal(g.items[0].poster)}
                    />
                  </span>
                  <span>
                    <b>{g.label}</b>
                    <small>{g.items.length} {lang === "ar" ? "عمل" : "pieces"}</small>
                  </span>
                </Link>
              ))}
          </div>
        </div>
      </section>

      {piece && box && (
        <div className={styles.lightbox} role="dialog" aria-modal="true" aria-label={piece.alt} onClick={() => setBox(null)}>
          <figure className={styles.lbFigure} onClick={(e) => e.stopPropagation()}>
            {piece.video ? (
              <video key={piece.key} src={piece.video} poster={piece.poster} controls autoPlay playsInline loop width={piece.w} height={piece.h} />
            ) : (
              /* eslint-disable-next-line @next/next/no-img-element -- full-size view */
              <img src={piece.poster} alt={piece.alt} width={piece.w} height={piece.h} />
            )}
            <figcaption>
              <div>
                <b>{piece.project}</b>
                <span>{piece.alt}</span>
              </div>
              <a href={getWhatsAppLink(`${t.sameMsg}${piece.alt}`)} target="_blank" rel="noreferrer" className="btn-gold">
                {t.same}
              </a>
            </figcaption>
          </figure>
          <button ref={closeRef} type="button" className={styles.lbClose} onClick={() => setBox(null)} aria-label={t.close}>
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
