/* Real work samples for the AI media page. Left empty on purpose: the gallery
   section only renders when this list has entries, so the page never shows an
   invented or placeholder portfolio. Add one object per sample the owner has
   permission to publish, with the file under /public/ai-media/. */
export type AiSample = {
  kind: "image" | "video";
  src: string;
  poster?: string;
  alt: { ar: string; en: string; fr: string };
};

export const AI_SAMPLES: AiSample[] = [];
