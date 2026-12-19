"use client";

/* The collection viewer: a modal dialog with the whole series, a counter, a
   jump list and share. It is loaded on the first open rather than with the page,
   because a visitor who never taps "view collection" should not pay for it.
   Everything it shows is already in the page's HTML as previews, so nothing here
   is needed for a crawler or for a reader whose JavaScript is slow. */

import { useEffect, useRef, useState } from "react";
import { aiImage, aiVideo } from "@/lib/ai-media-samples";
import { OPT_MEDIA, fallbackToOriginal, optSrc, optSrcSet } from "@/lib/responsive";
import type { Locale } from "@/lib/site";
import { controls, type GallerySample } from "./gallery-copy";
import styles from "./AiPortfolio.module.css";

export function GalleryDialog({
  id,
  title,
  samples,
  locale,
  startAt,
  onClose,
}: {
  id: string;
  title: string;
  samples: GallerySample[];
  locale: Locale;
  startAt: number;
  onClose: () => void;
}) {
  const dialog = useRef<HTMLDialogElement>(null);
  const [index, setIndex] = useState(startAt);
  const item = samples[index];
  const t = controls[locale];

  useEffect(() => {
    dialog.current?.showModal();
  }, []);

  function move(by: number) {
    setIndex((current) => (current + by + samples.length) % samples.length);
  }

  return (
    <dialog
      ref={dialog}
      className={styles.dialog}
      aria-labelledby={`${id}-viewer`}
      onClose={onClose}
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
              <bdi>{new Intl.NumberFormat(locale).format(index + 1)} / {new Intl.NumberFormat(locale).format(samples.length)}</bdi>
            </div>
            <div className={styles.dialogNav}>
              <button type="button" onClick={() => move(-1)}>{t.prev}</button>
              <select aria-label={t.choose} value={index} onChange={(event) => setIndex(Number(event.target.value))}>
                {samples.map((sample, sampleIndex) => <option key={sample.file} value={sampleIndex}>{sample.alt}</option>)}
              </select>
              <button type="button" onClick={() => move(1)}>{t.next}</button>
            </div>
          </>
        )}
      </div>
    </dialog>
  );
}
