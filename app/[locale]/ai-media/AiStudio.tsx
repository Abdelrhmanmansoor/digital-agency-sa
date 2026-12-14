/* The opening of the AI portfolio: a light 3D stage.
   1. A slowly turning cylinder of real delivered pieces, with glossy glass
      and gold forms floating around it.
   2. A tilted wall naming the AI tools the studio works with.
   3. A tilted mosaic of the whole library drifting behind a glass panel.
   Pure CSS 3D — no WebGL, nothing to load before the page is usable. */

import { OPT_MEDIA, optSrcSet } from "@/lib/responsive";
import { homeFeed } from "@/lib/ai-portfolio";
import { getWhatsAppLink } from "@/lib/utils";
import type { Locale } from "@/lib/site";
import styles from "./AiStudio.module.css";

const copy = {
  ar: {
    kicker: "استوديو سليمان للذكاء الاصطناعي",
    title: ["إعلانات تُصنع", "بخيال لا حدود له"],
    lead: "أفلام أزياء، إعلانات عطور، تصوير منتجات وحملات إطلاق — نصنعها بأقوى أدوات الذكاء الاصطناعي في العالم، جاهزة لسناب وتيك توك وميتا.",
    browse: "تصفّح المعرض",
    cta: "اطلب عملك على واتساب",
    msg: "مرحبًا، شاهدت معرض أعمال الذكاء الاصطناعي وأريد عملًا مشابهًا لمنتجي.",
    toolsKicker: "أدواتنا",
    toolsTitle: "نعمل بأقوى أدوات الذكاء الاصطناعي في العالم",
    toolsLead: "نختار لكل لقطة الأداة الأنسب: هذه للحركة، وتلك للتفاصيل، وأخرى للصوت — ثم ندمجها في عمل واحد متقن.",
    wallKicker: "المكتبة",
    wallTitle: "كل لقطة هنا سُلّمت لعلامة حقيقية",
    works: "عمل منجز",
    films: "فيلم إعلاني",
    fields: "مجالًا",
    hours: "ساعة للتسليم",
  },
  en: {
    kicker: "Solimanx AI Studio",
    title: ["Ads made with", "limitless imagination"],
    lead: "Fashion films, perfume ads, product shoots and launch campaigns — made with the world's strongest AI tools, ready for Snap, TikTok and Meta.",
    browse: "Explore the gallery",
    cta: "Order on WhatsApp",
    msg: "Hello, I saw your AI portfolio and want something similar for my product.",
    toolsKicker: "Our tools",
    toolsTitle: "Built with the world's strongest AI tools",
    toolsLead: "Each shot gets the right tool — one for motion, one for detail, one for sound — then everything is finished into a single piece.",
    wallKicker: "The library",
    wallTitle: "Every frame here went to a real brand",
    works: "pieces delivered",
    films: "ad films",
    fields: "fields",
    hours: "hours to delivery",
  },
} as const;

/* Tools with a supplied logo show it (from /public/ai-tools); "full" logos are
   already a rounded app tile and fill the slot. The rest fall back to a
   coloured glyph tile until their logo arrives. */
type Tool = { name: string; tag: { ar: string; en: string }; c1: string; c2: string; glyph: string; logo?: string; full?: boolean };
const LOGOS: Record<string, { logo: string; full?: boolean }> = {
  Higgsfield: { logo: "higgsfield", full: true },
  "Grok Imagine": { logo: "grok" },
  Magnific: { logo: "magnific" },
  Freepik: { logo: "freepik" },
  Seedance: { logo: "seedance", full: true },
  Veo: { logo: "veo", full: true },
  "Nano Banana": { logo: "nanobanana" },
};
const BASE: Tool[] = [
  { name: "Higgsfield", tag: { ar: "حركة سينمائية", en: "Cinematic motion" }, c1: "#d4ff3a", c2: "#7bd000", glyph: "H" },
  { name: "Grok Imagine", tag: { ar: "صور وفيديو", en: "Image & video" }, c1: "#2b2b2b", c2: "#6b6b6b", glyph: "G" },
  { name: "Magnific", tag: { ar: "تكبير وتفاصيل", en: "Upscale & detail" }, c1: "#ff6aa8", c2: "#8a5cff", glyph: "M" },
  { name: "Freepik", tag: { ar: "توليد وتصميم", en: "Generate & design" }, c1: "#1273eb", c2: "#3fa2ff", glyph: "F" },
  { name: "Seedance", tag: { ar: "فيديو بالحركة", en: "Motion video" }, c1: "#ff7a45", c2: "#ffb340", glyph: "S" },
  { name: "Kling", tag: { ar: "فيديو واقعي", en: "Realistic video" }, c1: "#00c2a8", c2: "#0a8f7a", glyph: "K" },
  { name: "Veo", tag: { ar: "فيديو بالصوت", en: "Video with sound" }, c1: "#4285f4", c2: "#34a853", glyph: "V" },
  { name: "Nano Banana", tag: { ar: "تعديل الصور", en: "Image editing" }, c1: "#ffd23f", c2: "#f2a900", glyph: "N" },
  { name: "Midjourney", tag: { ar: "صور فنية", en: "Art direction" }, c1: "#1d1d1f", c2: "#55555a", glyph: "M" },
  { name: "Runway", tag: { ar: "مونتاج ذكي", en: "AI editing" }, c1: "#7a5cff", c2: "#c46bff", glyph: "R" },
  { name: "Sora", tag: { ar: "مشاهد طويلة", en: "Long scenes" }, c1: "#10a37f", c2: "#0d7a60", glyph: "S" },
  { name: "Flux", tag: { ar: "صور دقيقة", en: "Precise images" }, c1: "#ff4d4d", c2: "#ff9a3c", glyph: "F" },
  { name: "Hailuo", tag: { ar: "فيديو سريع", en: "Fast video" }, c1: "#3d7bff", c2: "#00d4ff", glyph: "H" },
  { name: "ElevenLabs", tag: { ar: "تعليق صوتي", en: "Voice-over" }, c1: "#111111", c2: "#444444", glyph: "11" },
  { name: "Topaz", tag: { ar: "جودة 4K", en: "4K quality" }, c1: "#2fb5ff", c2: "#2266ff", glyph: "T" },
  { name: "Krea", tag: { ar: "توليد فوري", en: "Real-time" }, c1: "#ff5fa2", c2: "#ffb3d1", glyph: "K" },
];
const TOOLS: Tool[] = BASE.map((t) => ({ ...t, ...LOGOS[t.name] }));

export default function AiStudio({ locale }: { locale: Locale }) {
  const lang = locale === "ar" ? "ar" : "en";
  const t = copy[lang];
  const { groups, wheel, all } = homeFeed(lang);
  const ring = wheel.slice(0, 16);
  const films = all.filter((x) => x.video).length;

  /* Six drifting columns for the mosaic, alternating direction. */
  const cols = Array.from({ length: 6 }, (_, c) => all.filter((_, i) => i % 6 === c).slice(0, 7));

  return (
    <>
      {/* ═══ 1. The stage ═══ */}
      <section className={styles.stage} data-own-spacing aria-labelledby="studio-title">
        <span className={`${styles.orb} ${styles.orbGold}`} aria-hidden />
        <span className={`${styles.orb} ${styles.orbGlass}`} aria-hidden />
        <span className={`${styles.orb} ${styles.orbSmall}`} aria-hidden />
        <span className={styles.pill} aria-hidden>
          <i />
        </span>
        <span className={styles.torus} aria-hidden />

        <div className={styles.copy}>
          <p className={styles.kicker}>
            <span aria-hidden>✦</span>
            {t.kicker}
          </p>
          <h1 id="studio-title" className={styles.title}>
            {t.title[0]}
            <br />
            <em>{t.title[1]}</em>
          </h1>
          <p className={styles.lead}>{t.lead}</p>
          <div className={styles.actions}>
            <a href="#work" className={styles.primary}>
              {t.browse} <span aria-hidden>↓</span>
            </a>
            <a href={getWhatsAppLink(t.msg)} target="_blank" rel="noopener noreferrer" className={styles.glassBtn}>
              {t.cta}
            </a>
          </div>
        </div>

        <div className={styles.scene} aria-hidden>
          <div className={styles.cylinder} style={{ "--n": ring.length } as React.CSSProperties}>
            {ring.map((p, i) => (
              <figure key={p.key} className={styles.face} style={{ "--i": i } as React.CSSProperties}>
                <img
                  src={p.poster}
                  srcSet={optSrcSet(p.poster, OPT_MEDIA)}
                  sizes="(max-width: 760px) 140px, 230px"
                  alt=""
                  width={p.w}
                  height={p.h}
                  loading={i < 6 ? "eager" : "lazy"}
                  decoding="async"
                />
                {p.video && (
                  <span className={styles.play}>
                    <svg viewBox="0 0 16 16" width="10" height="10"><path d="M5 3.5v9l7.5-4.5z" fill="currentColor" /></svg>
                  </span>
                )}
              </figure>
            ))}
          </div>
          <div className={styles.floor} />
        </div>

        <dl className={styles.stats}>
          <div>
            <dt>+{Math.floor(all.length / 10) * 10}</dt>
            <dd>{t.works}</dd>
          </div>
          <div>
            <dt>+{Math.floor(films / 10) * 10}</dt>
            <dd>{t.films}</dd>
          </div>
          <div>
            <dt>{groups.length}</dt>
            <dd>{t.fields}</dd>
          </div>
          <div>
            <dt>48</dt>
            <dd>{t.hours}</dd>
          </div>
        </dl>
      </section>

      {/* ═══ 2. The tools ═══ */}
      <section className={styles.tools} data-own-spacing aria-labelledby="tools-title">
        <div className={styles.head}>
          <p className={styles.kicker}>
            <span aria-hidden>✦</span>
            {t.toolsKicker}
          </p>
          <h2 id="tools-title">{t.toolsTitle}</h2>
          <p>{t.toolsLead}</p>
        </div>
        <div className={styles.toolsPlane}>
          {[0, 1].map((row) => {
            const list = row === 0 ? TOOLS.slice(0, 8) : TOOLS.slice(8);
            return (
              <div key={row} className={styles.toolsRow} data-reverse={row === 1 || undefined}>
                <div className={styles.toolsTrack}>
                  {[...list, ...list, ...list].map((tool, i) => (
                    <span key={`${tool.name}-${i}`} className={styles.tool} aria-hidden={i >= list.length || undefined}>
                      {tool.logo ? (
                        <i className={styles.logo} data-full={tool.full || undefined}>
                          {/* A 160px PNG shown at 48px: the static file is already the right size,
                              so it skips /_next/image, which cannot resize on Workers anyway. */}
                          <img src={`/ai-tools/${tool.logo}.png`} alt="" width={160} height={160} loading="lazy" decoding="async" />
                        </i>
                      ) : (
                        <i style={{ background: `linear-gradient(135deg, ${tool.c1}, ${tool.c2})` }}>{tool.glyph}</i>
                      )}
                      <span>
                        <b dir="ltr">{tool.name}</b>
                        <small>{tool.tag[lang]}</small>
                      </span>
                    </span>
                  ))}
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* ═══ 3. The library, tilted ═══ */}
      <section className={styles.wall} data-own-spacing aria-label={t.wallKicker}>
        <div className={styles.wallPlane} aria-hidden>
          {cols.map((col, c) => (
            <div key={c} className={styles.wallCol} data-up={c % 2 === 0 || undefined}>
              {[...col, ...col].map((p, i) => (
                <span key={`${p.key}-${i}`} className={styles.tile} style={{ aspectRatio: `${p.w} / ${p.h}` }}>
                  <img
                    src={p.poster}
                    srcSet={optSrcSet(p.poster, OPT_MEDIA)}
                    sizes="200px"
                    alt=""
                    width={p.w}
                    height={p.h}
                    loading="lazy"
                    decoding="async"
                  />
                </span>
              ))}
            </div>
          ))}
        </div>
        <div className={styles.wallPanel}>
          <p className={styles.kicker}>
            <span aria-hidden>✦</span>
            {t.wallKicker}
          </p>
          <h2>{t.wallTitle}</h2>
          <div className={styles.wallChips}>
            {groups
              .filter((g) => g.href)
              .slice(0, 8)
              .map((g) => (
                <a key={g.id} href={`#${g.id}`}>
                  {g.label}
                </a>
              ))}
          </div>
        </div>
      </section>
    </>
  );
}
