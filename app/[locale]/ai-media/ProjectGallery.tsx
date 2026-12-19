"use client";

import dynamic from "next/dynamic";
import { useRef, useState } from "react";
import { aiImage } from "@/lib/ai-media-samples";
import { OPT_MEDIA, fallbackToOriginal, optSrc, optSrcSet } from "@/lib/responsive";
import type { Locale } from "@/lib/site";
import { controls, type GallerySample } from "./gallery-copy";
import styles from "./AiPortfolio.module.css";

/* The viewer is only fetched when someone actually opens a collection: it is
   never part of the server HTML (the previews are), so keeping it out of the
   first load costs a crawler nothing and saves every other visitor the parse. */
const GalleryDialog = dynamic(() => import("./GalleryDialog").then((m) => m.GalleryDialog), { ssr: false });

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

export function ProjectGallery({ id, title, samples, locale }: { id: string; title: string; samples: GallerySample[]; locale: Locale }) {
  const opener = useRef<HTMLButtonElement | null>(null);
  const [startAt, setStartAt] = useState<number | null>(null);
  const t = controls[locale];

  function open(at: number, trigger: HTMLButtonElement) {
    opener.current = trigger;
    setStartAt(at);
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
      {startAt !== null && (
        <GalleryDialog
          id={id}
          title={title}
          samples={samples}
          locale={locale}
          startAt={startAt}
          onClose={() => {
            setStartAt(null);
            opener.current?.focus({ preventScroll: true });
          }}
        />
      )}
    </>
  );
}
