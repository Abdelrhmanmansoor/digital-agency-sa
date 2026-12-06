/* ═══════════════════════════════════════════════════════════════════════════
   AI PORTFOLIO — ad creatives and product visuals produced for clients.
   Each image is cropped from the studio's own project boards
   (public/proposal/work), so every piece shown is real delivered work.
═══════════════════════════════════════════════════════════════════════════ */

import { AI_PROJECTS, aiImage, aiVideo } from "./ai-media-samples";
import { AI_DIMS } from "./ai-media-dims";

export type AiCat = "perfume" | "beauty" | "fashion" | "products" | "campaigns";

export type AiPiece = {
  src: string;
  w: number;
  h: number;
  brand: string;
  cat: AiCat;
  title: { ar: string; en: string };
};

export const AI_CATS: { key: AiCat | "all"; ar: string; en: string }[] = [
  { key: "all", ar: "الكل", en: "All" },
  { key: "perfume", ar: "عطور", en: "Perfume" },
  { key: "beauty", ar: "تجميل وعناية", en: "Beauty" },
  { key: "fashion", ar: "أزياء", en: "Fashion" },
  { key: "products", ar: "منتجات وهدايا", en: "Products" },
  { key: "campaigns", ar: "حملات", en: "Campaigns" },
];

const p = (src: string, w: number, h: number, brand: string, cat: AiCat, ar: string, en: string): AiPiece => ({
  src: `/ai-portfolio/${src}.webp`,
  w,
  h,
  brand,
  cat,
  title: { ar, en },
});

export const AI_PIECES: AiPiece[] = [
  p("laverne-pink", 333, 334, "Laverne", "perfume", "عطر «إن لوف» — مشهد استوديو بإضاءة وردية", "“In Love” perfume — pink-lit studio set"),
  p("laptit-brush", 346, 347, "LaPtit", "beauty", "حملة رمضان — خصم 50%", "Ramadan campaign — 50% off"),
  p("mist-green", 293, 524, "MIST", "perfume", "عطر Mystic Wood — ستوري إعلاني", "Mystic Wood — story ad"),
  p("laverne-luminous", 335, 382, "Laverne", "perfume", "عطر Luminous — قوس حجري وضوء طبيعي", "Luminous — stone arch, natural light"),
  p("tools-headphones", 353, 351, "", "products", "سماعات P9 — إعلان منتج", "P9 headphones — product ad"),
  p("abaya-trio", 318, 483, "", "fashion", "عبايات — وجهتك الأولى للأناقة", "Abayas — a first stop for elegance"),
  p("laverne-blue", 381, 381, "Laverne", "perfume", "عطر يرافقك بكل مكان — سحاب وموج", "A scent that travels — clouds and waves"),
  p("laptit-hair", 345, 347, "LaPtit", "beauty", "مكواة شعر — قبل وبعد", "Hair straightener — before and after"),
  p("heather-bouquet", 456, 457, "Heather", "products", "سنة جديدة — باقة هدايا", "New year — gift bouquet"),
  p("laverne-amber", 334, 335, "Laverne", "perfume", "عيش الأناقة — زجاجة كهرمانية", "Live the elegance — amber bottle"),
  p("mist-gold", 292, 522, "MIST", "perfume", "تحب العطور الرسمية؟ — ستوري", "Love formal scents? — story"),
  p("laptit-red", 427, 428, "LaPtit", "beauty", "لمة العيلة في رمضان", "Family gatherings in Ramadan"),
  p("tools-washer", 477, 475, "", "products", "مسدس غسيل — نظافة بدون مجهود", "Pressure washer — effortless clean"),
  p("laverne-red", 335, 335, "Laverne", "perfume", "عطور تميزك عن غيرك", "Scents that set you apart"),
  p("clover-choco", 292, 523, "Heather", "products", "شوكولاتة كلوفر — عرض 30%", "Clover chocolate — 30% offer"),
  p("riyadh-train", 458, 458, "", "campaigns", "الحاضر أساس المستقبل — حملة توعوية", "The present builds the future — awareness"),
  p("laptit-blue", 427, 425, "LaPtit", "beauty", "جهزي نفسك بلحظة", "Ready in a moment"),
  p("mist-wood", 291, 522, "MIST", "perfume", "لحظة الحضور — إعلان سناب", "Make an entrance — Snap ad"),
  p("laptit-set", 344, 345, "LaPtit", "beauty", "لمة رمضان ما تنعاف — مجموعة", "Ramadan set — the full range"),
];

/* ═══ Home feed — the /ai-media library flattened for the homepage. Built on
   the server and passed to the client component as plain data. ═══ */

export type FeedItem = { key: string; poster: string; video?: string; w: number; h: number; alt: string; project: string };
export type FeedGroup = { id: string; label: string; items: FeedItem[]; href?: string };

/* The order the wheel and the "All" tab draw from. */
const LEAD = ["hotel-stregis", "hotel-sofitel", "fashion-promotions", "fashion-video", "perfume-ads", "abaya-campaign", "outdoor-fashion-films", "fashion-lifestyle-films", "embroidered-fashion", "perfume-ugc", "brand-visuals", "fashion-catalog"];

export function homeFeed(lang: "ar" | "en"): { groups: FeedGroup[]; wheel: FeedItem[]; all: FeedItem[] } {
  const loc = lang;
  const groups: FeedGroup[] = AI_PROJECTS.map((p) => ({
    id: p.id,
    label: p.category[loc],
    href: `/ai-media#${p.id}`,
    items: p.samples
      .filter((s) => AI_DIMS[s.file])
      .map((s) => ({
        key: s.file,
        poster: aiImage(s.file),
        video: s.video ? aiVideo(s.file) : undefined,
        w: AI_DIMS[s.file][0],
        h: AI_DIMS[s.file][1],
        alt: s.alt[loc],
        project: p.category[loc],
      })),
  })).filter((g) => g.items.length);

  groups.sort((a, b) => {
    const ia = LEAD.indexOf(a.id), ib = LEAD.indexOf(b.id);
    return (ia < 0 ? 99 : ia) - (ib < 0 ? 99 : ib);
  });

  /* The ad creatives cropped from the project boards join as their own tab. */
  groups.push({
    id: "social-ads",
    label: lang === "ar" ? "إعلانات سوشيال" : "Social ads",
    items: AI_PIECES.map((x) => ({ key: x.src, poster: x.src, w: x.w, h: x.h, alt: x.title[lang], project: x.brand || (lang === "ar" ? "إعلانات سوشيال" : "Social ads") })),
  });

  /* Round-robin across groups so "All" and the wheel show range, not one shoot. */
  const all: FeedItem[] = [];
  const max = Math.max(...groups.map((g) => g.items.length));
  for (let i = 0; i < max; i++) for (const g of groups) if (g.items[i]) all.push(g.items[i]);

  const wheel = all.filter((x) => x.h > x.w * 1.2).slice(0, 24);
  return { groups, wheel, all };
}
