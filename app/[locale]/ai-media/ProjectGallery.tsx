"use client";

import { useRef, useState } from "react";
import { aiImage, aiVideo } from "@/lib/ai-media-samples";
import type { Locale } from "@/lib/site";
import { OPT_MEDIA, fallbackToOriginal, optSrc, optSrcSet } from "@/lib/responsive";
import styles from "./AiPortfolio.module.css";

const controls = {
  ar: { open: "شاهد المجموعة", close: "إغلاق", prev: "السابق", next: "التالي", share: "مشاركة", copied: "تم نسخ الرابط", copy: "انسخ الرابط", play: "شغّل الفيديو", choose: "انتقل إلى نموذج" },
  en: { open: "View collection", close: "Close", prev: "Previous", next: "Next", share: "Share", copied: "Link copied", copy: "Copy link", play: "Play video", choose: "Jump to sample" },
  fr: { open: "Voir la série", close: "Fermer", prev: "Précédent", next: "Suivant", share: "Partager", copied: "Lien copié", copy: "Copier le lien", play: "Lire la vidéo", choose: "Choisir un exemple" },
};

export function ShareButton({ title, url, locale }: { title: string; url: string; locale: Locale }) {
  const [copyState, setCopyState] = useState<"idle" | "copied" | "manual">("idle");
  const t = controls[locale];

  async function share() {
    if (navigator.share) {
      try {
        await navigator.share({ title, url });
        return;
      } catch (error) {
        if (error instanceof Error && error.name === "AbortError") return;
      }
    }
    try {
      await navigator.clipboard.writeText(url);
      setCopyState("copied");
    } catch {
      setCopyState("manual");
    }
  }

  return (
    <>
      <button type="button" className={styles.share} onClick={share} aria-label={`${t.share} · ${title}`}>
        <span aria-hidden>↗</span> <span aria-live="polite">{copyState === "copied" ? t.copied : t.share}</span>
      </button>
      {copyState === "manual" && <input className={styles.copyField} readOnly dir="ltr" aria-label={t.copy} value={url} onFocus={(event) => event.currentTarget.select()} />}
    </>
  );
}

/* The gallery only ever shows one language. Sending every sample's alt text in
   Arabic, English and French meant the page serialised and hydrated three times
   the copy it can display, on a page that already carries 198 images. */
export type GallerySample = { file: string; video?: boolean; alt: string };

export function ProjectGallery({ id, title, samples, locale }: { id: string; title: string; samples: GallerySample[]; locale: Locale }) {
  const dialog = useRef<HTMLDialogElement>(null);
  const opener = useRef<HTMLButtonElement | null>(null);
  const [index, setIndex] = useState<number | null>(null);
  const item = index === null ? null : samples[index];
  const t = controls[locale];

  function open(at: number, trigger: HTMLButtonElement) {
    opener.current = trigger;
    setIndex(at);
    dialog.current?.showModal();
  }

  function move(by: number) {
    setIndex((current) => current === null ? current : (current + by + samples.length) % samples.length);
  }

  return (
    <>
      <div className={styles.previewGrid}>
        {samples.slice(0, 3).map((sample, i) => (
          <button key={sample.file} type="button" className={styles.preview} onClick={(event) => open(i, event.currentTarget)} aria-label={sample.video ? `${t.play} · ${sample.alt}` : sample.alt}>
            {/* These portfolio images are sized and compressed before deployment. */}
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={optSrc(aiImage(sample.file), 400)}
              srcSet={optSrcSet(aiImage(sample.file), OPT_MEDIA)}
              sizes="(max-width: 760px) 30vw, 190px"
              alt={sample.alt}
              loading="lazy"
              decoding="async"
              onError={fallbackToOriginal(aiImage(sample.file))}
            />
            {sample.video && <span className={styles.play} aria-hidden>▶</span>}
          </button>
        ))}
      </div>
      <button type="button" className={styles.collection} onClick={(event) => open(0, event.currentTarget)}>
        {t.open} <span className={styles.sampleCount}>{new Intl.NumberFormat(locale).format(samples.length)}</span>
      </button>
      <dialog
        ref={dialog}
        className={styles.dialog}
        aria-labelledby={`${id}-viewer`}
        onClose={() => {
          setIndex(null);
          opener.current?.focus({ preventScroll: true });
        }}
        onClick={(event) => {
          if (event.target === event.currentTarget) dialog.current?.close();
        }}
      >
        <div className={styles.dialogPanel}>
          <header className={styles.dialogBar}>
            <p id={`${id}-viewer`}>{title}</p>
            <button type="button" onClick={() => dialog.current?.close()} aria-label={t.close}>×</button>
          </header>
          {item && (
            <>
              {item.video ? (
                <video className={styles.dialogMedia} key={item.file} src={aiVideo(item.file)} poster={optSrc(aiImage(item.file), 800)} controls playsInline preload="metadata" aria-label={item.alt} />
              ) : (
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  className={styles.dialogMedia}
                  key={item.file}
                  src={optSrc(aiImage(item.file), 800)}
                  srcSet={optSrcSet(aiImage(item.file), OPT_MEDIA)}
                  sizes="(max-width: 900px) 92vw, 750px"
                  alt={item.alt}
                  decoding="async"
                  onError={fallbackToOriginal(aiImage(item.file))}
                />
              )}
              <div className={styles.dialogCaption} aria-live="polite">
                <span>{item.alt}</span>
                <bdi>{new Intl.NumberFormat(locale).format((index ?? 0) + 1)} / {new Intl.NumberFormat(locale).format(samples.length)}</bdi>
              </div>
              <div className={styles.dialogNav}>
                <button type="button" onClick={() => move(-1)}>{t.prev}</button>
                <select aria-label={t.choose} value={index ?? 0} onChange={(event) => setIndex(Number(event.target.value))}>
                  {samples.map((sample, sampleIndex) => <option key={sample.file} value={sampleIndex}>{sample.alt}</option>)}
                </select>
                <button type="button" onClick={() => move(1)}>{t.next}</button>
              </div>
            </>
          )}
        </div>
      </dialog>
    </>
  );
}
