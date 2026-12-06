/* ═══════════════════════════════════════════════════════════════════════════
   SALLA THEME COUPONS
   Fourteen paid themes from the Salla theme store, each with its own 20%
   affiliate coupon and tracked link. Prices, ratings and demo stores were
   read from the public Salla marketplace API on 11 November 2026; the
   thumbnails in /public/themes/coupons are the store's own listing images.

   To refresh a price, edit `price` here and bump UPDATED. To retire a
   theme, set `active: false` rather than deleting it, so the page and the
   structured data drop it together.
═══════════════════════════════════════════════════════════════════════════ */

export const COUPON_DISCOUNT = 0.2;
export const COUPONS_UPDATED = "2026-12-06";

export type ThemeSector = "fashion" | "electronics" | "beauty" | "digital";

export interface ThemeCoupon {
  slug: string;
  name: string;
  /** Latin spelling, used in English copy and image alt text. */
  latin: string;
  /** Affiliate link (mtjr.at) that opens the theme page in Salla. */
  link: string;
  /** Empty when the discount rides on the link alone. */
  code: string;
  /** Current Salla store price in SAR, before the coupon. */
  price: number;
  /** Salla's list price before the store's own sale, in SAR. */
  listPrice: number;
  developer: string;
  sector: ThemeSector;
  rating: number;
  reviews: number;
  demo: string;
  width: number;
  height: number;
  active: boolean;
}

export const SECTORS: Record<ThemeSector, { ar: string; en: string; arFor: string; enFor: string }> = {
  fashion: { ar: "أزياء", en: "Fashion", arFor: "متاجر الأزياء والعبايات والملابس", enFor: "fashion, abaya and clothing stores" },
  electronics: { ar: "إلكترونيات", en: "Electronics", arFor: "متاجر الإلكترونيات والجوالات والإكسسوارات", enFor: "electronics, phone and accessory stores" },
  beauty: { ar: "تجميل وعناية", en: "Beauty & care", arFor: "متاجر العطور ومستحضرات التجميل والعناية", enFor: "perfume, cosmetics and skincare stores" },
  digital: { ar: "منتجات رقمية", en: "Digital products", arFor: "متاجر المنتجات الرقمية والبطاقات والاشتراكات", enFor: "digital product, gift card and subscription stores" },
};

export const THEME_COUPONS: ThemeCoupon[] = [
  { slug: "rabeh", name: "رابح", latin: "Rabeh", link: "https://mtjr.at/6af4d5fc54ai4y", code: "F-KKNCGWAK", price: 285, listPrice: 1594.86, developer: "ESLAM FARAG", sector: "electronics", rating: 5, reviews: 58, demo: "https://demostore.salla.sa/intend/1764966468", width: 960, height: 672, active: true },
  { slug: "qafila", name: "قافلة", latin: "Qafila", link: "https://mtjr.at/6b15bd5c3wi842", code: "F-NS4KYP3D", price: 454.86, listPrice: 1140, developer: "Abdullah Al Katheri", sector: "fashion", rating: 5, reviews: 2, demo: "https://demostore.salla.sa/intend/611868670", width: 800, height: 600, active: true },
  { slug: "yafa", name: "يافا", latin: "Yafa", link: "https://mtjr.at/6af4d5bftd8vl9", code: "F-KID2O7HX", price: 285, listPrice: 900.6, developer: "BAYO LTD", sector: "electronics", rating: 4.2, reviews: 152, demo: "https://demostore.salla.sa/intend/354131965", width: 960, height: 720, active: true },
  { slug: "aali", name: "عالي", latin: "Aali", link: "https://mtjr.at/6b15bd73c78jpl", code: "F-A63WZ3SK", price: 296.4, listPrice: 855, developer: "مؤسسة عادل الجهمي لتقنية المعلومات", sector: "digital", rating: 5, reviews: 1554, demo: "https://demostore.salla.sa/intend/1820544654", width: 960, height: 540, active: true },
  { slug: "mohra", name: "مهرة", latin: "Mohra", link: "https://mtjr.at/6b15bd04jutcbk", code: "F-AKBWN3GN", price: 340.86, listPrice: 1138.86, developer: "عبدالله عبدالسلام", sector: "beauty", rating: 5, reviews: 7, demo: "https://demostore.salla.sa/intend/968306559", width: 960, height: 720, active: true },
  { slug: "mazaya", name: "مزايا", latin: "Mazaya", link: "https://mtjr.at/6b15bd0acn4h4r", code: "F-MCXJHDYE", price: 340.86, listPrice: 454.86, developer: "عبدالله عبدالسلام", sector: "fashion", rating: 5, reviews: 10, demo: "https://demostore.salla.sa/intend/733574013", width: 960, height: 720, active: true },
  { slug: "tamara", name: "تمارا", latin: "Tamara", link: "https://mtjr.at/6af4d548svcr1c", code: "F-LUKHNXTM", price: 340.86, listPrice: 1113.78, developer: "عبدالله عبدالسلام", sector: "fashion", rating: 5, reviews: 10, demo: "https://demostore.salla.sa/intend/1574574069", width: 960, height: 720, active: true },
  { slug: "malak", name: "ملاك", latin: "Malak", link: "https://mtjr.at/6af4d53942fbx1", code: "F-RRYHTXRF", price: 342, listPrice: 855, developer: "أفتر أدز", sector: "electronics", rating: 4.9, reviews: 1048, demo: "https://demostore.salla.sa/intend/1622417040", width: 960, height: 539, active: true },
  { slug: "najm", name: "نجم", latin: "Najm", link: "https://mtjr.at/6b15bc86vcwfly", code: "F-HBULKEEM", price: 296.4, listPrice: 1140, developer: "مؤسسة عادل الجهمي لتقنية المعلومات", sector: "beauty", rating: 5, reviews: 26, demo: "https://demostore.salla.sa/intend/1368204236", width: 960, height: 720, active: true },
  { slug: "faeq", name: "فائق", latin: "Faeq", link: "https://mtjr.at/6af4d4fbs7kdgs", code: "F-OMQYFSDY", price: 342, listPrice: 342, developer: "Madar Technical Solutions FZC", sector: "electronics", rating: 0, reviews: 0, demo: "https://demostore.salla.sa/intend/1637672648", width: 960, height: 720, active: true },
  { slug: "art", name: "آرت", latin: "Art", link: "https://mtjr.at/6af4d4ef4j07wg", code: "F-J0WWIOIB", price: 296.4, listPrice: 1824, developer: "كرافو لتقنية المعلومات", sector: "fashion", rating: 4.5, reviews: 68, demo: "https://demostore.salla.sa/intend/1598627722", width: 960, height: 540, active: true },
  { slug: "shohra", name: "شهرة", latin: "Shohra", link: "https://mtjr.at/6af4d4d47stw6y", code: "F-HVLC0G70", price: 340.86, listPrice: 454.86, developer: "عبدالله عبدالسلام", sector: "fashion", rating: 5, reviews: 15, demo: "https://demostore.salla.sa/intend/2135416433", width: 960, height: 720, active: true },
  { slug: "saji", name: "ساجي", latin: "Saji", link: "https://mtjr.at/6b15bb58lu1j0e", code: "F-WATV59PN", price: 395.58, listPrice: 1026, developer: "Ahmed Abdel Hamid", sector: "fashion", rating: 5, reviews: 200, demo: "https://demostore.salla.sa/intend/1967897340", width: 960, height: 540, active: true },
  { slug: "selia", name: "سيليا", latin: "Selia", link: "https://mtjr.at/6b0aef25azoo2r", code: "F-71HPFKQG", price: 395.58, listPrice: 763.8, developer: "Selia Tech", sector: "fashion", rating: 5, reviews: 1390, demo: "https://demostore.salla.sa/intend/1886435134", width: 960, height: 480, active: true },
];

export const ACTIVE_COUPONS = THEME_COUPONS.filter((t) => t.active);

/* Pinned to the top of the page, in this order. */
export const FEATURED_SLUGS = ["selia", "malak", "aali", "saji"] as const;
export const FEATURED_COUPONS = FEATURED_SLUGS.map((s) => ACTIVE_COUPONS.find((t) => t.slug === s)!).filter(Boolean);
export const DETAILED_COUPONS = ACTIVE_COUPONS.filter((t) => !(FEATURED_SLUGS as readonly string[]).includes(t.slug));

/* The rest of the affiliate catalogue: name, link and coupon only (no
   verified price, rating or screenshot yet). Shown as a searchable list. */
export interface ThemeCouponLite {
  id: string;
  name: string;
  /** Empty when the discount rides on the link alone. */
  code: string;
  link: string;
}

export const MORE_COUPONS: ThemeCouponLite[] = [
  { id: "6b15c204nyrxcj", name: "عِنان", code: "F-BZUF9UVK", link: "https://mtjr.at/6b15c204nyrxcj" },
  { id: "6b15c1fe2tmhte", name: "فريشمارت", code: "F-BUUTRVLS", link: "https://mtjr.at/6b15c1fe2tmhte" },
  { id: "6b15c1f50sqa8c", name: "زيروكس", code: "F-BJGBNRF0", link: "https://mtjr.at/6b15c1f50sqa8c" },
  { id: "6b15c1f4j4hjaz", name: "ازال", code: "F-IK3LRMHN", link: "https://mtjr.at/6b15c1f4j4hjaz" },
  { id: "6b15c1f1aenddf", name: "chic", code: "", link: "https://mtjr.at/6b15c1f1aenddf" },
  { id: "6b15c1d3uy7tx0", name: "ماكس", code: "F-IY8KGAHU", link: "https://mtjr.at/6b15c1d3uy7tx0" },
  { id: "6b15c1cd25r4wy", name: "بروتال", code: "", link: "https://mtjr.at/6b15c1cd25r4wy" },
  { id: "6b15c1c6c7pni3", name: "جاليري", code: "F-VKT5E2XO", link: "https://mtjr.at/6b15c1c6c7pni3" },
  { id: "6b15c1c0zldb7m", name: "أنجز", code: "F-JCBQBMSX", link: "https://mtjr.at/6b15c1c0zldb7m" },
  { id: "6b15c1add11mz2", name: "سمارت", code: "F-P44TZINM", link: "https://mtjr.at/6b15c1add11mz2" },
  { id: "6b15c1a76rock1", name: "مرح", code: "F-ZL7A02IA", link: "https://mtjr.at/6b15c1a76rock1" },
  { id: "6b15c1a1xm256q", name: "بلاك", code: "F-JAUCME9C", link: "https://mtjr.at/6b15c1a1xm256q" },
  { id: "6b15c19bctg2h3", name: "ليجو", code: "F-UIB3AEE2", link: "https://mtjr.at/6b15c19bctg2h3" },
  { id: "6b15c197hn4txx", name: "نوريا", code: "F-0FOWJAMF", link: "https://mtjr.at/6b15c197hn4txx" },
  { id: "6b15c18euxbash", name: "روعة", code: "F-U4FZVF2X", link: "https://mtjr.at/6b15c18euxbash" },
  { id: "6b15c18bpl4u49", name: "رناواي", code: "F-ZCQM0QZE", link: "https://mtjr.at/6b15c18bpl4u49" },
  { id: "6b15c17292p3vl", name: "فكرة", code: "F-KJGB5WXC", link: "https://mtjr.at/6b15c17292p3vl" },
  { id: "6b15c16cpjxnyi", name: "كونسبت", code: "F-GRGPW0P4", link: "https://mtjr.at/6b15c16cpjxnyi" },
  { id: "6b15c1633ossff", name: "تفاحة", code: "F-OVPAENF6", link: "https://mtjr.at/6b15c1633ossff" },
  { id: "6b15c15fpldk7u", name: "أروماتك", code: "F-H74EOVV6", link: "https://mtjr.at/6b15c15fpldk7u" },
  { id: "6b15c15crpk7mq", name: "تسوق", code: "F-YPSACSXS", link: "https://mtjr.at/6b15c15crpk7mq" },
  { id: "6b15c159r2ptk9", name: "بن", code: "F-SH2PS5SX", link: "https://mtjr.at/6b15c159r2ptk9" },
  { id: "6b15c1534m3fm4", name: "ثمن", code: "", link: "https://mtjr.at/6b15c1534m3fm4" },
  { id: "6b15c149f826ti", name: "إلكترون", code: "F-7PYIMJIZ", link: "https://mtjr.at/6b15c149f826ti" },
  { id: "6b15c130gi7hya", name: "قصص", code: "F-HHWQ5WEZ", link: "https://mtjr.at/6b15c130gi7hya" },
  { id: "6b15c1188pcupk", name: "جميل", code: "", link: "https://mtjr.at/6b15c1188pcupk" },
  { id: "6b15c115xzg9ak", name: "خيال", code: "F-RFKA1XB5", link: "https://mtjr.at/6b15c115xzg9ak" },
  { id: "6b15c111148isx", name: "لوفيزا", code: "F-I3YWBK9A", link: "https://mtjr.at/6b15c111148isx" },
  { id: "6b15c0f6913man", name: "عناية", code: "F-BMHZFBWN", link: "https://mtjr.at/6b15c0f6913man" },
  { id: "6b15c0ea5qdqc6", name: "زينك", code: "F-LAV6OERG", link: "https://mtjr.at/6b15c0ea5qdqc6" },
  { id: "6b15c0earfefd8", name: "ماتشا", code: "F-RB0KE9AU", link: "https://mtjr.at/6b15c0earfefd8" },
  { id: "6b15c0e6j1jhsj", name: "شوبنج", code: "F-GQHONIQF", link: "https://mtjr.at/6b15c0e6j1jhsj" },
  { id: "6b15c0e30hm7eo", name: "بهيج", code: "F-RDUXRPFO", link: "https://mtjr.at/6b15c0e30hm7eo" },
  { id: "6b15c0e324egxl", name: "ماكـس", code: "F-U8DZSAQX", link: "https://mtjr.at/6b15c0e324egxl" },
  { id: "6b15c0e0r267dg", name: "محصول", code: "", link: "https://mtjr.at/6b15c0e0r267dg" },
  { id: "6b15c0d9q1osvy", name: "تابي", code: "F-WKWQFKBF", link: "https://mtjr.at/6b15c0d9q1osvy" },
  { id: "6b15c0d0cl66fx", name: "ريس", code: "F-HFISTYPY", link: "https://mtjr.at/6b15c0d0cl66fx" },
  { id: "6b15c0b8eedcrg", name: "سهم", code: "F-RRYUCTLZ", link: "https://mtjr.at/6b15c0b8eedcrg" },
  { id: "6b15c0a84fdbh7", name: "زاهر", code: "F-GGB9VYC9", link: "https://mtjr.at/6b15c0a84fdbh7" },
  { id: "6b15c09cvuty51", name: "رؤية", code: "F-EIFRKOEW", link: "https://mtjr.at/6b15c09cvuty51" },
  { id: "6b15c093pgml6l", name: "مبدع", code: "F-SZNYXXTC", link: "https://mtjr.at/6b15c093pgml6l" },
  { id: "6b15c0892k0oo4", name: "نقطة", code: "F-IC78FU1Z", link: "https://mtjr.at/6b15c0892k0oo4" },
  { id: "6b15c07ds0iyi8", name: "سكري", code: "F-WVGE7MCP", link: "https://mtjr.at/6b15c07ds0iyi8" },
  { id: "6b15c061iemkna", name: "أزياء", code: "F-DXC2WGFE", link: "https://mtjr.at/6b15c061iemkna" },
  { id: "6b15c0559vi5ms", name: "ابداع", code: "F-NDYCPQ2A", link: "https://mtjr.at/6b15c0559vi5ms" },
  { id: "6b15c0544v5w2x", name: "بليند", code: "F-BHIVJ6TK", link: "https://mtjr.at/6b15c0544v5w2x" },
  { id: "6b15bff1cm4km8", name: "خطوه", code: "F-XFMP8OZF", link: "https://mtjr.at/6b15bff1cm4km8" },
  { id: "6b15bff0he0b9h", name: "أثر", code: "F-HJNKHX6E", link: "https://mtjr.at/6b15bff0he0b9h" },
  { id: "6b15bfe4jyeqvw", name: "جوتراد", code: "F-1F6HL7BH", link: "https://mtjr.at/6b15bfe4jyeqvw" },
  { id: "6b15bfe47k2jiy", name: "رواسي", code: "F-R6Z7YAQZ", link: "https://mtjr.at/6b15bfe47k2jiy" },
  { id: "6b15bfa7f0ljr8", name: "متجر", code: "F-0SZRMESX", link: "https://mtjr.at/6b15bfa7f0ljr8" },
  { id: "6b15bfa19kbv66", name: "ستوريا", code: "F-Y90OMP8X", link: "https://mtjr.at/6b15bfa19kbv66" },
  { id: "6b15bf9eylp0dm", name: "جلامور", code: "F-IRM7I8GU", link: "https://mtjr.at/6b15bf9eylp0dm" },
  { id: "6b15bf61tfe1en", name: "مسالم", code: "F-RUR6317Y", link: "https://mtjr.at/6b15bf61tfe1en" },
  { id: "6b15bf39wzsw9w", name: "برايم", code: "F-0YUI9VCQ", link: "https://mtjr.at/6b15bf39wzsw9w" },
  { id: "6b15bf33tvinwf", name: "جرانيت", code: "F-J4BZVB62", link: "https://mtjr.at/6b15bf33tvinwf" },
  { id: "6b15bf23ke7hql", name: "كسرة", code: "F-4VAFC7K0", link: "https://mtjr.at/6b15bf23ke7hql" },
  { id: "6b15bf05k1e6bt", name: "هدية", code: "F-BSN7B8PN", link: "https://mtjr.at/6b15bf05k1e6bt" },
  { id: "6b15becaknlr5k", name: "غنا", code: "F-BMIORDQZ", link: "https://mtjr.at/6b15becaknlr5k" },
  { id: "6b15bec2ayqsdo", name: "كيان", code: "F-CG7OFDFW", link: "https://mtjr.at/6b15bec2ayqsdo" },
  { id: "6b15be71p1li7h", name: "شهد", code: "F-FOL1RP5C", link: "https://mtjr.at/6b15be71p1li7h" },
  { id: "6b15bdcbkyiwdm", name: "نوتة", code: "F-92RWMFYO", link: "https://mtjr.at/6b15bdcbkyiwdm" },
  { id: "6b15bdc7uon1sj", name: "كوتش", code: "F-SYZYVBDU", link: "https://mtjr.at/6b15bdc7uon1sj" },
  { id: "6b15bd9fvkm16j", name: "زينة", code: "F-LL9FZSML", link: "https://mtjr.at/6b15bd9fvkm16j" },
  { id: "6b15bd95ocokf3", name: "ميتا", code: "F-ROZTWHGT", link: "https://mtjr.at/6b15bd95ocokf3" },
  { id: "6b15bd83by0qvx", name: "البركة", code: "F-WJH8XPGA", link: "https://mtjr.at/6b15bd83by0qvx" },
  { id: "6b15bd80p3mmx1", name: "لاميرا", code: "F-ZGBVXY5O", link: "https://mtjr.at/6b15bd80p3mmx1" },
  { id: "6b15bd7cdlodtz", name: "ارتقاء", code: "F-ZBJK2VDU", link: "https://mtjr.at/6b15bd7cdlodtz" },
  { id: "6b15bd79jeez58", name: "برو", code: "F-8NTEHCAE", link: "https://mtjr.at/6b15bd79jeez58" },
  { id: "6b15bd73icvj70", name: "مواسم", code: "", link: "https://mtjr.at/6b15bd73icvj70" },
  { id: "6b15bd6fnp6t3w", name: "اكسترا", code: "F-AENUGMYX", link: "https://mtjr.at/6b15bd6fnp6t3w" },
  { id: "6b15bd6fyk01h3", name: "بوتيك", code: "F-KVA0GMB7", link: "https://mtjr.at/6b15bd6fyk01h3" },
  { id: "6b15bd66ywco10", name: "كانفاس", code: "F-GYO1CYWU", link: "https://mtjr.at/6b15bd66ywco10" },
  { id: "6b15bd5ci9ux8h", name: "تميز", code: "F-0CL6DKSU", link: "https://mtjr.at/6b15bd5ci9ux8h" },
  { id: "6b15bd5chfqgoc", name: "سمو", code: "F-8JO8L7L3", link: "https://mtjr.at/6b15bd5chfqgoc" },
  { id: "6b15bd4ful5tbo", name: "بريستيج", code: "F-L75FJJNU", link: "https://mtjr.at/6b15bd4ful5tbo" },
  { id: "6b15bd3dga8z03", name: "جوهرة", code: "F-YGBDOMOL", link: "https://mtjr.at/6b15bd3dga8z03" },
  { id: "6b15bd393ip0n8", name: "قمر", code: "F-346E4SGB", link: "https://mtjr.at/6b15bd393ip0n8" },
  { id: "6b15bd39fjmbo3", name: "فاشون", code: "F-A2UYYKSG", link: "https://mtjr.at/6b15bd39fjmbo3" },
  { id: "6b15bd36soq30s", name: "لمسة", code: "F-82OIBCXJ", link: "https://mtjr.at/6b15bd36soq30s" },
  { id: "6b15bd27k6gxcj", name: "سارد", code: "F-KU4WRGQG", link: "https://mtjr.at/6b15bd27k6gxcj" },
  { id: "6b15bd23g6w6ug", name: "سمة", code: "F-VKHCQW61", link: "https://mtjr.at/6b15bd23g6w6ug" },
  { id: "6b15bd17gw6spk", name: "ليما", code: "F-YBPU64MR", link: "https://mtjr.at/6b15bd17gw6spk" },
  { id: "6b15bd0e4sgjib", name: "فيو", code: "F-EFL5MCR3", link: "https://mtjr.at/6b15bd0e4sgjib" },
  { id: "6b15bce62gwfy2", name: "سيري", code: "F-4ASNJGOL", link: "https://mtjr.at/6b15bce62gwfy2" },
  { id: "6b15bccac7oqmm", name: "بلور", code: "F-JVJSBLRA", link: "https://mtjr.at/6b15bccac7oqmm" },
  { id: "6b15bcb5ylqqmm", name: "فخامة", code: "F-BHEC6HGM", link: "https://mtjr.at/6b15bcb5ylqqmm" },
  { id: "6b15bc9fm0nm84", name: "شمس", code: "F-3G8EJFCW", link: "https://mtjr.at/6b15bc9fm0nm84" },
  { id: "6b15bc99torbg2", name: "بيكسل", code: "F-ON06BJAX", link: "https://mtjr.at/6b15bc99torbg2" },
  { id: "6b15bc8abi9l9r", name: "فلوريزا", code: "", link: "https://mtjr.at/6b15bc8abi9l9r" },
  { id: "6b15bc89ndt1d2", name: "ريأكت", code: "", link: "https://mtjr.at/6b15bc89ndt1d2" },
  { id: "6b15bc5eq2pwii", name: "زاد", code: "F-JWUUWZW9", link: "https://mtjr.at/6b15bc5eq2pwii" },
  { id: "6b15bc131o7t03", name: "بلّورا", code: "", link: "https://mtjr.at/6b15bc131o7t03" },
  { id: "6b15bc09s4wk7r", name: "بوم", code: "F-JJMKNZ9U", link: "https://mtjr.at/6b15bc09s4wk7r" },
  { id: "6b15bc062l7j1f", name: "سكر", code: "F-233VJRIN", link: "https://mtjr.at/6b15bc062l7j1f" },
  { id: "6b15bc03xlzn22", name: "جوري", code: "F-SADCXJNH", link: "https://mtjr.at/6b15bc03xlzn22" },
  { id: "6b15bc005feku8", name: "وهج", code: "F-FKFCN7Q0", link: "https://mtjr.at/6b15bc005feku8" },
  { id: "6b15bbfc6cgd28", name: "تَميّم", code: "F-DCRM6IQ7", link: "https://mtjr.at/6b15bbfc6cgd28" },
  { id: "6b15bbf9ftfyqr", name: "رونق", code: "F-OEPQDGTU", link: "https://mtjr.at/6b15bbf9ftfyqr" },
  { id: "6b15bbf98b2j3m", name: "ألوان", code: "F-GTVQGBHJ", link: "https://mtjr.at/6b15bbf98b2j3m" },
  { id: "6b15bbedb2wg39", name: "سريع", code: "F-HDSC4UHH", link: "https://mtjr.at/6b15bbedb2wg39" },
  { id: "6b15bbe9r9h4p1", name: "رحلة", code: "F-KA2DRTMX", link: "https://mtjr.at/6b15bbe9r9h4p1" },
  { id: "6b15bbe3faj9y7", name: "زاد", code: "F-HBC6B1S3", link: "https://mtjr.at/6b15bbe3faj9y7" },
  { id: "6b15bbd1v8ccuu", name: "+بلس", code: "F-QGZR6AVA", link: "https://mtjr.at/6b15bbd1v8ccuu" },
  { id: "6b15baa8viv645", name: "عبايات", code: "F-DYDUEOZB", link: "https://mtjr.at/6b15baa8viv645" },
];

export const TOTAL_COUPONS = ACTIVE_COUPONS.length + MORE_COUPONS.length;

export const afterCoupon = (price: number) => Math.round(price * (1 - COUPON_DISCOUNT) * 100) / 100;
