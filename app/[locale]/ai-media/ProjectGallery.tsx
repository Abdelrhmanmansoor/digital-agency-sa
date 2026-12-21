/* Server-rendered previews and share buttons. They carry no JavaScript of their
   own: the collection id, the sample index and the original image path travel as
   data attributes, and GalleryController answers the clicks for all of them. */

import { aiImage } from "@/lib/ai-media-samples";
import { OPT_MEDIA, optSrc, optSrcSet } from "@/lib/responsive";
import type { Locale } from "@/lib/site";
import { controls, type GallerySample } from "./gallery-copy";
import styles from "./AiPortfolio.module.css";

export function ShareButton({ title, url, locale }: { title: string; url: string; locale: Locale }) {
  const t = controls[locale];
  return (
    <button type="button" className={styles.share} data-share-url={url} data-share-title={title} aria-label={`${t.share} · ${title}`}>
      <span aria-hidden>↗</span> <span data-share-label aria-live="polite">{t.share}</span>
    </button>
  );
}

export function ProjectGallery({ id, samples, locale }: { id: string; samples: GallerySample[]; locale: Locale }) {
  const t = controls[locale];
  return (
    <>
      <div className={styles.previewGrid}>
        {samples.slice(0, 3).map((sample, i) => (
          <button
            key={sample.file}
            type="button"
            className={styles.preview}
            data-gallery-open={id}
            data-gallery-index={i}
            aria-label={sample.video ? `${t.play} · ${sample.alt}` : sample.alt}
          >
            {/* These portfolio images are sized and compressed before deployment. */}
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={optSrc(aiImage(sample.file), 400)}
              srcSet={optSrcSet(aiImage(sample.file), OPT_MEDIA)}
              sizes="(max-width: 760px) 30vw, 190px"
              alt={sample.alt}
              loading="lazy"
              decoding="async"
              data-original={aiImage(sample.file)}
            />
            {sample.video && <span className={styles.play} aria-hidden>▶</span>}
          </button>
        ))}
      </div>
      <button type="button" className={styles.collection} data-gallery-open={id} data-gallery-index={0}>
        {t.open} <span className={styles.sampleCount}>{new Intl.NumberFormat(locale).format(samples.length)}</span>
      </button>
    </>
  );
}
