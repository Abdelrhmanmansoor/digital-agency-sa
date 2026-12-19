/* Copy and types shared by the gallery preview and the dialog it opens. Kept in
   its own module so the dialog can be a separate chunk: importing it from the
   dialog file would drag the dialog into every page load. */

import type { Locale } from "@/lib/site";

export type GallerySample = { file: string; video?: boolean; alt: string };

export const controls = {
  ar: { open: "شاهد المجموعة", close: "إغلاق", prev: "السابق", next: "التالي", share: "مشاركة", copied: "تم نسخ الرابط", copy: "انسخ الرابط", play: "شغّل الفيديو", choose: "انتقل إلى نموذج" },
  en: { open: "View collection", close: "Close", prev: "Previous", next: "Next", share: "Share", copied: "Link copied", copy: "Copy link", play: "Play video", choose: "Jump to sample" },
  fr: { open: "Voir la série", close: "Fermer", prev: "Précédent", next: "Suivant", share: "Partager", copied: "Lien copié", copy: "Copier le lien", play: "Lire la vidéo", choose: "Choisir un exemple" },
} as const satisfies Record<Locale, Record<string, string>>;
