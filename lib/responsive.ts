import type { SyntheticEvent } from "react";

/* ═══════════════════════════════════════════════════════════════════════════
   RESPONSIVE IMAGE PATHS

   Next's image optimizer does not resize on Cloudflare Workers: /_next/image
   answers every width with the original file, so a 56px chip was downloading a
   724x1288 poster. The variants come from `npm run images`
   (scripts/build-images.mts) as /opt/<folder>/<name>-<width>.webp, and these
   helpers turn a source path into the srcset that points at them.
═══════════════════════════════════════════════════════════════════════════ */

/* Chips render at 56px, wheel cards at 180px, so 160w and 400w cover 1x-3x. */
export const OPT_GALLERY = [160, 400] as const;
/* Category cards render at up to 280px. */
export const OPT_CATEGORY = [280, 560] as const;
/* The /ai-media page paints these from a 140px poster up to the 750px lightbox.
   240 covers a phone at 2x (the previews are painted about 117 px wide there),
   so a 2x screen stops fetching the 400w file it cannot use.
   480 is for the 3x phones: a 140px card needs 420 device pixels there, which
   is just past 400, so without it the browser jumps to 800 and downloads a file
   it paints at less than a third of its width. */
/* 600 is for the two places that paint these larger than a card: the lightbox
   thumbnails at 200 CSS px and the hotel showcase at 46vw, which is about
   179 px on a phone. Both need 540-600 device pixels at 3x, just past 480, so
   without this step the browser takes the 800 file. */
export const OPT_MEDIA = [160, 240, 400, 480, 600, 800] as const;

const PATH = /^\/(?:([a-z0-9-]+)\/)?([a-z0-9-]+)\.(?:webp|png|jpe?g)$/i;

export function optSrc(src: string, width: number): string {
  const match = PATH.exec(src);
  if (!match) return src;
  const folder = match[1] ? `${match[1]}/` : "";
  return `/opt/${folder}${match[2]}-${width}.webp`;
}

export function optSrcSet(src: string, widths: readonly number[]): string {
  return widths.map((width) => `${optSrc(src, width)} ${width}w`).join(", ");
}

/* New content added without running `npm run images` has no variant yet; fall
   back to the original file instead of showing a broken image. */
export function fallbackToOriginal(original: string) {
  return (event: SyntheticEvent<HTMLImageElement>) => {
    const img = event.currentTarget;
    if (img.dataset.original) return;
    img.dataset.original = "1";
    img.removeAttribute("srcset");
    img.src = original;
  };
}
