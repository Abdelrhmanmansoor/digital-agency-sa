/* ═══════════════════════════════════════════════════════════════════════════
   AI PORTFOLIO — ad creatives and product visuals produced for clients.
   Each image is cropped from the studio's own project boards
   (public/proposal/work), so every piece shown is real delivered work.
═══════════════════════════════════════════════════════════════════════════ */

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
